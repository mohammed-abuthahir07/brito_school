/**
 * Local stability run against a lab API process.
 * Uses distinct X-Forwarded-For values. The lab process must be started with TRUST_PROXY=true.
 * Does not stop MySQL, does not delete school rows, and removes only STABLE-prefixed announcements.
 */
const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const { getJwtSecret } = require("../config/jwt");

const API = process.env.AUDIT_API || "http://127.0.0.1:5001";
const WEB = process.env.AUDIT_WEB || "http://localhost:5173";
const PORT = Number(process.env.AUDIT_PORT || new URL(API).port || 5001);
const OUT = path.join(__dirname, "audit-stability-results.json");
const PREFIX = `STABLE ${Date.now()}`;

function percentile(values, p) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return Number(sorted[index].toFixed(1));
}

function powershell(script) {
  return new Promise((resolve) => {
    execFile(
      "powershell.exe",
      ["-NoProfile", "-Command", script],
      { timeout: 12000, windowsHide: true },
      (err, stdout) => resolve(err ? "" : String(stdout || "").trim())
    );
  });
}

async function sampleHost() {
  const raw = await powershell(`
    $listen = Get-NetTCPConnection -LocalPort ${PORT} -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
    $node = if ($listen) { Get-Process -Id $listen.OwningProcess -ErrorAction SilentlyContinue } else { $null }
    $mysql = Get-Process mysqld -ErrorAction SilentlyContinue | Select-Object -First 1
    [pscustomobject]@{
      pid = if ($node) { $node.Id } else { 0 }
      nodeCpu = if ($node) { [math]::Round($node.CPU, 3) } else { 0 }
      nodeRssMb = if ($node) { [math]::Round($node.WorkingSet64/1MB, 1) } else { 0 }
      mysqlPid = if ($mysql) { $mysql.Id } else { 0 }
      mysqlCpu = if ($mysql) { [math]::Round($mysql.CPU, 3) } else { 0 }
      mysqlRssMb = if ($mysql) { [math]::Round($mysql.WorkingSet64/1MB, 1) } else { 0 }
    } | ConvertTo-Json -Compress
  `);
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function health() {
  const started = performance.now();
  try {
    const res = await fetch(`${API}/health`, { signal: AbortSignal.timeout(8000) });
    const data = await res.json();
    return { status: res.status, ms: Number((performance.now() - started).toFixed(1)), data };
  } catch (error) {
    return { status: 0, ms: Number((performance.now() - started).toFixed(1)), error: error.name || "error" };
  }
}

async function oneRequest(url, headers) {
  const started = performance.now();
  try {
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(20000) });
    const buf = await res.arrayBuffer();
    return { status: res.status, ms: performance.now() - started, bytes: buf.byteLength };
  } catch (error) {
    return { status: 0, ms: performance.now() - started, bytes: 0, error: error.name || "error" };
  }
}

