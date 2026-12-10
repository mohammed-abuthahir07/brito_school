/**
 * Controlled verification. Creates only rows titled with VERIFY_PREFIX and deletes those rows.
 * Does not delete or replace an existing school calendar.
 */
const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const { getJwtSecret } = require("../config/jwt");

const BASE = process.env.VERIFY_API || "http://127.0.0.1:5000";
const PREFIX = `VERIFY ${Date.now()}`;
const miniJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);

async function request(path, options = {}) {
  const started = performance.now();
  const res = await fetch(`${BASE}${path}`, options);
  const type = res.headers.get("content-type") || "";
  let data = null;
  let bytes = 0;
  if (type.includes("application/json")) {
    data = await res.json();
    bytes = JSON.stringify(data).length;
  } else {
    const buf = await res.arrayBuffer();
    bytes = buf.byteLength;
  }
  return { status: res.status, data, bytes, ms: Number((performance.now() - started).toFixed(1)), headers: res.headers };
}

async function main() {
  const report = { prefix: PREFIX, steps: [] };
  const note = (name, detail) => {
    report.steps.push({ name, ...detail });
    console.log(JSON.stringify({ name, ...detail }));
  };

  const [[admin]] = await pool.query("SELECT id, email FROM admins ORDER BY id ASC LIMIT 1");
  if (!admin) throw new Error("No admin row");
  const token = jwt.sign({ id: admin.id, email: admin.email }, getJwtSecret(), { expiresIn: "15m" });
  const auth = { Authorization: `Bearer ${token}` };

  const noToken = await request("/api/admin/announcements");
  note("admin without token", { status: noToken.status, pass: noToken.status === 401 });

  const badLogin = await request("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "nobody-verify@example.com", password: "not-a-real-password" }),
  });
  note("invalid login", { status: badLogin.status, pass: badLogin.status === 401 || badLogin.status === 400 });

  const created = await request("/api/admin/announcements", {
    method: "POST",
    headers: { ...auth, "Content-Type": "application/json" },
    body: JSON.stringify({ title: PREFIX, content: "Verification body", category: "General" }),
  });
  const announcementId = created.data?.announcement?.id;
  note("create announcement", { status: created.status, pass: created.status === 200 && !!announcementId });

  const publicAfterCreate = await request("/api/public/announcements");
  const seenCreate = publicAfterCreate.data?.announcements?.some((item) => item.id === announcementId);
  note("public sees new announcement", { status: publicAfterCreate.status, pass: seenCreate === true });

  const updated = await request(`/api/admin/announcements?id=${announcementId}`, {
    method: "PUT",
    headers: { ...auth, "Content-Type": "application/json" },
    body: JSON.stringify({ title: `${PREFIX} UPDATED`, content: "Verification body updated" }),
  });
  const publicAfterUpdate = await request("/api/public/announcements", {
    headers: { "If-None-Match": publicAfterCreate.headers.get("etag") || "" },
  });
  const seenUpdate = publicAfterUpdate.data?.announcements?.find((item) => item.id === announcementId);
  note("update announcement visible publicly", {
    status: publicAfterUpdate.status,
    pass: publicAfterUpdate.status === 200 && seenUpdate?.title === `${PREFIX} UPDATED`,
    updateStatus: updated.status,
  });

  const deleted = await request(`/api/admin/announcements?id=${announcementId}`, {
    method: "DELETE",
    headers: auth,
  });
  const publicAfterDelete = await request("/api/public/announcements");
  const stillThere = publicAfterDelete.data?.announcements?.some((item) => item.id === announcementId);
  note("delete announcement removed publicly", {
    status: deleted.status,
    pass: deleted.status === 200 && stillThere === false,
  });

  const galleries = await request("/api/public/galleries");
  const galleryCount = galleries.data?.count ?? galleries.data?.galleries?.length;
  note("public galleries read", { status: galleries.status, count: galleryCount, ms: galleries.ms });

  if (galleryCount < 30) {
    const form = new FormData();
    form.append("title", PREFIX);
    form.append("description", "Verification image");
    form.append("image", new Blob([miniJpeg], { type: "image/jpeg" }), "verify.jpg");
    const uploaded = await request("/api/admin/galleries", { method: "POST", headers: auth, body: form });
    const galleryId = uploaded.data?.gallery?.id;
    const imagePath = uploaded.data?.gallery?.image_path;
    const publicGallery = await request("/api/public/galleries");
    const item = publicGallery.data?.galleries?.find((row) => row.id === galleryId);
    let imageStatus = null;
    let imageMs = null;
    let imageBytes = null;
    if (item?.image_path) {
      const image = await request(item.image_path);
      imageStatus = image.status;
      imageMs = image.ms;
      imageBytes = image.bytes;
    }
    const removed = await request(`/api/admin/galleries?id=${galleryId}`, { method: "DELETE", headers: auth });
    const after = await request("/api/public/galleries");
    const gone = !after.data?.galleries?.some((row) => row.id === galleryId);
    note("gallery upload, fetch, delete", {
      uploadStatus: uploaded.status,
      publicVisible: !!item,
      imageStatus,
      imageMs,
      imageBytes,
      deleteStatus: removed.status,
      pass: uploaded.status === 200 && !!item && imageStatus === 200 && removed.status === 200 && gone,
      imagePathPresent: Boolean(imagePath),
    });
  } else {
    note("gallery upload", { pass: false, skipped: true, reason: "Gallery is at capacity; no test image was uploaded." });
  }

  const calendars = await request("/api/public/calendars");
  const calendar = calendars.data?.calendars?.[0];
  let pdf = null;
  if (calendar?.file_path || calendar?.file_url) {
    pdf = await request(calendar.file_path || calendar.file_url);
  }
  note("existing calendar download only", {
    status: calendars.status,
    count: calendars.data?.count,
    fileStatus: pdf?.status ?? null,
    fileBytes: pdf?.bytes ?? null,
    fileMs: pdf?.ms ?? null,
    mutated: false,
    pass: calendars.status === 200 && pdf?.status === 200 && (pdf?.bytes || 0) > 1000,
  });

  const secondUpload = new FormData();
  secondUpload.append("title", `${PREFIX} calendar`);
  secondUpload.append("file", new Blob([miniJpeg], { type: "image/jpeg" }), "verify.jpg");
  const blocked = await request("/api/admin/calendars", { method: "POST", headers: auth, body: secondUpload });
  note("second calendar rejected", {
    status: blocked.status,
    pass: calendars.data?.count > 0 ? blocked.status === 409 : blocked.status === 200,
    cleaned: calendars.data?.count > 0,
  });
  if (calendars.data?.count === 0 && blocked.data?.calendar?.id) {
    await request(`/api/admin/calendars?id=${blocked.data.calendar.id}`, { method: "DELETE", headers: auth });
  }

  const kural = await request("/api/public/thirukkural/daily");
  note("daily thirukkural", { status: kural.status, pass: kural.status === 200 && !!kural.data?.kural, ms: kural.ms });

  const headers = await request("/api/public/announcements");
  note("security headers", {
    csp: headers.headers.get("content-security-policy"),
    nosniff: headers.headers.get("x-content-type-options"),
    frame: headers.headers.get("x-frame-options"),
    pass: headers.headers.get("x-content-type-options") === "nosniff" && !headers.headers.get("content-security-policy"),
  });

  const [[counts]] = await pool.query(
    "SELECT (SELECT COUNT(*) FROM announcements WHERE title LIKE ?) AS announcements, (SELECT COUNT(*) FROM galleries WHERE title LIKE ?) AS galleries",
    [`${PREFIX}%`, `${PREFIX}%`]
  );
  note("test rows remaining", { announcements: Number(counts.announcements), galleries: Number(counts.galleries), pass: Number(counts.announcements) === 0 && Number(counts.galleries) === 0 });

  await pool.end();
}

main().catch(async (error) => {
  console.error(error.message);
  try { await pool.end(); } catch (_) {}
  process.exit(1);
});
