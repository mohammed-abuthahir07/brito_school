/**
 * Isolated public-read load audit.
 * Starts its own API process on 127.0.0.1 and does not write school content.
 * Each visitor uses a distinct forwarded IP so rate limits are per visitor.
 */
process.env.NODE_ENV = "test";
process.env.TRUST_PROXY = "true";
process.env.DISABLE_RATE_LIMIT = "false";

const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { monitorEventLoopDelay } = require("node:perf_hooks");
const app = require("../server");
const pool = require("../config/db");

const JOURNEY = [
  "/api/public/announcements",
  "/api/public/thirukkural/daily",
  "/api/public/calendars",
  "/api/public/galleries",
  "/health/live",
];

const LEVELS = [50, 100, 150, 200, 250, 300, 400, 500];
const DURATION_MS = Number(process.env.LOAD_DURATION_MS) || 8000;

function percentile(sorted, pct) {
  if (!sorted.length) return 0;
  const index = Math.min(sorted.length - 1, Math.floor((pct / 100) * sorted.length));
  return sorted[index];
}

function poolSnapshot() {
  const inner = pool.pool;
  if (!inner) return null;
  return {
    all: inner._allConnections?.length || 0,
    free: inner._freeConnections?.length || 0,
    queue: inner._connectionQueue?.length || 0,
  };
}

async function hit(baseUrl, requestPath, ip) {
  const started = performance.now();
  try {
    const res = await fetch(`${baseUrl}${requestPath}`, {
      headers: { "X-Forwarded-For": ip, Accept: "application/json" },
    });
    await res.arrayBuffer();
    return { ok: res.ok || res.status === 304, status: res.status, ms: performance.now() - started };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      ms: performance.now() - started,
      error: error.cause?.code || error.code || error.message,
    };
  }
}

async function runLevel(baseUrl, concurrency) {
  const latencies = [];
  const statuses = {};
  let failures = 0;
  const stopAt = Date.now() + DURATION_MS;
  const memBefore = process.memoryUsage();
  const cpuBefore = process.cpuUsage();
  const histogram = monitorEventLoopDelay({ resolution: 20 });
  histogram.enable();
  let peakQueue = 0;

  async function visitor(id) {
    const ip = `198.51.${Math.floor(id / 250)}.${(id % 250) + 1}`;
    let step = 0;
    while (Date.now() < stopAt) {
      const result = await hit(baseUrl, JOURNEY[step % JOURNEY.length], ip);
      step += 1;
      latencies.push(result.ms);
      statuses[result.status] = (statuses[result.status] || 0) + 1;
      if (!result.ok) failures += 1;
      const queued = poolSnapshot()?.queue || 0;
      if (queued > peakQueue) peakQueue = queued;
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
  }

  const started = performance.now();
  await Promise.all(Array.from({ length: concurrency }, (_, id) => visitor(id)));
  const elapsed = (performance.now() - started) / 1000;
  histogram.disable();
  const cpu = process.cpuUsage(cpuBefore);
  const memAfter = process.memoryUsage();
  const sorted = [...latencies].sort((a, b) => a - b);
  const total = latencies.length;
  const success = total - failures;
  const sum = sorted.reduce((acc, value) => acc + value, 0);

  return {
    concurrency,
    durationSec: Number(elapsed.toFixed(1)),
    total,
    success,
    failures,
    successPct: total ? Number(((success / total) * 100).toFixed(2)) : 0,
    statuses,
    rps: Number((total / elapsed).toFixed(1)),
    avg: sorted.length ? Number((sum / sorted.length).toFixed(1)) : 0,
    p50: Number(percentile(sorted, 50).toFixed(1)),
    p90: Number(percentile(sorted, 90).toFixed(1)),
    p95: Number(percentile(sorted, 95).toFixed(1)),
    p99: Number(percentile(sorted, 99).toFixed(1)),
    cpuUserMs: Math.round(cpu.user / 1000),
    cpuSystemMs: Math.round(cpu.system / 1000),
    heapMb: Number((memAfter.heapUsed / 1024 / 1024).toFixed(1)),
    rssMb: Number((memAfter.rss / 1024 / 1024).toFixed(1)),
    eventLoopP99Ms: Number((histogram.percentile(99) / 1e6).toFixed(1)),
    pool: poolSnapshot(),
    peakQueue,
  };
}

async function main() {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const baseline = [];
  for (const requestPath of JOURNEY) {
    const sample = await hit(baseUrl, requestPath, "198.51.0.1");
    baseline.push({ path: requestPath, status: sample.status, ms: Number(sample.ms.toFixed(1)) });
  }

  const results = [];
  for (const concurrency of LEVELS) {
    const row = await runLevel(baseUrl, concurrency);
    results.push(row);
    console.log(JSON.stringify(row));
  }

  const report = {
    generatedAt: new Date().toISOString(),
    host: "127.0.0.1 isolated API process",
    durationMs: DURATION_MS,
    thinkTimeMs: 40,
    journey: JOURNEY,
    baseline,
    results,
    machineNote:
      "Single Windows developer machine. The load generator and the API share one Node.js process and one local MySQL Server. This is not a separate staging fleet.",
  };

  const outPath = path.join(__dirname, "audit-load-results.json");
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
  console.log(`WROTE ${outPath}`);

  await new Promise((resolve) => server.close(resolve));
  await pool.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