function summarise(samples, startedHost, endedHost, healthSamples, durationSec) {
  const latencies = samples.map((sample) => sample.ms);
  const statuses = {};
  let bytes = 0;
  for (const sample of samples) {
    statuses[sample.status] = (statuses[sample.status] || 0) + 1;
    bytes += sample.bytes || 0;
  }
  const success = samples.filter((sample) => sample.status === 200 || sample.status === 304).length;
  const protectedCount = samples.filter((sample) => sample.status === 429 || sample.status === 503).length;
  const failed = samples.length - success - protectedCount;
  const poolWaiting = healthSamples.map((item) => item.data?.connectionPool?.waitingRequests).filter((value) => Number.isFinite(value));
  const poolTotal = healthSamples.map((item) => item.data?.connectionPool?.totalConnections).filter((value) => Number.isFinite(value));
  const loop = healthSamples.map((item) => item.data?.eventLoop?.p99Ms).filter((value) => Number.isFinite(value));
  const rss = healthSamples.map((item) => item.data?.memory?.rssMb).filter((value) => Number.isFinite(value));
  const db = healthSamples.map((item) => item.data?.database?.latencyMs).filter((value) => Number.isFinite(value));
  const connections = healthSamples.map((item) => item.data?.activeConnections).filter((value) => Number.isFinite(value));
  const nodeCpu = startedHost && endedHost ? Number((((endedHost.nodeCpu - startedHost.nodeCpu) / durationSec) * 100).toFixed(1)) : null;
  const mysqlCpu = startedHost && endedHost ? Number((((endedHost.mysqlCpu - startedHost.mysqlCpu) / durationSec) * 100).toFixed(1)) : null;
  return {
    total: samples.length,
    success,
    protected: protectedCount,
    failed,
    successPct: samples.length ? Number(((success / samples.length) * 100).toFixed(2)) : 0,
    statuses,
    durationSec: Number(durationSec.toFixed(1)),
    rps: Number((samples.length / durationSec).toFixed(1)),
    transferredMb: Number((bytes / (1024 * 1024)).toFixed(1)),
    avg: latencies.length ? Number((latencies.reduce((sum, value) => sum + value, 0) / latencies.length).toFixed(1)) : null,
    p50: percentile(latencies, 50),
    p95: percentile(latencies, 95),
    p99: percentile(latencies, 99),
    nodeCpuPercent: nodeCpu,
    nodeRssMb: endedHost?.nodeRssMb ?? null,
    mysqlCpuPercent: mysqlCpu,
    mysqlRssMb: endedHost?.mysqlRssMb ?? null,
    mysqlPid: endedHost?.mysqlPid ?? null,
    pid: endedHost?.pid ?? null,
    maxPoolConnections: poolTotal.length ? Math.max(...poolTotal) : null,
    maxPoolWaiting: poolWaiting.length ? Math.max(...poolWaiting) : null,
    maxEventLoopP99Ms: loop.length ? Math.max(...loop) : null,
    maxHealthRssMb: rss.length ? Math.max(...rss) : null,
    maxDbPingMs: db.length ? Math.max(...db) : null,
    maxActiveConnections: connections.length ? Math.max(...connections) : null,
    healthFailures: healthSamples.filter((item) => item.status !== 200).length,
  };
}

