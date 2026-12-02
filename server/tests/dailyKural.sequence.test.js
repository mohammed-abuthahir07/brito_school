const { test, describe, before, after } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const jwt = require("jsonwebtoken");

process.env.NODE_ENV = "test";
process.env.DISABLE_RATE_LIMIT = "true";
process.env.THIRUKKURAL_START_DATE = "2026-12-11";

const app = require("../server");
const pool = require("../config/db");
const { contentCache } = require("../admin/utils/cache");

let server;
let baseUrl;
let authToken;

async function request(endpoint, options = {}) {
  const headers = { ...options.headers };
  let body = options.body;
  if (body && typeof body === "object") {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }
  const res = await fetch(`${baseUrl}${endpoint}`, {
    method: options.method || "GET",
    headers,
    body,
  });
  const data = await res.json();
  return { status: res.status, data };
}

const daily = (clock) =>
  request("/api/public/thirukkural/daily", {
    headers: clock.includes("T")
      ? { "X-Test-Kolkata-DateTime": clock }
      : { "X-Test-Kolkata-Date": clock },
  });

const list = (clock) =>
  request("/api/public/thirukkural", {
    headers: { "X-Test-Kolkata-Date": clock },
  });

describe("Daily Thirukkural sequence API", () => {
  before(async () => {
    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, "127.0.0.1", () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });

    const [admins] = await pool.query(
      "SELECT id, email FROM admins WHERE email = ? LIMIT 1",
      ["admin@britoschool.com"]
    );
    const admin = admins[0] || { id: 1, email: "admin@britoschool.com" };
    authToken = jwt.sign(
      { id: admin.id, email: admin.email },
      process.env.JWT_SECRET || "your_super_secret_jwt_key_here_12345",
      { expiresIn: "1h" }
    );
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await pool.end();
  });

  const expected = [
    ["2026-12-10", null],
    ["2026-12-11", 1],
    ["2026-12-12", 2],
    ["2026-12-13", 3],
    ["2027-12-09", 364],
    ["2027-12-10", 365],
    ["2027-12-11", 366],
    ["2030-08-01", 1330],
    ["2030-08-02", 1],
    ["2030-08-03", 2],
  ];

  for (const [date, kuralNumber] of expected) {
    test(`IST ${date} returns ${kuralNumber === null ? "no kural" : `kural ${kuralNumber}`}`, async () => {
      const [countRows] = await pool.query("SELECT COUNT(*) AS total FROM thirukkural");
      const corpus = Number(countRows[0].total);
      assert.ok(corpus >= 1330, "Seeded 1330 kurals must remain in the database");

      const res = await daily(date);
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.equal(res.data.sequence.displayDate, date);
      assert.equal(res.data.sequence.timezone, "Asia/Kolkata");

      const listed = await list(date);
      assert.equal(listed.status, 200);

      if (kuralNumber === null) {
        assert.equal(res.data.sequence.started, false);
        assert.equal(res.data.kural, null);
        assert.equal(listed.data.kural, null);
        return;
      }

      assert.equal(res.data.sequence.started, true);
      assert.equal(res.data.kural.kural_number, kuralNumber);
      assert.ok(res.data.kural.tamil_text);
      assert.ok(res.data.kural.english_meaning);
      assert.equal(listed.data.kural.kural_number, kuralNumber);
      assert.equal(listed.data.kurals[0].kural_number, kuralNumber);
    });
  }

  test("exactly at and around IST midnight on 11 Dec 2026", async () => {
    const before = await daily("2026-12-10T18:29:59.000Z");
    const at = await daily("2026-12-10T18:30:00.000Z");
    const after = await daily("2026-12-10T18:30:00.250Z");

    assert.equal(before.data.kural, null);
    assert.equal(at.data.kural.kural_number, 1);
    assert.equal(after.data.kural.kural_number, 1);
  });

  test("admin CRUD does not change the automatic daily sequence", async () => {
    const isolatedNumber = 99977;
    await pool.query("DELETE FROM thirukkural WHERE kural_number = ?", [isolatedNumber]);

    const before = await daily("2026-12-11");
    assert.equal(before.data.kural.kural_number, 1);

    const created = await request("/api/admin/thirukkural", {
      method: "POST",
      headers: { Authorization: `Bearer ${authToken}` },
      body: {
        kural_number: isolatedNumber,
        tamil_text: "Isolated test verse",
        english_meaning: "Isolated test meaning",
      },
    });
    assert.equal(created.status, 200);

    const afterCreate = await daily("2026-12-11");
    assert.equal(afterCreate.data.kural.kural_number, 1);
    assert.notEqual(afterCreate.data.kural.kural_number, isolatedNumber);

    await request(`/api/admin/thirukkural?id=${created.data.kural.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${authToken}` },
    });

    const afterDelete = await daily("2026-12-11");
    assert.equal(afterDelete.data.kural.kural_number, 1);

    const [countRows] = await pool.query("SELECT COUNT(*) AS total FROM thirukkural");
    assert.ok(Number(countRows[0].total) >= 1330);
  });

  test("UTC midnight is not used; IST midnight advances the sequence", async () => {
    const utcMidnightOn11Dec = await daily("2026-12-11T00:00:00.000Z");
    const istMidnightOn12Dec = await daily("2026-12-11T18:30:00.000Z");
    const justBeforeIstMidnightOn12Dec = await daily("2026-12-11T18:29:59.000Z");

    assert.equal(utcMidnightOn11Dec.data.sequence.displayDate, "2026-12-11");
    assert.equal(utcMidnightOn11Dec.data.kural.kural_number, 1);
    assert.equal(justBeforeIstMidnightOn12Dec.data.kural.kural_number, 1);
    assert.equal(istMidnightOn12Dec.data.sequence.displayDate, "2026-12-12");
    assert.equal(istMidnightOn12Dec.data.kural.kural_number, 2);
  });

  test("rollover after Kural 1330 restarts at 1 at IST midnight", async () => {
    const last = await daily("2030-07-31T18:30:00.000Z");
    const wrap = await daily("2030-08-01T18:30:00.000Z");
    assert.equal(last.data.kural.kural_number, 1330);
    assert.equal(wrap.data.kural.kural_number, 1);
  });

  test("the same UTC instant yields the same kural regardless of visitor timezone", async () => {
    const instant = "2026-12-11T08:00:00.000Z";
    const first = await daily(instant);
    const second = await daily(instant);
    assert.equal(first.data.sequence.displayDate, "2026-12-11");
    assert.equal(first.data.kural.kural_number, 1);
    assert.equal(second.data.kural.kural_number, first.data.kural.kural_number);
    assert.equal(first.data.sequence.timezone, "Asia/Kolkata");
  });

  test("changing THIRUKKURAL_START_DATE changes which day is Kural 1", async () => {
    const previous = process.env.THIRUKKURAL_START_DATE;
    try {
      process.env.THIRUKKURAL_START_DATE = "2026-12-20";
      contentCache.invalidate("thirukkural");
      const start = await daily("2026-12-20");
      const next = await daily("2026-12-21");
      const third = await daily("2026-12-22");
      const before = await daily("2026-12-19");
      assert.equal(start.data.kural.kural_number, 1);
      assert.equal(start.data.sequence.startDate, "2026-12-20");
      assert.equal(next.data.kural.kural_number, 2);
      assert.equal(third.data.kural.kural_number, 3);
      assert.equal(before.data.sequence.started, false);
      assert.equal(before.data.kural, null);

      const listed = await list("2026-12-21");
      assert.equal(listed.data.kural.kural_number, 2);

      process.env.THIRUKKURAL_START_DATE = "2027-01-01";
      contentCache.invalidate("thirukkural");
      const january = await daily("2027-01-01");
      const januaryNext = await daily("2027-01-02");
      const december = await daily("2026-12-31");
      assert.equal(january.data.kural.kural_number, 1);
      assert.equal(january.data.sequence.startDate, "2027-01-01");
      assert.equal(januaryNext.data.kural.kural_number, 2);
      assert.equal(december.data.kural, null);
    } finally {
      process.env.THIRUKKURAL_START_DATE = previous;
      contentCache.invalidate("thirukkural");
    }
  });

  test("missing scheduled kural returns the sequence without a verse", async () => {
    const [[row]] = await pool.query(
      "SELECT id FROM thirukkural WHERE kural_number = 1 LIMIT 1"
    );
    assert.ok(row, "Kural 1 must remain seeded");

    try {
      await pool.query("UPDATE thirukkural SET kural_number = ? WHERE id = ?", [999991, row.id]);
      contentCache.invalidate("thirukkural");

      const res = await daily("2026-12-11");
      assert.equal(res.status, 200);
      assert.equal(res.data.sequence.started, true);
      assert.equal(res.data.sequence.kuralNumber, 1);
      assert.equal(res.data.kural, null);
    } finally {
      await pool.query("UPDATE thirukkural SET kural_number = 1 WHERE id = ?", [row.id]);
      contentCache.invalidate("thirukkural");
    }

    const restored = await daily("2026-12-11");
    assert.equal(restored.data.kural.kural_number, 1);
    const [countRows] = await pool.query("SELECT COUNT(*) AS total FROM thirukkural");
    assert.ok(Number(countRows[0].total) >= 1330);
  });
});
