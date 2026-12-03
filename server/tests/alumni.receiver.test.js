const { test, describe, before, after } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");

process.env.NODE_ENV = "test";
process.env.DISABLE_RATE_LIMIT = "true";
process.env.THIRUKKURAL_START_DATE = "2026-12-11";
delete process.env.ALUMNI_RECEIVER_EMAIL;

const app = require("../server");
const pool = require("../config/db");

let server;
let baseUrl;

const payload = {
  fullName: "Test Alumni",
  dob: "2000-01-01",
  batchYear: "2012-2021",
  residentialAddress: "Madurai",
  whatsappNumber: "9876543210",
  mobileNumber: "9876543210",
  email: "alumnus@example.com",
  profession: "Engineer",
  professionPlace: "Madurai",
};

async function postAlumni() {
  const res = await fetch(`${baseUrl}/api/public/alumni/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  return { status: res.status, data, receiver: res.headers.get("x-test-alumni-receiver") };
}

describe("Alumni receiver email", () => {
  before(async () => {
    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, "127.0.0.1", () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });
  });

  after(async () => {
    delete process.env.ALUMNI_RECEIVER_EMAIL;
    await new Promise((resolve) => server.close(resolve));
    await pool.end();
  });

  test("a missing receiver does not accept the form", async () => {
    delete process.env.ALUMNI_RECEIVER_EMAIL;
    const res = await postAlumni();
    assert.equal(res.status, 422);
    assert.equal(res.data.success, false);
    assert.match(res.data.message, /was not submitted/i);
    assert.equal(res.receiver, null);
  });

  test("an invalid receiver does not accept the form", async () => {
    process.env.ALUMNI_RECEIVER_EMAIL = "not-an-email";
    const res = await postAlumni();
    assert.equal(res.status, 422);
    assert.equal(res.data.success, false);
    assert.match(res.data.message, /was not submitted/i);
  });

  test("the configured ALUMNI_RECEIVER_EMAIL is the only office recipient", async () => {
    process.env.ALUMNI_RECEIVER_EMAIL = "office@example.com";
    const res = await postAlumni();
    assert.equal(res.status, 200);
    assert.equal(res.data.success, true);
    assert.equal(res.receiver, "office@example.com");

    process.env.ALUMNI_RECEIVER_EMAIL = "another.office@school.test";
    const next = await postAlumni();
    assert.equal(next.status, 200);
    assert.equal(next.receiver, "another.office@school.test");
  });
});
