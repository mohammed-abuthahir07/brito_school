const path = require("node:path");
const dotenv = require("dotenv");
const nodemailer = require("nodemailer");
const { getAllAnnouncements } = require("../../admin/model/announcementModel");
const { getAllCalendars } = require("../../admin/model/calendarModel");
const { getAllGalleries } = require("../../admin/model/galleryModel");
const { getDailyKural, kolkataDateString } = require("../../admin/model/thirukkuralModel");
const { readStartDateConfig } = require("../../admin/utils/dailyKuralSchedule");

const readTestClock = (req) => {
  if (process.env.NODE_ENV !== "test") {
    return undefined;
  }
  return (
    req.headers["x-test-kolkata-datetime"] ||
    req.headers["x-test-kolkata-date"] ||
    undefined
  );
};

const dailyKuralPayload = (result) => {
  const kural = result?.kural || null;
  const schedule = result?.schedule || null;
  return {
    success: true,
    kural,
    count: kural ? 1 : 0,
    kurals: kural ? [kural] : [],
    sequence: schedule,
  };
};
const { parseListPagination } = require("../../admin/utils/validate");
const { contentCache } = require("../../admin/utils/cache");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SCHOOL_DISPLAY_NAME = "St. Britto Higher Secondary School";
const SCHOOL_GMAIL = "stbrittohrsecschool@gmail.com";

const MISSING_RECEIVER_MESSAGE =
  "The alumni office email is not set up yet, so your form was not submitted. Please try again later or contact the school office.";
const SEND_FAILED_MESSAGE =
  "We could not send your registration just now. Your form was not submitted. Please try again in a few minutes.";

const resolveAlumniReceiver = () => {
  const raw = process.env.ALUMNI_RECEIVER_EMAIL;
  if (raw === undefined || raw === null || String(raw).trim() === "") {
    return { ok: false, email: null, reason: "ALUMNI_RECEIVER_EMAIL is missing." };
  }
  const email = String(raw).trim();
  if (!EMAIL_PATTERN.test(email)) {
    return { ok: false, email: null, reason: "ALUMNI_RECEIVER_EMAIL is not a valid email address." };
  }
  return { ok: true, email, reason: null };
};

const getAlumniMailConfig = () => {
  const smtpUser = process.env.EMAIL_USER;
  const smtpPass = process.env.EMAIL_PASS;
  const fromName = process.env.EMAIL_FROM_NAME || SCHOOL_DISPLAY_NAME;
  const fromAddress = process.env.EMAIL_FROM_ADDRESS || SCHOOL_GMAIL;
  const receiver = resolveAlumniReceiver();
  return {
    smtpUser,
    smtpPass,
    fromName,
    fromAddress,
    receiverEmail: receiver.email,
    receiverOk: receiver.ok,
    receiverReason: receiver.reason,
  };
};

const formatFromHeader = (name, address) => `"${name}" <${address}>`;

const sendSchoolMail = async (transporter, mail, config) => {
  const preferredFrom = formatFromHeader(config.fromName, config.fromAddress);
  try {
    await transporter.sendMail({ ...mail, from: preferredFrom });
  } catch (error) {
    const authFrom = formatFromHeader(config.fromName, config.smtpUser);
    if (
      config.fromAddress &&
      config.smtpUser &&
      config.fromAddress.toLowerCase() !== config.smtpUser.toLowerCase()
    ) {
      await transporter.sendMail({ ...mail, from: authFrom });
      return;
    }
    throw error;
  }
};

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const PUBLIC_CACHE_CONTROL = "public, max-age=15, stale-while-revalidate=60";
// Announcements, galleries, and calendars must not be painted from a stale
// browser response. max-age=0 still stores the body so a matching ETag can
// return 304, but the browser revalidates before showing it.
const REVALIDATED_PUBLIC_CACHE_CONTROL = "public, max-age=0, must-revalidate";

const sendCachedJson = (req, res, entry, cacheControl = PUBLIC_CACHE_CONTROL) => {
  res.setHeader("ETag", entry.etag);
  res.setHeader("Cache-Control", cacheControl);
  res.setHeader("Last-Modified", new Date(entry.cachedAt).toUTCString());
  res.setHeader("Vary", "Accept-Encoding");
  if (req.headers["if-none-match"] === entry.etag) {
    return res.status(304).end();
  }
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  return res.status(200).send(entry.jsonStr);
};

