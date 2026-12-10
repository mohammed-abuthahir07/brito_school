const { test, describe, before, after } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const path = require("node:path");
const fs = require("node:fs");
const jwt = require("jsonwebtoken");

process.env.NODE_ENV = "test";
process.env.DISABLE_RATE_LIMIT = "true";
process.env.THIRUKKURAL_START_DATE = "2026-12-11";

const app = require("../server");
const pool = require("../config/db");
const { ContentCache } = require("../admin/utils/cache");
const {
  mailer,
  GENERIC_FORGOT_MESSAGE,
} = require("../admin/controller/adminForgetpasswordController");

let server;
let baseUrl;
let authToken;
const testEmail = "admin@britoschool.com";

// Helper for HTTP requests
async function request(endpoint, options = {}) {
  const url = `${baseUrl}${endpoint}`;
  const headers = { ...options.headers };
  let body = options.body;

  if (body && typeof body === "object" && !(body instanceof FormData)) {
    headers["Content-Type"] = headers["Content-Type"] || "application/json";
    body = JSON.stringify(body);
  }

  const res = await fetch(url, {
    method: options.method || "GET",
    headers,
    body,
  });

  const contentType = res.headers.get("content-type") || "";
  let data;
  if (contentType.includes("application/json")) {
    data = await res.json();
  } else {
    data = await res.text();
  }

  return {
    status: res.status,
    headers: res.headers,
    data,
  };
}

