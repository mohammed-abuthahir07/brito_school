/**
 * Local full-page read load. Not a remote staging test.
 * Each visitor loads the site shell, public JSON, the live calendar file,
 * the live gallery image, and the entrance photograph.
 */
const fs = require("fs");
const path = require("path");
const os = require("os");

const WEB = process.env.AUDIT_WEB || "http://localhost:5173";
const API = process.env.AUDIT_API || "http://127.0.0.1:5000";
const LEVELS = [50, 100, 150, 200, 250, 300, 400, 500];
const DURATION_MS = Number(process.env.LOAD_DURATION_MS) || 6000;

function percentile(sorted, pct) {
  if (!sorted.length) return 0;
  return sorted[Math.min(sorted.length - 1, Math.floor((pct / 100) * sorted.length))];
}

async function hit(url) {
  const started = performance.now();
  try {
    const res = await fetch(url);
    const buf = await res.arrayBuffer();
    return { ok: res.ok || res.status === 304, status: res.status, ms: performance.now() - started, bytes: buf.byteLength };
  } catch (error) {
    return { ok: false, status: 0, ms: performance.now() - started, bytes: 0, error: error.cause?.code || error.code || error.message };
  }
}

async function discover() {
  const calendars = await fetch(`${API}/api/public/calendars`).then((res) => res.json());
  const galleries = await fetch(`${API}/api/public/galleries`).then((res) => res.json());
  const calendarPath = calendars.calendars?.[0]?.file_path || calendars.calendars?.[0]?.file_url;
  const imagePath = galleries.galleries?.[0]?.image_path;
  const entrance = `${WEB}/src/assets/School/Entrence.jpg`;
  const entranceProbe = await hit(entrance);
  return [
    `${WEB}/`,
    `${API}/api/public/announcements`,
    `${API}/api/public/calendars`,
    `${API}/api/public/galleries`,
    `${API}/api/public/thirukkural/daily`,
    calendarPath ? `${API}${calendarPath}` : null,
    imagePath ? `${API}${imagePath}` : null,
    entranceProbe.ok ? entrance : null,
  ].filter(Boolean);
}

async function runLevel(urls, concurrency) {
  const latencies = [];
  const statuses = {};
  let failures = 0;
  let bytes = 0;
  const stopAt = Date.now() + DURATION_MS;
  const cpuBefore = process.cpuUsage();
  const memBefore = process.memoryUsage();

  async function visitor() {
    let step = 0;
    while (Date.now() < stopAt) {
      const result = await hit(urls[step % urls.length]);
      step += 1;
      latencies.push(result.ms);
      bytes += result.bytes;
      statuses[result.status] = (statuses[result.status] || 0) + 1;
      if (!result.ok) failures += 1;
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
  }

  const started = performance.now();
  await Promise.all(Array.from({ length: concurrency }, () => visitor()));
  const elapsed = (performance.now() - started) / 1000;
  const cpu = process.cpuUsage(cpuBefore);
  const sorted = [...latencies].sort((a, b) => a - b);
  const total = latencies.length;
  return {
    concurrency,
    durationSec: Number(elapsed.toFixed(1)),
    total,
    success: total - failures,
    failures,
    successPct: total ? Number((((total - failures) / total) * 100).toFixed(2)) : 0,
    statuses,
    rps: Number((total / elapsed).toFixed(1)),
    transferredMb: Number((bytes / 1024 / 1024).toFixed(1)),
    avg: sorted.length ? Number((sorted.reduce((sum, value) => sum + value, 0) / sorted.length).toFixed(1)) : 0,
    p50: Number(percentile(sorted, 50).toFixed(1)),
    p90: Number(percentile(sorted, 90).toFixed(1)),
    p95: Number(percentile(sorted, 95).toFixed(1)),
    p99: Number(percentile(sorted, 99).toFixed(1)),
    cpuUserMs: Math.round(cpu.user / 1000),
    cpuSystemMs: Math.round(cpu.system / 1000),
    rssMb: Number((process.memoryUsage().rss / 1024 / 1024).toFixed(1)),
    heapDeltaMb: Number(((process.memoryUsage().heapUsed - memBefore.heapUsed) / 1024 / 1024).toFixed(1)),
    hostFreeMemMb: Math.round(os.freemem() / 1024 / 1024),
  };
}

async function main() {
  const urls = await discover();
  const baseline = [];
  for (const url of urls) {
    const sample = await hit(url);
    baseline.push({ url: url.replace(WEB, "web").replace(API, "api"), status: sample.status, ms: Number(sample.ms.toFixed(1)), kb: Number((sample.bytes / 1024).toFixed(1)) });
  }
  const results = [];
  for (const concurrency of LEVELS) {
    const row = await runLevel(urls, concurrency);
    results.push(row);
    console.log(JSON.stringify(row));
  }
  const report = {
    generatedAt: new Date().toISOString(),
    environment: "Local developer machine. Vite on 5173 and the existing API on 5000. Not a separate staging host.",
    durationMs: DURATION_MS,
    thinkTimeMs: 60,
    urls: urls.map((url) => url.replace(WEB, "web").replace(API, "api")),
    baseline,
    results,
  };
  const outPath = path.join(__dirname, "audit-load-fullpage-localhost.json");
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
  console.log(`WROTE ${outPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