const sendCachedPublicResponse = async (
  req,
  res,
  cacheKey,
  namespace,
  fetchFn,
  cacheControl = PUBLIC_CACHE_CONTROL
) => {
  try {
    const entry = await contentCache.load(cacheKey, namespace, fetchFn);
    return sendCachedJson(req, res, entry, cacheControl);
  } catch (error) {
    console.error(`Public API Error [${cacheKey}]:`, error);
    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// =====================================
// Public Announcements
// =====================================
const getPublicAnnouncements = async (req, res) => {
  const pagination = parseListPagination(req.query);
  const cacheKey = `announcements:${req.query.limit || "all"}:${req.query.page || 1}`;

  return sendCachedPublicResponse(req, res, cacheKey, "announcements", async () => {
    const announcements = await getAllAnnouncements(pagination);
    return {
      success: true,
      count: announcements.length,
      announcements,
    };
  }, REVALIDATED_PUBLIC_CACHE_CONTROL);
};

// =====================================
// Public Calendars
// =====================================
const getPublicCalendars = async (req, res) => {
  const pagination = parseListPagination(req.query);
  const cacheKey = `calendars:${req.query.limit || "all"}:${req.query.page || 1}`;

  return sendCachedPublicResponse(req, res, cacheKey, "calendars", async () => {
    const calendars = await getAllCalendars(pagination);
    return {
      success: true,
      count: calendars.length,
      calendars,
    };
  }, REVALIDATED_PUBLIC_CACHE_CONTROL);
};

// =====================================
// Public Galleries
// =====================================
const getPublicGalleries = async (req, res) => {
  const pagination = parseListPagination(req.query) || { limit: 30, offset: 0 };
  pagination.limit = Math.min(pagination.limit, 30);
  const cacheKey = `galleries:${pagination.limit}:${req.query.page || 1}`;

  return sendCachedPublicResponse(req, res, cacheKey, "galleries", async () => {
    const galleries = await getAllGalleries(pagination);
    return {
      success: true,
      count: galleries.length,
      max_capacity: 30,
      galleries,
    };
  }, REVALIDATED_PUBLIC_CACHE_CONTROL);
};

// =====================================
// Public Thirukkural List
// =====================================
const dailyCacheKey = (scope, clock) => {
  const today = kolkataDateString(clock);
  const config = readStartDateConfig();
  const startKey = config.ok ? config.date : "unconfigured";
  return `thirukkural:${scope}:${startKey}:${today}`;
};

const getPublicKurals = async (req, res) => {
  const clock = readTestClock(req);

  return sendCachedPublicResponse(req, res, dailyCacheKey("current", clock), "thirukkural", async () => {
    const result = await getDailyKural(clock);
    return dailyKuralPayload(result);
  });
};

const getPublicDailyKural = async (req, res) => {
  const clock = readTestClock(req);

  return sendCachedPublicResponse(req, res, dailyCacheKey("daily", clock), "thirukkural", async () => {
    const result = await getDailyKural(clock);
    return dailyKuralPayload(result);
  });
};

// =====================================
// Public Alumni Registration Email
// =====================================
const buildAlumniEmailHtml = (data) => {
  const rows = [
    ["Submission Date & Day", `${data.submissionDate}${data.submissionDay ? ` (${data.submissionDay})` : ""}`],
    ["Full Name", data.fullName],
    ["Date of Birth", data.dob],
    ["Year of Students (Batch)", data.batchYear],
    ["Email ID", data.email],
    ["WhatsApp Number", data.whatsappNumber],
    ["Mobile Number", data.mobileNumber],
    ["Residential Address", data.residentialAddress],
    ["Profession", data.profession || "—"],
    ["Place of Profession", data.professionPlace || "—"],
    ["Transaction ID", data.transactionId || "—"],
    ["Amount Contributed (₹)", data.contributionAmount || "—"],
    ["Alumni Friends Introduced", data.alumniFriends || "—"],
  ];

  const rowsHtml = rows
    .map(
      ([label, value], index) => `
        <tr style="background-color:${index % 2 === 0 ? "#ffffff" : "#fbf8f3"};">
          <td style="padding:11px 16px;border-bottom:1px solid #eadfd0;font-weight:700;color:#4a2511;width:36%;font-size:13px;vertical-align:top;">
            ${escapeHtml(label)}
          </td>
          <td style="padding:11px 16px;border-bottom:1px solid #eadfd0;color:#222222;font-size:13.5px;line-height:1.5;vertical-align:top;white-space:pre-line;">
            ${escapeHtml(value)}
          </td>
        </tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>St. Britto Alumni Registration</title>
</head>
<body style="margin:0;padding:0;background-color:#f4efe6;font-family:'Segoe UI',Arial,sans-serif;color:#1f1f1f;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4efe6;padding:28px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="max-width:640px;width:100%;background-color:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2d5c3;box-shadow:0 6px 20px rgba(74,37,17,0.08);">
          <tr>
            <td style="background:linear-gradient(135deg,#4a2511,#6b361a);padding:26px 28px;text-align:center;border-bottom:4px solid #d4b07a;">
              <div style="font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:#f3dfc1;margin-bottom:6px;">
                St. Britto Higher Secondary School • Madurai – 625 016
              </div>
              <h1 style="margin:0;font-size:22px;font-weight:800;color:#ffffff;letter-spacing:-0.2px;">
                Britto Alumni Association (SBAAN)
              </h1>
              <p style="margin:6px 0 0;font-size:13px;color:#f7ead7;">
                New Alumni Directory Registration &amp; Contribution Submission
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:22px 26px 8px;">
              <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#333333;">
                Dear Alumni Association Secretary / School Administration,
              </p>
              <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#333333;">
                A new alumni registration has been submitted through the official <strong>St. Britto Higher Secondary School</strong> website. Please find the complete profile details below:
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:0 26px 22px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e2d5c3;border-radius:10px;overflow:hidden;border-collapse:collapse;">
                ${rowsHtml}
              </table>
            </td>
          </tr>

          <tr>
            <td style="background-color:#fbf8f3;padding:16px 26px;border-top:1px solid #eadfd0;text-align:center;">
              <p style="margin:0;font-size:12px;color:#6b4c35;font-weight:600;">
                “Let Justice and Love Prevail” — நீதியும் அன்பும் மேலோங்கட்டும்
              </p>
              <p style="margin:6px 0 0;font-size:11.5px;color:#8a7360;">
                Sent to the configured alumni office mailbox • Reply to contact ${escapeHtml(data.fullName)} (${escapeHtml(data.email)})
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};

const buildAlumniConfirmationHtml = (data) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Alumni Registration Received</title>
</head>
<body style="margin:0;padding:0;background-color:#f4efe6;font-family:'Segoe UI',Arial,sans-serif;color:#1f1f1f;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4efe6;padding:28px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="max-width:640px;width:100%;background-color:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2d5c3;">
          <tr>
            <td style="background:linear-gradient(135deg,#4a2511,#6b361a);padding:26px 28px;text-align:center;border-bottom:4px solid #d4b07a;">
              <div style="font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:#f3dfc1;margin-bottom:6px;">
                St. Britto Higher Secondary School • Madurai – 625 016
              </div>
              <h1 style="margin:0;font-size:22px;font-weight:800;color:#ffffff;">Alumni Registration Received</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 26px;">
              <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#333333;">
                Dear ${escapeHtml(data.fullName)},
              </p>
              <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#333333;">
                Thank you for registering with the <strong>Britto Alumni Association (SBAAN)</strong>. Your submission dated
                <strong>${escapeHtml(data.submissionDate)}${data.submissionDay ? ` (${escapeHtml(data.submissionDay)})` : ""}</strong>
                has been received by the school alumni office.
              </p>
              <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#333333;">
                Batch year: <strong>${escapeHtml(data.batchYear)}</strong><br />
                Registered email: <strong>${escapeHtml(data.email)}</strong>
              </p>
              <p style="margin:0;font-size:14px;line-height:1.6;color:#333333;">
                The Alumni Association Secretary will review your details. For any correction, reply to this email.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#fbf8f3;padding:16px 26px;border-top:1px solid #eadfd0;text-align:center;">
              <p style="margin:0;font-size:12px;color:#6b4c35;font-weight:600;">
                “Let Justice and Love Prevail” — நீதியும் அன்பும் மேலோங்கட்டும்
              </p>
              <p style="margin:6px 0 0;font-size:11.5px;color:#8a7360;">
                ${escapeHtml(SCHOOL_DISPLAY_NAME)}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

const registerAlumni = async (req, res) => {
  try {
    dotenv.config({
      path: path.resolve(__dirname, "../../.env"),
      override: true,
      quiet: true,
    });

    const {
      fullName,
      dob,
      batchYear,
      residentialAddress,
      whatsappNumber,
      mobileNumber,
      email,
      profession,
      professionPlace,
      transactionId,
      contributionAmount,
      alumniFriends,
      submissionDate,
      submissionDay,
    } = req.body || {};

    if (
      !String(fullName || "").trim() ||
      !String(dob || "").trim() ||
      !String(batchYear || "").trim() ||
      !String(residentialAddress || "").trim() ||
      !String(whatsappNumber || "").trim() ||
      !String(mobileNumber || "").trim() ||
      !String(email || "").trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required alumni registration fields.",
      });
    }

    if (!EMAIL_PATTERN.test(String(email).trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    const mailConfig = getAlumniMailConfig();
    if (!mailConfig.receiverOk) {
      console.error(`Alumni registration email configuration error: ${mailConfig.receiverReason}`);
      return res.status(422).json({
        success: false,
        message: MISSING_RECEIVER_MESSAGE,
      });
    }
    if (!mailConfig.smtpUser || !mailConfig.smtpPass) {
      console.error("Alumni registration email configuration error: EMAIL_USER or EMAIL_PASS is missing.");
      return res.status(422).json({
        success: false,
        message: MISSING_RECEIVER_MESSAGE,
      });
    }

    const cleanData = {
      fullName: String(fullName).trim(),
      dob: String(dob).trim(),
      batchYear: String(batchYear).trim(),
      residentialAddress: String(residentialAddress).trim(),
      whatsappNumber: String(whatsappNumber).trim(),
      mobileNumber: String(mobileNumber).trim(),
      email: String(email).trim(),
      profession: String(profession || "").trim(),
      professionPlace: String(professionPlace || "").trim(),
      transactionId: String(transactionId || "").trim(),
      contributionAmount: String(contributionAmount || "").trim(),
      alumniFriends: String(alumniFriends || "").trim(),
      submissionDate: String(submissionDate || kolkataDateString()).trim(),
      submissionDay: String(submissionDay || "").trim(),
    };

    const textBody = [
      "ST. BRITTO HIGHER SECONDARY SCHOOL — ALUMNI ASSOCIATION (SBAAN)",
      "Official Alumni Registration for the School Office",
      "------------------------------------------------------------",
      `Date & Day: ${cleanData.submissionDate}${cleanData.submissionDay ? ` (${cleanData.submissionDay})` : ""}`,
      `Name: ${cleanData.fullName}`,
      `DOB: ${cleanData.dob}`,
      `Year of Students: ${cleanData.batchYear}`,
      `Email ID: ${cleanData.email}`,
      `WhatsApp Number: ${cleanData.whatsappNumber}`,
      `Mobile Number: ${cleanData.mobileNumber}`,
      `Residential Address: ${cleanData.residentialAddress}`,
      `Profession: ${cleanData.profession || "—"}`,
      `Place of Profession: ${cleanData.professionPlace || "—"}`,
      `Transaction ID: ${cleanData.transactionId || "—"}`,
      `Amount Contributed (₹): ${cleanData.contributionAmount || "—"}`,
      `Alumni Friends Introduced: ${cleanData.alumniFriends || "—"}`,
    ].join("\n");

    if (process.env.NODE_ENV !== "test") {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: mailConfig.smtpUser,
          pass: mailConfig.smtpPass,
        },
      });

      await sendSchoolMail(
        transporter,
        {
          to: mailConfig.receiverEmail,
          replyTo: `${cleanData.fullName} <${cleanData.email}>`,
          subject: `Alumni Registration — ${cleanData.fullName} (Batch ${cleanData.batchYear})`,
          text: textBody,
          html: buildAlumniEmailHtml(cleanData),
        },
        mailConfig
      );

      try {
        await sendSchoolMail(
          transporter,
          {
            to: cleanData.email,
            replyTo: formatFromHeader(mailConfig.fromName, mailConfig.fromAddress),
            subject: `Your St. Britto alumni registration has been received`,
            text: [
              `Dear ${cleanData.fullName},`,
              "",
              "Thank you for registering with the Britto Alumni Association (SBAAN).",
              `Your submission dated ${cleanData.submissionDate}${cleanData.submissionDay ? ` (${cleanData.submissionDay})` : ""} has been received by the school alumni office.`,
              `Batch year: ${cleanData.batchYear}`,
              "For corrections, reply to this email.",
              "",
              SCHOOL_DISPLAY_NAME,
            ].join("\n"),
            html: buildAlumniConfirmationHtml(cleanData),
          },
          mailConfig
        );
      } catch (confirmationError) {
        console.error("Alumni confirmation email failed:", confirmationError.message || confirmationError);
      }
    }

    if (process.env.NODE_ENV === "test") {
      res.setHeader("X-Test-Alumni-Receiver", mailConfig.receiverEmail);
    }

    return res.status(200).json({
      success: true,
      message: "Alumni registration submitted and emailed successfully.",
    });
  } catch (error) {
    console.error("Alumni Registration Email Error:", error);
    return res.status(503).json({
      success: false,
      message: SEND_FAILED_MESSAGE,
    });
  }
};

module.exports = {
  getPublicAnnouncements,
  getPublicCalendars,
  getPublicGalleries,
  getPublicKurals,
  getPublicDailyKural,
  registerAlumni,
  resolveAlumniReceiver,
};