async function runLoad({ name, concurrency, durationMs, urls }) {
  const samples = [];
  const healthSamples = [];
  const startedHost = await sampleHost();
  const started = performance.now();
  let stop = false;
  const monitor = (async () => {
    while (!stop) {
      healthSamples.push(await health());
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
  })();
  await Promise.all(Array.from({ length: concurrency }, async (_, workerId) => {
    let turn = 0;
    while (performance.now() - started < durationMs) {
      const url = urls[(workerId + turn) % urls.length];
      const result = await oneRequest(url, {
        "X-Forwarded-For": `198.51.${(workerId >> 8) & 255}.${workerId & 255}`,
      });
      samples.push(result);
      turn += 1;
      if (performance.now() - started >= durationMs) break;
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
  }));
  stop = true;
  await monitor;
  const endedHost = await sampleHost();
  const durationSec = (performance.now() - started) / 1000;
  const summary = summarise(samples, startedHost, endedHost, healthSamples, durationSec);
  const row = { name, concurrency, ...summary };
  console.log(JSON.stringify(row));
  return row;
}

async function announcementCrud() {
  const [[admin]] = await pool.query("SELECT id, email FROM admins ORDER BY id ASC LIMIT 1");
  const token = jwt.sign({ id: admin.id, email: admin.email }, getJwtSecret(), { expiresIn: "10m" });
  const auth = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  const postStarted = performance.now();
  const post = await fetch(`${API}/api/admin/announcements`, {
    method: "POST",
    headers: auth,
    body: JSON.stringify({ title: PREFIX, content: "Stability test row. Safe to delete.", category: "General" }),
    signal: AbortSignal.timeout(15000),
  });
  const postBody = await post.json();
  const id = postBody?.announcement?.id;
  const patch = id
    ? await fetch(`${API}/api/admin/announcements?id=${id}`, {
        method: "PUT",
        headers: auth,
        body: JSON.stringify({ title: `${PREFIX} edited`, content: "Stability test row edited." }),
        signal: AbortSignal.timeout(15000),
      })
    : null;
  const del = id
    ? await fetch(`${API}/api/admin/announcements?id=${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(15000),
      })
    : null;
  return {
    createStatus: post.status,
    createMs: Number((performance.now() - postStarted).toFixed(1)),
    updateStatus: patch ? patch.status : null,
    deleteStatus: del ? del.status : null,
    id: id || null,
  };
}

async function counts() {
  const [[row]] = await pool.query(
    "SELECT (SELECT COUNT(*) FROM announcements) AS announcements, (SELECT COUNT(*) FROM calendars) AS calendars, (SELECT COUNT(*) FROM galleries) AS galleries, (SELECT COUNT(*) FROM thirukkural) AS thirukkural, (SELECT COUNT(*) FROM announcements WHERE title LIKE 'STABLE %') AS stableRows"
  );
  return row;
}

async function main() {
  const beforeCounts = await counts();
  const opening = await health();
  const openingHost = await sampleHost();
  const calendarList = await fetch(`${API}/api/public/calendars`).then((res) => res.json());
  const calendarFile = calendarList?.calendars?.[0]?.file_url || calendarList?.data?.[0]?.file_path || null;
  const calendarUrl = calendarFile
    ? (calendarFile.startsWith("http") ? calendarFile.replace(/https?:\/\/[^/]+/, API) : `${API}${calendarFile.startsWith("/") ? "" : "/"}${calendarFile}`)
    : null;
  const apiUrls = [
    `${API}/api/public/announcements`,
    `${API}/api/public/calendars`,
    `${API}/api/public/galleries`,
    `${API}/api/public/thirukkural/daily`,
    `${API}/health/live`,
  ];
  const levels = [];
  for (const concurrency of [50, 100, 200, 300, 400, 500, 750, 1000]) {
    levels.push(await runLoad({
      name: `api-${concurrency}`,
      concurrency,
      durationMs: concurrency >= 750 ? 4000 : 5000,
      urls: apiUrls,
    }));
  }
  const pdf = calendarUrl
    ? await runLoad({ name: "pdf-downloads-200", concurrency: 200, durationMs: 4000, urls: [calendarUrl] })
    : { name: "pdf-downloads-200", skipped: true };
  const images = await runLoad({
    name: "entrance-image-40",
    concurrency: 40,
    durationMs: 4000,
    urls: [`${WEB}/src/assets/School/Entrence.jpg`],
  });
  const publicDuringAdmin = runLoad({
    name: "public-during-admin-200",
    concurrency: 200,
    durationMs: 7000,
    urls: apiUrls,
  });
  await new Promise((resolve) => setTimeout(resolve, 400));
  const admin = await announcementCrud();
  const during = await publicDuringAdmin;
  await new Promise((resolve) => setTimeout(resolve, 2000));
  const recoverySamples = [];
  for (let i = 0; i < 25; i += 1) {
    recoverySamples.push(await oneRequest(`${API}/api/public/announcements`, {}));
  }
  const recoveryHealth = await health();
  const closingHost = await sampleHost();
  await pool.query("DELETE FROM announcements WHERE title LIKE 'STABLE %'");
  const afterCounts = await counts();
  const report = {
    generatedAt: new Date().toISOString(),
    environment: "Local lab API. Not staging and not production. Distinct X-Forwarded-For values require TRUST_PROXY=true on this lab process.",
    api: API,
    opening: {
      healthStatus: opening.status,
      uptimeSeconds: opening.data?.uptimeSeconds ?? null,
      pid: openingHost?.pid ?? null,
      mysqlPid: openingHost?.mysqlPid ?? null,
    },
    beforeCounts,
    levels,
    pdf,
    images,
    adminDuringPublicTraffic: { admin, publicLoad: during },
    recovery: {
      quietMs: 2000,
      requests: recoverySamples.length,
      success: recoverySamples.filter((sample) => sample.status === 200).length,
      p95: percentile(recoverySamples.map((sample) => sample.ms), 95),
      avg: Number((recoverySamples.reduce((sum, sample) => sum + sample.ms, 0) / recoverySamples.length).toFixed(1)),
      healthStatus: recoveryHealth.status,
      uptimeSeconds: recoveryHealth.data?.uptimeSeconds ?? null,
      database: recoveryHealth.data?.database?.status ?? null,
      pid: closingHost?.pid ?? null,
      mysqlPid: closingHost?.mysqlPid ?? null,
    },
    afterCounts,
    notTested: [
      "MySQL service was not stopped. This machine holds the school database.",
      "No production or staging host was available.",
      "Logged-in admin browser screens were not opened during the load.",
      "Gallery and calendar files were not uploaded or deleted.",
    ],
  };
  fs.writeFileSync(OUT, JSON.stringify(report, null, 2));
  console.log(`WROTE ${OUT}`);
  await pool.end();
}

main().catch(async (error) => {
  console.error(error);
  try {
    await pool.query("DELETE FROM announcements WHERE title LIKE 'STABLE %'");
    await pool.end();
  } catch (_) {}
  process.exit(1);
});