describe("Brito School Backend API Test Suite", () => {
  before(async () => {
    // Start ephemeral server
    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, "127.0.0.1", () => {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        console.log(`Test server started at ${baseUrl}`);
        resolve();
      });
    });

    // Create a valid JWT token for admin
    const [admins] = await pool.query("SELECT id, email FROM admins WHERE email = ? LIMIT 1", [testEmail]);
    const admin = admins[0] || { id: 1, email: testEmail };

    authToken = jwt.sign(
      { id: admin.id, email: admin.email },
      process.env.JWT_SECRET || "your_super_secret_jwt_key_here_12345",
      { expiresIn: "1h" }
    );
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await pool.end();
  });

  // ==========================================
  // 1. Authentication & Security Middleware
  // ==========================================
  describe("Authentication & Token Verification Middleware", () => {
    test("GET protected endpoint without token returns 401", async () => {
      const res = await request("/api/admin/announcements");
      assert.equal(res.status, 401);
      assert.equal(res.data.success, false);
      assert.equal(res.data.message, "Unauthorized: No token provided");
    });

    test("GET protected endpoint with expired token returns 401", async () => {
      const expired = jwt.sign(
        { id: 1, email: testEmail },
        process.env.JWT_SECRET || "your_super_secret_jwt_key_here_12345",
        { expiresIn: -10 }
      );
      const res = await request("/api/admin/announcements", {
        headers: { Authorization: `Bearer ${expired}` },
      });
      assert.equal(res.status, 401);
      assert.equal(res.data.success, false);
      assert.equal(res.data.message, "Unauthorized: Invalid or expired token");
    });

    test("GET protected endpoint with invalid token returns 401", async () => {
      const res = await request("/api/admin/announcements", {
        headers: { Authorization: "Bearer invalid_token_value_12345" },
      });
      assert.equal(res.status, 401);
      assert.equal(res.data.success, false);
      assert.equal(res.data.message, "Unauthorized: Invalid or expired token");
    });

    test("GET protected endpoint with a signed JWT for a non-existent admin id returns 401", async () => {
      const forged = jwt.sign(
        { id: 999999, email: "not-an-admin@example.com" },
        process.env.JWT_SECRET || "your_super_secret_jwt_key_here_12345",
        { expiresIn: "1h" }
      );
      const res = await request("/api/admin/dashboard", {
        headers: { Authorization: `Bearer ${forged}` },
      });
      assert.equal(res.status, 401);
      assert.equal(res.data.success, false);
      assert.equal(res.data.message, "Unauthorized: Invalid or expired token");
    });

    test("GET protected endpoint with a signed JWT missing admin id returns 401", async () => {
      const forged = jwt.sign(
        { email: testEmail },
        process.env.JWT_SECRET || "your_super_secret_jwt_key_here_12345",
        { expiresIn: "1h" }
      );
      const res = await request("/api/admin/announcements", {
        headers: { Authorization: `Bearer ${forged}` },
      });
      assert.equal(res.status, 401);
      assert.equal(res.data.message, "Unauthorized: Invalid or expired token");
    });

    test("Security headers are present on responses", async () => {
      const res = await request("/api/admin/login", {
        method: "POST",
        body: {},
      });
      assert.equal(res.headers.get("x-content-type-options"), "nosniff");
      assert.equal(res.headers.get("x-frame-options"), "SAMEORIGIN");
    });

    test("GET /health/live returns 200 without requiring the database payload internals", async () => {
      const res = await request("/health/live");
      assert.equal(res.status, 200);
      assert.equal(res.data.status, "UP");
      assert.ok(typeof res.data.uptimeSeconds === "number");
      assert.equal(res.data.database, undefined);
    });

    test("GET /health/ready returns 200 when the database is reachable", async () => {
      const res = await request("/health/ready");
      assert.equal(res.status, 200);
      assert.equal(res.data.status, "UP");
      assert.equal(res.data.database.status, "CONNECTED");
    });

    test("GET /health returns 200 with UP status, DB connectivity, pool, and storage metrics", async () => {
      const res = await request("/health");
      assert.equal(res.status, 200);
      assert.equal(res.data.status, "UP");
      assert.equal(res.data.database.status, "CONNECTED");
      assert.ok(typeof res.data.database.latencyMs === "number");
      assert.ok(typeof res.data.uptimeSeconds === "number");
      assert.ok(res.data.memory.heapUsedMb > 0);
      assert.ok(res.data.storage);
      assert.ok(typeof res.data.storage.freeGb === "number");
      assert.ok(res.data.connectionPool);
      assert.ok(typeof res.data.connectionPool.totalConnections === "number");
    });
  });

  // ==========================================
  // 2. Admin Login & Password Management
  // ==========================================
  describe("Admin Auth Controller", () => {
    test("POST /api/admin/login fails when missing email or password", async () => {
      const res = await request("/api/admin/login", {
        method: "POST",
        body: { email: "admin@britoschool.com" },
      });
      assert.equal(res.status, 400);
      assert.equal(res.data.success, false);
      assert.equal(res.data.message, "Email and password are required");
    });

    test("POST /api/admin/login fails with invalid credentials", async () => {
      const res = await request("/api/admin/login", {
        method: "POST",
        body: { email: "nonexistent@britoschool.com", password: "wrongpassword" },
      });
      assert.equal(res.status, 401);
      assert.equal(res.data.success, false);
      assert.equal(res.data.message, "Invalid email or password");
    });

    test("POST /api/admin/forgot-password fails when email is missing", async () => {
      const res = await request("/api/admin/forgot-password", {
        method: "POST",
        body: {},
      });
      assert.equal(res.status, 400);
      assert.equal(res.data.success, false);
      assert.equal(res.data.message, "Email address is required");
    });

    test("POST /api/admin/forgot-password returns the same generic 200 for unknown email", async () => {
      const res = await request("/api/admin/forgot-password", {
        method: "POST",
        body: { email: "doesnotexist_98765@example.com" },
      });
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.equal(
        res.data.message,
        "If an account exists for this email, a password reset OTP has been sent."
      );
    });

    test("POST /api/admin/reset-password fails when missing fields", async () => {
      const res = await request("/api/admin/reset-password", {
        method: "POST",
        body: { email: testEmail },
      });
      assert.equal(res.status, 400);
      assert.equal(res.data.success, false);
      assert.equal(res.data.message, "All fields are required");
    });

    test("POST /api/admin/reset-password fails when passwords do not match", async () => {
      const res = await request("/api/admin/reset-password", {
        method: "POST",
        body: {
          email: testEmail,
          otp: "123456",
          newPassword: "password123",
          confirmPassword: "differentpassword",
        },
      });
      assert.equal(res.status, 400);
      assert.equal(res.data.success, false);
      assert.equal(res.data.message, "New password and confirm password do not match");
    });

    test("POST /api/admin/reset-password fails when password length < 6", async () => {
      const res = await request("/api/admin/reset-password", {
        method: "POST",
        body: {
          email: testEmail,
          otp: "123456",
          newPassword: "123",
          confirmPassword: "123",
        },
      });
      assert.equal(res.status, 400);
      assert.equal(res.data.success, false);
      assert.equal(res.data.message, "Password must be at least 6 characters long");
    });
  });

  // ==========================================
  // 3. Announcements Controller
  // ==========================================
  describe("Announcements CRUD Controller", () => {
    let createdId;

    test("GET /api/admin/announcements returns list", async () => {
      const res = await request("/api/admin/announcements", {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.ok(Array.isArray(res.data.announcements));
    });

    test("POST /api/admin/announcements validates required fields", async () => {
      const res = await request("/api/admin/announcements", {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
        body: { title: "Only Title" },
      });
      assert.equal(res.status, 400);
      assert.equal(res.data.success, false);
      assert.equal(res.data.message, "Title and content are required");
    });

    test("POST /api/admin/announcements creates a new announcement", async () => {
      const res = await request("/api/admin/announcements", {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
        body: {
          title: "Test Announcement",
          content: "Comprehensive automated test content",
          category: "Academic",
        },
      });
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.ok(res.data.announcement);
      assert.equal(res.data.announcement.title, "Test Announcement");
      createdId = res.data.announcement.id;
    });

    test("PUT /api/admin/announcements updates an existing announcement", async () => {
      const res = await request(`/api/admin/announcements?id=${createdId}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${authToken}` },
        body: {
          title: "Updated Test Announcement",
          category: "Events",
        },
      });
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.equal(res.data.announcement.title, "Updated Test Announcement");
    });

    test("PUT /api/admin/announcements fails with missing id query param", async () => {
      const res = await request("/api/admin/announcements", {
        method: "PUT",
        headers: { Authorization: `Bearer ${authToken}` },
        body: { title: "No ID" },
      });
      assert.equal(res.status, 400);
      assert.equal(res.data.success, false);
    });

    test("PUT /api/admin/announcements returns 404 for non-existent id", async () => {
      const res = await request("/api/admin/announcements?id=999999", {
        method: "PUT",
        headers: { Authorization: `Bearer ${authToken}` },
        body: { title: "Ghost" },
      });
      assert.equal(res.status, 404);
      assert.equal(res.data.success, false);
      assert.equal(res.data.message, "Announcement not found");
    });

    test("DELETE /api/admin/announcements deletes the announcement", async () => {
      const res = await request(`/api/admin/announcements?id=${createdId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${authToken}` },
      });
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
    });

    test("DELETE /api/admin/announcements returns 404 for non-existent id", async () => {
      const res = await request("/api/admin/announcements?id=999999", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${authToken}` },
      });
      assert.equal(res.status, 404);
      assert.equal(res.data.success, false);
      assert.equal(res.data.message, "Announcement not found");
    });
  });

  // ==========================================
  // 4. Thirukkural Controller
  // ==========================================
  describe("Thirukkural CRUD Controller", () => {
    let createdKuralId;
    const testKuralNumber = 99991;

    test("GET /api/admin/thirukkural returns list of kurals", async () => {
      const res = await request("/api/admin/thirukkural", {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.ok(Array.isArray(res.data.kurals));
    });

    test("POST /api/admin/thirukkural validates required fields", async () => {
      const res = await request("/api/admin/thirukkural", {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
        body: { kural_number: testKuralNumber },
      });
      assert.equal(res.status, 400);
      assert.equal(res.data.success, false);
      assert.equal(res.data.message, "kural_number, tamil_text, and english_meaning are required");
    });

    test("POST /api/admin/thirukkural creates a new kural", async () => {
      // Clean up test kural if existing from prior test
      await pool.query("DELETE FROM thirukkural WHERE kural_number = ?", [testKuralNumber]);

      const res = await request("/api/admin/thirukkural", {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
        body: {
          kural_number: testKuralNumber,
          tamil_text: "அகர முதல எழுத்தெல்லாம் ஆதி பகவன் முதற்றே உலகு.",
          english_meaning: "As the letter A is the first of all letters, so the eternal God is first in the world.",
          explanation: "Just as 'A' begins the alphabet, God is the source and origin of the cosmos.",
        },
      });
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.ok(res.data.kural);
      createdKuralId = res.data.kural.id;
    });

    test("POST /api/admin/thirukkural rejects duplicate kural numbers", async () => {
      const res = await request("/api/admin/thirukkural", {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
        body: {
          kural_number: testKuralNumber,
          tamil_text: "Duplicate Tamil",
          english_meaning: "Duplicate English",
        },
      });
      assert.equal(res.status, 400);
      assert.equal(res.data.success, false);
    });

    test("PUT /api/admin/thirukkural updates existing kural", async () => {
      const res = await request(`/api/admin/thirukkural?id=${createdKuralId}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${authToken}` },
        body: {
          explanation: "Updated explanation text.",
        },
      });
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.equal(res.data.kural.explanation, "Updated explanation text.");
    });

    test("PUT /api/admin/thirukkural returns 404 for non-existent id", async () => {
      const res = await request("/api/admin/thirukkural?id=999999", {
        method: "PUT",
        headers: { Authorization: `Bearer ${authToken}` },
        body: { explanation: "Ghost" },
      });
      assert.equal(res.status, 404);
      assert.equal(res.data.success, false);
    });

    test("DELETE /api/admin/thirukkural deletes the kural", async () => {
      const res = await request(`/api/admin/thirukkural?id=${createdKuralId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${authToken}` },
      });
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
    });

    test("DELETE /api/admin/thirukkural returns 404 for non-existent id", async () => {
      const res = await request("/api/admin/thirukkural?id=999999", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${authToken}` },
      });
      assert.equal(res.status, 404);
      assert.equal(res.data.success, false);
    });
  });

  // ==========================================
  // 5. Calendars Controller
  // ==========================================
  describe("Calendars Controller", () => {
    test("GET /api/admin/calendars returns calendar list", async () => {
      const res = await request("/api/admin/calendars", {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.ok(Array.isArray(res.data.calendars));
    });

    test("POST /api/admin/calendars fails without file or title", async () => {
      const res = await request("/api/admin/calendars", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        },
        body: { title: "No file" },
      });
      assert.equal(res.status, 400);
      assert.equal(res.data.success, false);
    });

    test("POST /api/admin/calendars rejects fake PDF without %PDF magic bytes", async () => {
      const form = new FormData();
      form.append("title", "Fake PDF");
      const fakeBlob = new Blob(["PLAIN_TEXT_NOT_A_REAL_PDF"], { type: "application/pdf" });
      form.append("file", fakeBlob, "fake.pdf");

      const res = await request("/api/admin/calendars", {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
        body: form,
      });

      assert.equal(res.status, 400);
      assert.equal(res.data.success, false);
      assert.match(res.data.message, /Invalid file content/);
    });

    test("POST /api/admin/calendars accepts any file type including image files", async () => {
      const form = new FormData();
      form.append("title", "Academic Calendar Image");
      form.append("description", "Full year schedule");
      const fakeJpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]);
      form.append("file", new Blob([fakeJpg], { type: "image/jpeg" }), "calendar.jpg");

      const res = await request("/api/admin/calendars", {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
        body: form,
      });

      if (res.status === 409) {
        assert.match(res.data.message, /already existing PDF/);
        return;
      }

      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.ok(res.data.calendar);
      assert.equal(res.data.calendar.title, "Academic Calendar Image");

      // Cleanup created calendar
      if (res.data.calendar.id) {
        await request(`/api/admin/calendars?id=${res.data.calendar.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${authToken}` },
        });
      }
    });

    test("DELETE /api/admin/calendars returns 400 when id is missing", async () => {
      const res = await request("/api/admin/calendars", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${authToken}` },
      });
      assert.equal(res.status, 400);
      assert.equal(res.data.success, false);
      assert.equal(res.data.message, "Calendar ID is required in query parameters");
    });

    test("DELETE /api/admin/calendars returns 404 for non-existent calendar", async () => {
      const res = await request("/api/admin/calendars?id=999999", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${authToken}` },
      });
      assert.equal(res.status, 404);
      assert.equal(res.data.success, false);
      assert.equal(res.data.message, "Calendar not found");
    });
  });

  // ==========================================
  // 6. Galleries Controller
  // ==========================================
  describe("Galleries Controller", () => {
    test("GET /api/admin/galleries returns gallery list", async () => {
      const res = await request("/api/admin/galleries", {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.ok(Array.isArray(res.data.galleries));
    });

    test("POST /api/admin/galleries fails without image or title", async () => {
      const res = await request("/api/admin/galleries", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        },
        body: { title: "No image" },
      });
      assert.equal(res.status, 400);
      assert.equal(res.data.success, false);
    });

    test("POST /api/admin/galleries rejects images that are 30 MB or larger", async () => {
      const form = new FormData();
      form.append("title", "Oversized Image");
      const oversized = new Uint8Array(30 * 1024 * 1024);
      oversized[0] = 0xff;
      oversized[1] = 0xd8;
      oversized[2] = 0xff;
      form.append("image", new Blob([oversized], { type: "image/jpeg" }), "big.jpg");

      const res = await request("/api/admin/galleries", {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
        body: form,
      });

      assert.equal(res.status, 400);
      assert.equal(res.data.success, false);
      assert.equal(
        res.data.message,
        "Image size must be below 30 MB. Please select a smaller image."
      );
    });

    test("POST /api/admin/galleries rejects if any selected image is 30 MB or larger", async () => {
      const form = new FormData();
      form.append("title", "Mixed Images");
      const smallFake = new Blob(["PLAIN_TEXT_NOT_A_REAL_IMAGE"], { type: "image/png" });
      form.append("image", smallFake, "small.png");
      const oversized = new Uint8Array(30 * 1024 * 1024);
      oversized[0] = 0x89;
      oversized[1] = 0x50;
      oversized[2] = 0x4e;
      oversized[3] = 0x47;
      form.append("image", new Blob([oversized], { type: "image/png" }), "big.png");

      const res = await request("/api/admin/galleries", {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
        body: form,
      });

      assert.equal(res.status, 400);
      assert.equal(res.data.success, false);
      assert.equal(
        res.data.message,
        "Image size must be below 30 MB. Please select a smaller image."
      );
    });

    test("POST /api/admin/galleries rejects fake image without image magic bytes", async () => {
      const form = new FormData();
      form.append("title", "Fake Image");
      const fakeBlob = new Blob(["PLAIN_TEXT_NOT_A_REAL_IMAGE"], { type: "image/png" });
      form.append("image", fakeBlob, "fake.png");

      const res = await request("/api/admin/galleries", {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
        body: form,
      });

      assert.equal(res.status, 400);
      assert.equal(res.data.success, false);
      assert.match(res.data.message, /Invalid file content/);
    });

    test("POST /api/admin/galleries accepts file upload with field name 'file' (abuthahir1.jpg scenario)", async () => {
      const form = new FormData();
      form.append("title", "Academic Calendar Gallery");
      form.append("description", "Full academic year schedulee");
      const fakeJpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]);
      // Use field name 'file' exactly like user did in Postman
      form.append("file", new Blob([fakeJpg], { type: "image/jpeg" }), "abuthahir1.jpg");

      const res = await request("/api/admin/galleries", {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
        body: form,
      });

      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.ok(res.data.gallery);
      assert.equal(res.data.gallery.title, "Academic Calendar Gallery");

      // Cleanup created gallery
      if (res.data.gallery.id) {
        await request(`/api/admin/galleries?id=${res.data.gallery.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${authToken}` },
        });
      }
    });

    test("DELETE /api/admin/galleries returns 400 when id is missing", async () => {
      const res = await request("/api/admin/galleries", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${authToken}` },
      });
      assert.equal(res.status, 400);
      assert.equal(res.data.success, false);
      assert.equal(res.data.message, "Gallery ID is required in query parameters");
    });

    test("DELETE /api/admin/galleries returns 404 for non-existent gallery", async () => {
      const res = await request("/api/admin/galleries?id=999999", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${authToken}` },
      });
      assert.equal(res.status, 404);
      assert.equal(res.data.success, false);
      assert.equal(res.data.message, "Gallery item not found");
    });
  });

  // ==========================================
  // 7. Profile Controller
  // ==========================================
  describe("Admin Profile Controller", () => {
    test("GET /api/admin/profile without token returns 401", async () => {
      const res = await request("/api/admin/profile");
      assert.equal(res.status, 401);
      assert.equal(res.data.success, false);
    });

    test("GET /api/admin/profile returns 200 with valid token", async () => {
      const res = await request("/api/admin/profile", {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.ok(res.data.profile);
      assert.ok(res.data.profile.email);
    });

    test("POST /api/admin/profile validates required fields", async () => {
      const res = await request("/api/admin/profile", {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
        body: { full_name: "Incomplete" },
      });
      assert.equal(res.status, 400);
      assert.equal(res.data.success, false);
      assert.equal(res.data.message, "full_name and alternative_email are required fields");
    });

    test("POST /api/admin/profile updates profile data", async () => {
      const res = await request("/api/admin/profile", {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
        body: {
          full_name: "Test Admin",
          alternative_email: "testadmin@britoschool.com",
          phone_primary: "9876543210",
          School_location: "Chennai",
        },
      });
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.ok(res.data.profile);
      assert.equal(res.data.profile.full_name, "Test Admin");
    });

    test("PUT /api/admin/profile updates profile and returns 200", async () => {
      const res = await request("/api/admin/profile", {
        method: "PUT",
        headers: { Authorization: `Bearer ${authToken}` },
        body: { full_name: "Updated Admin Name", School_location: "Updated Location" },
      });
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.ok(res.data.profile);
      assert.equal(res.data.profile.full_name, "Updated Admin Name");
    });

    test("DELETE /api/admin/profile returns 404 (endpoint removed)", async () => {
      const res = await request("/api/admin/profile", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${authToken}` },
      });
      assert.equal(res.status, 404);
      assert.equal(res.data.success, false);
      assert.equal(res.data.message, "Endpoint not found");
    });
  });

  // ==========================================
  // 8. Dashboard Controller
  // ==========================================
  describe("Dashboard Controller", () => {
    test("GET /api/admin/dashboard without token returns 401", async () => {
      const res = await request("/api/admin/dashboard");
      assert.equal(res.status, 401);
      assert.equal(res.data.success, false);
    });

    test("GET /api/admin/dashboard with valid token returns 200", async () => {
      const res = await request("/api/admin/dashboard", {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.ok(res.data.dashboard);
    });

    test("GET /api/admin/dashboard has correct structure", async () => {
      const res = await request("/api/admin/dashboard", {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      assert.equal(res.status, 200);
      const { dashboard } = res.data;
      assert.ok(dashboard.announcements);
      assert.ok(dashboard.calendars);
      assert.ok(dashboard.galleries);
      assert.ok(dashboard.thirukkural);
      assert.ok(dashboard.generatedAt);
    });

    test("GET /api/admin/dashboard counts are numbers", async () => {
      const res = await request("/api/admin/dashboard", {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      assert.equal(res.status, 200);
      const { dashboard } = res.data;
      assert.ok(typeof dashboard.announcements.total === "number");
      assert.ok(typeof dashboard.calendars.total === "number");
      assert.ok(typeof dashboard.galleries.total === "number");
      assert.ok(typeof dashboard.thirukkural.total === "number");
    });

    test("GET /api/admin/dashboard announcements has byCategory array", async () => {
      const res = await request("/api/admin/dashboard", {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      assert.equal(res.status, 200);
      assert.ok(Array.isArray(res.data.dashboard.announcements.byCategory));
    });
  });

  // ==========================================
  // 9. Public Content APIs & Conditional ETag Caching
  // ==========================================
  describe("Public Content APIs & Caching", () => {
    test("GET /api/public/announcements returns 200 without token and includes ETag header", async () => {
      const res = await request("/api/public/announcements");
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.ok(Array.isArray(res.data.announcements));
      assert.ok(res.headers.get("etag"));
      const cacheControl = res.headers.get("cache-control");
      assert.ok(cacheControl.includes("public"));
      assert.ok(cacheControl.includes("max-age=0"));
      assert.ok(cacheControl.includes("must-revalidate"));
      assert.equal(cacheControl.includes("stale-while-revalidate"), false);
    });

    test("GET /api/public/announcements returns 304 Not Modified when If-None-Match matches ETag", async () => {
      const first = await request("/api/public/announcements");
      const etag = first.headers.get("etag");
      assert.ok(etag);

      const second = await request("/api/public/announcements", {
        headers: { "If-None-Match": etag },
      });
      assert.equal(second.status, 304);
    });

    test("GET /api/public/calendars returns 200 without token", async () => {
      const res = await request("/api/public/calendars");
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.ok(Array.isArray(res.data.calendars));
      const cacheControl = res.headers.get("cache-control");
      assert.ok(cacheControl.includes("max-age=0"));
      assert.ok(cacheControl.includes("must-revalidate"));
      assert.equal(cacheControl.includes("stale-while-revalidate"), false);
    });

    test("GET /api/public/galleries returns 200 without token", async () => {
      const res = await request("/api/public/galleries");
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.ok(Array.isArray(res.data.galleries));
      const cacheControl = res.headers.get("cache-control");
      assert.ok(cacheControl.includes("max-age=0"));
      assert.ok(cacheControl.includes("must-revalidate"));
      assert.equal(cacheControl.includes("stale-while-revalidate"), false);
    });

    test("GET /api/public/thirukkural/daily keeps its longer cache policy", async () => {
      const res = await request("/api/public/thirukkural/daily");
      assert.equal(res.status, 200);
      assert.match(res.headers.get("cache-control") || "", /stale-while-revalidate=60/);
    });

    test("gallery and calendar writes replace a stale public ETag", async () => {
      const miniJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);
      const galleryTitle = `Cache freshness ${Date.now()}`;
      let galleryId = null;
      let calendarId = null;

      try {
        const beforeGallery = await request("/api/public/galleries");
        assert.equal(beforeGallery.status, 200);
        if (beforeGallery.data.galleries.length < 30) {
          const form = new FormData();
          form.append("title", galleryTitle);
          form.append("description", "First gallery description");
          form.append("image", new Blob([miniJpeg], { type: "image/jpeg" }), "fresh.jpg");
          const created = await request("/api/admin/galleries", {
            method: "POST",
            headers: { Authorization: `Bearer ${authToken}` },
            body: form,
          });
          assert.equal(created.status, 200);
          galleryId = created.data.gallery.id;

          const afterCreate = await request("/api/public/galleries", {
            headers: { "If-None-Match": beforeGallery.headers.get("etag") },
          });
          assert.equal(afterCreate.status, 200);
          assert.ok(afterCreate.data.galleries.some((item) => item.id === galleryId));

          const updateForm = new FormData();
          updateForm.append("title", `${galleryTitle} updated`);
          updateForm.append("description", "Updated gallery description");
          const updated = await request(`/api/admin/galleries?id=${galleryId}`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${authToken}` },
            body: updateForm,
          });
          assert.equal(updated.status, 200);

          const afterUpdate = await request("/api/public/galleries", {
            headers: { "If-None-Match": afterCreate.headers.get("etag") },
          });
          assert.equal(afterUpdate.status, 200);
          const updatedItem = afterUpdate.data.galleries.find((item) => item.id === galleryId);
          assert.equal(updatedItem.title, `${galleryTitle} updated`);
          assert.equal(updatedItem.description, "Updated gallery description");

          const deleted = await request(`/api/admin/galleries?id=${galleryId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${authToken}` },
          });
          assert.equal(deleted.status, 200);
          galleryId = null;

          const afterDelete = await request("/api/public/galleries", {
            headers: { "If-None-Match": afterUpdate.headers.get("etag") },
          });
          assert.equal(afterDelete.status, 200);
          assert.equal(
            afterDelete.data.galleries.some((item) => item.title === `${galleryTitle} updated`),
            false
          );
        }

        const beforeCalendar = await request("/api/public/calendars");
        assert.equal(beforeCalendar.status, 200);
        if (beforeCalendar.data.calendars.length === 0) {
          const form = new FormData();
          form.append("title", "Cache freshness calendar");
          form.append("description", "Calendar description");
          form.append("file", new Blob([miniJpeg], { type: "image/jpeg" }), "fresh.jpg");
          const created = await request("/api/admin/calendars", {
            method: "POST",
            headers: { Authorization: `Bearer ${authToken}` },
            body: form,
          });
          assert.equal(created.status, 200);
          calendarId = created.data.calendar.id;

          const afterCreate = await request("/api/public/calendars", {
            headers: { "If-None-Match": beforeCalendar.headers.get("etag") },
          });
          assert.equal(afterCreate.status, 200);
          const createdItem = afterCreate.data.calendars.find((item) => item.id === calendarId);
          assert.ok(createdItem);
          assert.equal(createdItem.title, "Cache freshness calendar");

          const deleted = await request(`/api/admin/calendars?id=${calendarId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${authToken}` },
          });
          assert.equal(deleted.status, 200);
          calendarId = null;

          const afterDelete = await request("/api/public/calendars", {
            headers: { "If-None-Match": afterCreate.headers.get("etag") },
          });
          assert.equal(afterDelete.status, 200);
          assert.equal(
            afterDelete.data.calendars.some((item) => item.id === created.data.calendar.id),
            false
          );
        }
      } finally {
        if (galleryId) {
          await request(`/api/admin/galleries?id=${galleryId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${authToken}` },
          });
        }
        if (calendarId) {
          await request(`/api/admin/calendars?id=${calendarId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${authToken}` },
          });
        }
      }
    });

    test("GET /api/public/thirukkural returns 200 without token", async () => {
      const res = await request("/api/public/thirukkural");
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.ok(Array.isArray(res.data.kurals));
    });

    test("GET /api/public/thirukkural/daily returns 200 without token", async () => {
      const res = await request("/api/public/thirukkural/daily");
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.ok(Object.prototype.hasOwnProperty.call(res.data, "kural"));
    });

    test("Aliased route GET /api/announcements works publicly without token", async () => {
      const res = await request("/api/announcements");
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
    });
  });

  // ==========================================
  // 10. Admin Write + Public Read Consistency & Cache Invalidation
  // ==========================================
  describe("Admin Write + Public Read Consistency (Mandatory Workflow)", () => {
    test("Thirukkural Workflow: Admin Create -> Public Read -> Admin Update -> Public Read -> Admin Delete -> Public Verify", async () => {
      const testKuralNumber = 9988;
      await pool.query("DELETE FROM thirukkural WHERE kural_number = ?", [testKuralNumber]);

      // 1. Admin adds new Thirukkural
      const createRes = await request("/api/admin/thirukkural", {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
        body: {
          kural_number: testKuralNumber,
          tamil_text: "அகர முதல எழுத்தெல்லாம் ஆதி பகவன் முதற்றே உலகு",
          english_meaning: "As the letter A is the first of all letters, so the eternal God is first in the world.",
          explanation: "Initial test explanation",
        },
      });
      assert.equal(createRes.status, 200);
      assert.equal(createRes.data.success, true);
      const kuralId = createRes.data.kural.id;

      const publicHeaders = { "X-Test-Kolkata-Date": "2026-12-11" };

      // 2. Public daily sequence is independent of this isolated admin record
      const publicRead1 = await request("/api/public/thirukkural", { headers: publicHeaders });
      assert.equal(publicRead1.status, 200);
      assert.equal(publicRead1.data.kural.kural_number, 1);
      assert.notEqual(publicRead1.data.kural.kural_number, testKuralNumber);

      const adminList1 = await request("/api/admin/thirukkural", {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const foundInAdmin = adminList1.data.kurals.find((k) => k.kural_number === testKuralNumber);
      assert.ok(foundInAdmin);
      assert.equal(foundInAdmin.explanation, "Initial test explanation");

      // 3. Admin updates the isolated Thirukkural
      const updateRes = await request(`/api/admin/thirukkural?id=${kuralId}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${authToken}` },
        body: {
          explanation: "Updated explanation by admin",
        },
      });
      assert.equal(updateRes.status, 200);

      const adminList2 = await request("/api/admin/thirukkural", {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const foundUpdated = adminList2.data.kurals.find((k) => k.kural_number === testKuralNumber);
      assert.equal(foundUpdated.explanation, "Updated explanation by admin");

      const publicRead2 = await request("/api/public/thirukkural", { headers: publicHeaders });
      assert.equal(publicRead2.data.kural.kural_number, 1);

      // 5. Admin deletes the isolated test entry
      const deleteRes = await request(`/api/admin/thirukkural?id=${kuralId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${authToken}` },
      });
      assert.equal(deleteRes.status, 200);

      const publicRead3 = await request("/api/public/thirukkural", { headers: publicHeaders });
      assert.equal(publicRead3.data.kural.kural_number, 1);
    });

    test("Announcements Workflow: Admin Create -> Public Read -> Admin Update -> Public Read -> Admin Delete -> Public Verify", async () => {
      // 1. Admin adds announcement
      const createRes = await request("/api/admin/announcements", {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
        body: {
          title: "Public Read Consistency Test",
          content: "Initial announcement content",
          category: "Exam",
        },
      });
      assert.equal(createRes.status, 200);
      const announcementId = createRes.data.announcement.id;

      // 2. Public visitor reads
      const read1 = await request("/api/public/announcements");
      assert.equal(read1.status, 200);
      const item1 = read1.data.announcements.find((a) => a.id === announcementId);
      assert.ok(item1);
      assert.equal(item1.title, "Public Read Consistency Test");

      // 3. Admin updates announcement
      const updateRes = await request(`/api/admin/announcements?id=${announcementId}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${authToken}` },
        body: {
          title: "Public Read Consistency Test - UPDATED",
        },
      });
      assert.equal(updateRes.status, 200);

      // 4. A browser still holding the previous ETag must receive the update, not 304.
      const read2 = await request("/api/public/announcements", {
        headers: { "If-None-Match": read1.headers.get("etag") },
      });
      assert.equal(read2.status, 200);
      const item2 = read2.data.announcements.find((a) => a.id === announcementId);
      assert.ok(item2);
      assert.equal(item2.title, "Public Read Consistency Test - UPDATED");
      assert.notEqual(read2.headers.get("etag"), read1.headers.get("etag"));

      // 5. Admin deletes announcement
      const deleteRes = await request(`/api/admin/announcements?id=${announcementId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${authToken}` },
      });
      assert.equal(deleteRes.status, 200);

      // 6. The ETag from before the delete must not keep the deleted row visible.
      const read3 = await request("/api/public/announcements", {
        headers: { "If-None-Match": read2.headers.get("etag") },
      });
      assert.equal(read3.status, 200);
      const item3 = read3.data.announcements.find((a) => a.id === announcementId);
      assert.equal(item3, undefined);
    });
  });

  // ==========================================
  // 11. 404 Route Handling
  // ==========================================
  describe("Gallery Capacity Business Rule (max 30)", () => {
    const CAPACITY_TITLE_PREFIX = "Capacity Test Image";
    const miniJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);

    const uploadMiniJpeg = async (title) => {
      const form = new FormData();
      form.append("title", title);
      form.append("image", new Blob([miniJpeg], { type: "image/jpeg" }), "cap.jpg");
      return request("/api/admin/galleries", {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
        body: form,
      });
    };

    after(async () => {
      await pool.query("DELETE FROM galleries WHERE title LIKE ?", [`${CAPACITY_TITLE_PREFIX}%`]);
    });

    test("uploads succeed through the 30th image and reject the 31st", async () => {
      await pool.query("DELETE FROM galleries WHERE title LIKE ?", [`${CAPACITY_TITLE_PREFIX}%`]);
      const [[{ total: existing }]] = await pool.query(
        "SELECT COUNT(*) AS total FROM galleries WHERE title NOT LIKE ?",
        [`${CAPACITY_TITLE_PREFIX}%`]
      );
      const existingCount = Number(existing || 0);
      const seedNeeded = Math.max(0, 29 - existingCount);

      for (let i = 1; i <= seedNeeded; i += 1) {
        await pool.query(
          "INSERT INTO galleries (title, description, image_path) VALUES (?, ?, ?)",
          [`${CAPACITY_TITLE_PREFIX} ${i}`, "seed", `/uploads/galleries/capacity-seed-${i}.jpg`]
        );
      }

      if (existingCount >= 30) {
        const blocked = await uploadMiniJpeg(`${CAPACITY_TITLE_PREFIX} 31`);
        assert.equal(blocked.status, 409);
        return;
      }

      const thirtieth = await uploadMiniJpeg(`${CAPACITY_TITLE_PREFIX} 30`);
      assert.equal(thirtieth.status, 200);
      assert.equal(thirtieth.data.success, true);
      assert.equal(thirtieth.data.total, 30);
      assert.equal(thirtieth.data.remaining, 0);
      const thirtiethId = thirtieth.data.gallery.id;

      const thirtyFirst = await uploadMiniJpeg(`${CAPACITY_TITLE_PREFIX} 31`);
      assert.equal(thirtyFirst.status, 409);
      assert.equal(thirtyFirst.data.success, false);
      assert.equal(
        thirtyFirst.data.message,
        "Maximum gallery capacity reached. Only 30 images are allowed. Please delete an existing image before uploading another."
      );

      const [countAtCap] = await pool.query("SELECT COUNT(*) AS total FROM galleries");
      assert.equal(Number(countAtCap[0].total), 30);

      const publicAtCap = await request("/api/public/galleries");
      assert.ok(publicAtCap.data.galleries.length <= 30);

      const deleted = await request(`/api/admin/galleries?id=${thirtiethId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${authToken}` },
      });
      assert.equal(deleted.status, 200);
      assert.equal(deleted.data.total, 29);
      assert.equal(deleted.data.remaining, 1);

      const replacement = await uploadMiniJpeg(`${CAPACITY_TITLE_PREFIX} replacement`);
      assert.equal(replacement.status, 200);
      assert.equal(replacement.data.total, 30);

      const updateRes = await request(`/api/admin/galleries?id=${replacement.data.gallery.id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${authToken}` },
        body: (() => {
          const form = new FormData();
          form.append("title", `${CAPACITY_TITLE_PREFIX} updated`);
          form.append("image", new Blob([miniJpeg], { type: "image/jpeg" }), "updated.jpg");
          return form;
        })(),
      });
      assert.equal(updateRes.status, 200);
      assert.equal(updateRes.data.total, 30);
    });

    test("concurrent uploads at 29 images never produce more than 30 rows", async () => {
      await pool.query("DELETE FROM galleries WHERE title LIKE ?", [`${CAPACITY_TITLE_PREFIX}%`]);
      const [[{ total: existing }]] = await pool.query(
        "SELECT COUNT(*) AS total FROM galleries WHERE title NOT LIKE ?",
        [`${CAPACITY_TITLE_PREFIX}%`]
      );
      const existingCount = Number(existing || 0);
      const seedNeeded = Math.max(0, 29 - existingCount);

      for (let i = 1; i <= seedNeeded; i += 1) {
        await pool.query(
          "INSERT INTO galleries (title, description, image_path) VALUES (?, ?, ?)",
          [`${CAPACITY_TITLE_PREFIX} concurrent ${i}`, "seed", `/uploads/galleries/capacity-concurrent-${i}.jpg`]
        );
      }

      if (existingCount >= 30) {
        const blocked = await uploadMiniJpeg(`${CAPACITY_TITLE_PREFIX} concurrent A`);
        assert.equal(blocked.status, 409);
        return;
      }

      const [first, second] = await Promise.all([
        uploadMiniJpeg(`${CAPACITY_TITLE_PREFIX} concurrent A`),
        uploadMiniJpeg(`${CAPACITY_TITLE_PREFIX} concurrent B`),
      ]);

      const statuses = [first.status, second.status].sort();
      assert.equal(statuses[0], 200);
      assert.equal(statuses[1], 409);

      const [countRows] = await pool.query("SELECT COUNT(*) AS total FROM galleries");
      assert.ok(Number(countRows[0].total) <= 30);
      assert.equal(Number(countRows[0].total), 30);
    });
  });

  describe("Daily Thirukkural sequence is independent of admin writes", () => {
    after(async () => {
      await pool.query("DELETE FROM thirukkural WHERE kural_number IN (?, ?, ?)", [88001, 88002, 88003]);
    });

    test("validation failure does not change the daily sequence kural", async () => {
      const before = await request("/api/public/thirukkural/daily", {
        headers: { "X-Test-Kolkata-Date": "2026-12-12" },
      });
      assert.equal(before.data.kural.kural_number, 2);

      const failed = await request("/api/admin/thirukkural", {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
        body: { kural_number: 88099 },
      });
      assert.equal(failed.status, 400);

      const after = await request("/api/public/thirukkural/daily", {
        headers: { "X-Test-Kolkata-Date": "2026-12-12" },
      });
      assert.equal(after.data.kural.kural_number, 2);
    });
  });

  describe("CORS", () => {
    test("allowed local origin receives Access-Control-Allow-Origin", async () => {
      const res = await request("/api/public/announcements", {
        headers: { Origin: "http://localhost:5173" },
      });
      assert.equal(res.status, 200);
      assert.equal(res.headers.get("access-control-allow-origin"), "http://localhost:5173");
    });

    test("unauthorized origin is not reflected in CORS headers", async () => {
      const res = await request("/api/public/announcements", {
        headers: { Origin: "https://evil.example" },
      });
      assert.equal(res.status, 200);
      assert.notEqual(res.headers.get("access-control-allow-origin"), "https://evil.example");
    });

    test("OPTIONS preflight succeeds for an allowed origin", async () => {
      const res = await request("/api/public/announcements", {
        method: "OPTIONS",
        headers: {
          Origin: "http://localhost:5173",
          "Access-Control-Request-Method": "GET",
          "Access-Control-Request-Headers": "authorization,content-type",
        },
      });
      assert.ok(res.status === 204 || res.status === 200);
      assert.equal(res.headers.get("access-control-allow-origin"), "http://localhost:5173");
    });

    test("requests without an Origin header still succeed", async () => {
      const res = await request("/health/live");
      assert.equal(res.status, 200);
      assert.equal(res.data.status, "UP");
    });
  });

  describe("Forgot password anti-enumeration", () => {
    test("registered and unknown emails return the same status and message", async () => {
      const unknown = await request("/api/admin/forgot-password", {
        method: "POST",
        body: { email: "doesnotexist_98765@example.com" },
      });
      const known = await request("/api/admin/forgot-password", {
        method: "POST",
        body: { email: testEmail },
      });
      assert.equal(unknown.status, known.status);
      assert.equal(unknown.status, 200);
      assert.deepEqual(unknown.data, known.data);
      assert.equal(known.data.message, GENERIC_FORGOT_MESSAGE);
    });

    test("invalid email format returns 400 without revealing accounts", async () => {
      const res = await request("/api/admin/forgot-password", {
        method: "POST",
        body: { email: "not-an-email" },
      });
      assert.equal(res.status, 400);
      assert.equal(res.data.success, false);
      assert.equal(res.data.message, "A valid email address is required");
    });

    test("SMTP failure for a registered email still returns the generic 200", async () => {
      const original = mailer.sendOtpEmail;
      mailer.sendOtpEmail = async () => {
        throw new Error("SMTP connection refused");
      };
      try {
        const res = await request("/api/admin/forgot-password", {
          method: "POST",
          body: { email: testEmail },
        });
        assert.equal(res.status, 200);
        assert.equal(res.data.message, GENERIC_FORGOT_MESSAGE);
        const [rows] = await pool.query("SELECT otp_code FROM admins WHERE email = ? LIMIT 1", [testEmail]);
        assert.equal(rows[0].otp_code, null);
      } finally {
        mailer.sendOtpEmail = original;
      }
    });

    test("invalid OTP and unknown account use the same reset error", async () => {
      const unknown = await request("/api/admin/reset-password", {
        method: "POST",
        body: {
          email: "doesnotexist_98765@example.com",
          otp: "000000",
          newPassword: "password123",
          confirmPassword: "password123",
        },
      });
      const known = await request("/api/admin/reset-password", {
        method: "POST",
        body: {
          email: testEmail,
          otp: "000000",
          newPassword: "password123",
          confirmPassword: "password123",
        },
      });
      assert.equal(unknown.status, 400);
      assert.equal(known.status, 400);
      assert.equal(unknown.data.message, known.data.message);
      assert.equal(unknown.data.message, "Invalid OTP code.");
    });

    test("expired OTP is rejected", async () => {
      await pool.execute(
        "UPDATE admins SET otp_code = ?, otp_expires_at = DATE_SUB(NOW(), INTERVAL 5 MINUTE) WHERE email = ?",
        ["654321", testEmail]
      );
      const res = await request("/api/admin/reset-password", {
        method: "POST",
        body: {
          email: testEmail,
          otp: "654321",
          newPassword: "password123",
          confirmPassword: "password123",
        },
      });
      assert.equal(res.status, 400);
      assert.equal(res.data.message, "OTP has expired! Please request a new one.");
      await pool.execute("UPDATE admins SET otp_code = NULL, otp_expires_at = NULL WHERE email = ?", [testEmail]);
    });

    test("successful reset then reused OTP fails", async () => {
      const [beforeRows] = await pool.query("SELECT password FROM admins WHERE email = ? LIMIT 1", [testEmail]);
      const originalHash = beforeRows[0].password;
      try {
        const forgot = await request("/api/admin/forgot-password", {
          method: "POST",
          body: { email: testEmail },
        });
        assert.equal(forgot.status, 200);
        const [otpRows] = await pool.query("SELECT otp_code FROM admins WHERE email = ? LIMIT 1", [testEmail]);
        const otp = otpRows[0].otp_code;
        assert.ok(otp);

        const reset = await request("/api/admin/reset-password", {
          method: "POST",
          body: {
            email: testEmail,
            otp,
            newPassword: "TempReset9",
            confirmPassword: "TempReset9",
          },
        });
        assert.equal(reset.status, 200);
        assert.equal(reset.data.success, true);

        const reuse = await request("/api/admin/reset-password", {
          method: "POST",
          body: {
            email: testEmail,
            otp,
            newPassword: "TempReset9",
            confirmPassword: "TempReset9",
          },
        });
        assert.equal(reuse.status, 400);
        assert.equal(reuse.data.message, "Invalid OTP code.");
      } finally {
        await pool.execute(
          "UPDATE admins SET password = ?, otp_code = NULL, otp_expires_at = NULL WHERE email = ?",
          [originalHash, testEmail]
        );
      }
    });
  });

  describe("Public cache generation and single-flight", () => {
    test("stale in-flight fill does not populate cache after invalidate (Scenario A)", async () => {
      const cache = new ContentCache(5000, 20);
      let releaseFetch;
      let started;
      const startedPromise = new Promise((resolve) => {
        started = resolve;
      });
      const fetchFn = () => {
        started();
        return new Promise((resolve) => {
          releaseFetch = () => resolve({ title: "old-announcement" });
        });
      };

      const loadPromise = cache.load("announcements:all:1", "announcements", fetchFn);
      await startedPromise;
      cache.invalidate("announcements");
      releaseFetch();
      const result = await loadPromise;

      assert.equal(result.data.title, "old-announcement");
      assert.equal(result.ephemeral, true);
      assert.equal(cache.get("announcements:all:1"), null);

      const fresh = await cache.load("announcements:all:1", "announcements", async () => ({
        title: "new-announcement",
      }));
      assert.equal(fresh.data.title, "new-announcement");
      assert.equal(fresh.ephemeral, undefined);
    });

    test("concurrent loads share one database fill for the same generation (Scenario B)", async () => {
      const cache = new ContentCache(5000, 20);
      let fills = 0;
      const fetchFn = async () => {
        fills += 1;
        await new Promise((resolve) => setTimeout(resolve, 25));
        return { fills };
      };

      const [a, b, c] = await Promise.all([
        cache.load("announcements:all:1", "announcements", fetchFn),
        cache.load("announcements:all:1", "announcements", fetchFn),
        cache.load("announcements:all:1", "announcements", fetchFn),
      ]);

      assert.equal(fills, 1);
      assert.equal(a.data.fills, 1);
      assert.equal(b.data.fills, 1);
      assert.equal(c.data.fills, 1);
      assert.equal(cache.inflight.size, 0);
    });

    test("admin invalidate then load returns the newest data (Scenario C)", async () => {
      const cache = new ContentCache(5000, 20);
      await cache.load("announcements:all:1", "announcements", async () => ({ title: "before" }));
      cache.invalidate("announcements");
      const after = await cache.load("announcements:all:1", "announcements", async () => ({ title: "after" }));
      assert.equal(after.data.title, "after");
    });

    test("older generations never overwrite a newer cache (Scenario D)", async () => {
      const cache = new ContentCache(5000, 20);
      let releaseFirst;
      let started;
      const startedPromise = new Promise((resolve) => {
        started = resolve;
      });

      const first = cache.load("announcements:all:1", "announcements", () => {
        started();
        return new Promise((resolve) => {
          releaseFirst = () => resolve({ title: "gen-0" });
        });
      });
      await startedPromise;
      cache.invalidate("announcements");
      cache.invalidate("announcements");
      const second = await cache.load("announcements:all:1", "announcements", async () => ({ title: "gen-2" }));
      releaseFirst();
      await first;

      assert.equal(second.data.title, "gen-2");
      assert.equal(cache.get("announcements:all:1").data.title, "gen-2");
    });

    test("expired entries refresh on the next load (Scenario E)", async () => {
      const cache = new ContentCache(30, 20);
      const first = await cache.load("announcements:all:1", "announcements", async () => ({ n: 1 }));
      assert.equal(first.data.n, 1);
      await new Promise((resolve) => setTimeout(resolve, 40));
      assert.equal(cache.get("announcements:all:1"), null);
      const second = await cache.load("announcements:all:1", "announcements", async () => ({ n: 2 }));
      assert.equal(second.data.n, 2);
    });
  });

  describe("Route Fallback", () => {
    test("Unknown route returns 404 JSON", async () => {
      const res = await request("/api/admin/non-existent-route-xyz");
      assert.equal(res.status, 404);
      assert.equal(res.data.success, false);
      assert.equal(res.data.message, "Endpoint not found");
    });
  });
});
