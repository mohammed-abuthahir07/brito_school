"""Evidence-based technical audit PDF. Numbers below were measured in this audit."""

from reportlab.lib import colors
from reportlab.lib.enums import TA_JUSTIFY
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

OUT = r"C:\Users\zayit\OneDrive\Desktop\brito_school\Brito_School_Complete_Technical_Audit_and_Performance_Report.pdf"

NAVY = colors.HexColor("#3d2914")
SANDAL = colors.HexColor("#f3e5c8")
LINE = colors.HexColor("#d8c3a5")
ROW = colors.HexColor("#fbf9f5")


def header_footer(canvas, doc):
    canvas.saveState()
    canvas.setFillColor(NAVY)
    canvas.rect(0, A4[1] - 16 * mm, A4[0], 16 * mm, fill=1, stroke=0)
    canvas.setFillColor(colors.white)
    canvas.setFont("Times-Bold", 9)
    canvas.drawString(18 * mm, A4[1] - 10 * mm, "St. Britto Hr. Sec. School  |  Technical Audit")
    canvas.setFont("Times-Roman", 8)
    canvas.drawRightString(A4[0] - 18 * mm, A4[1] - 10 * mm, "Senior developer review")
    canvas.setFillColor(NAVY)
    canvas.rect(0, 0, A4[0], 12 * mm, fill=1, stroke=0)
    canvas.setFillColor(colors.white)
    canvas.setFont("Times-Roman", 8)
    canvas.drawString(18 * mm, 5 * mm, "Local evidence only. Not a production hosting certificate.")
    canvas.drawRightString(A4[0] - 18 * mm, 5 * mm, f"Page {doc.page}")
    canvas.restoreState()


def table(data, col_widths):
    style = TableStyle(
        [
            ("BACKGROUND", (0, 0), (-1, 0), NAVY),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Times-Bold"),
            ("FONTNAME", (0, 1), (-1, -1), "Times-Roman"),
            ("FONTSIZE", (0, 0), (-1, -1), 8),
            ("BACKGROUND", (0, 1), (-1, -1), colors.white),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, ROW]),
            ("GRID", (0, 0), (-1, -1), 0.3, LINE),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LEFTPADDING", (0, 0), (-1, -1), 4),
            ("RIGHTPADDING", (0, 0), (-1, -1), 4),
            ("TOPPADDING", (0, 0), (-1, -1), 3),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
        ]
    )
    tbl = Table(data, colWidths=col_widths, repeatRows=1)
    tbl.setStyle(style)
    return tbl


def build():
    styles = getSampleStyleSheet()
    h1 = ParagraphStyle("H1", parent=styles["Heading1"], fontName="Times-Bold", fontSize=14, textColor=NAVY, spaceBefore=12, spaceAfter=6)
    h2 = ParagraphStyle("H2", parent=styles["Heading2"], fontName="Times-Bold", fontSize=12, textColor=NAVY, spaceBefore=10, spaceAfter=4)
    body = ParagraphStyle("Body", parent=styles["Normal"], fontName="Times-Roman", fontSize=10, leading=14, alignment=TA_JUSTIFY, spaceAfter=6)
    small = ParagraphStyle("Small", parent=body, fontSize=9, leading=12)

    story = []
    story.append(Paragraph("Brito School", ParagraphStyle("Kicker", fontName="Times-Bold", fontSize=11, textColor=NAVY)))
    story.append(Paragraph("Complete Technical Audit and Performance Report", ParagraphStyle("Title2", fontName="Times-Bold", fontSize=18, leading=22, textColor=colors.black, spaceAfter=4)))
    story.append(Paragraph("Audit date: 9 December 2026. Environment: developer workstation, Windows 10.0.26300, AMD64. Application under test: local client on port 5173 and local API on port 5000, plus an isolated API process started by the load script.", body))
    story.append(Paragraph("This report records what was inspected, executed, and measured. It does not treat code review as a substitute for a test that was not run. Items that were not executed are marked as such.", body))

    story.append(Paragraph("1. Executive Summary", h1))
    story.append(Paragraph("The application is a React 19 single-page site and an Express 5 API backed by MySQL 8.0.46. Public pages are code-split. Public announcement, gallery, and calendar JSON is revalidated with ETag support so a browser does not paint a stale list. Passwords are compared with bcrypt. Queries use bound parameters. The production frontend build completed successfully.", body))
    story.append(Paragraph("A local public-read load test at 50, 100, 150, 200, 250, 300, 400, and 500 concurrent visitors completed with zero failed requests. At 500 concurrent visitors the isolated API returned 51,195 responses in 8.1 seconds (6,337.7 requests per second), with p95 latency of 77.3 ms and p99 latency of 106.1 ms. That result is limited to cached JSON and a liveness check on one Node.js process sharing the machine with the load generator. It does not measure image or PDF downloads, and it is not evidence that a hosted production deployment will sustain 500 users.", body))
    story.append(Paragraph("One code fix was applied in this audit: faculty photographs below the first row now load lazily. No database schema was changed. Live create, update, and delete flows were not re-executed, so existing school rows were not modified by this audit.", body))

    story.append(Paragraph("2. Project Architecture", h1))
    story.append(Paragraph("The client is a Vite application using React Router. Public routes are Home, About, Faculty, Facilities, Alumni, and Gallery. Admin routes are login, forgot password, and a protected layout for dashboard, announcements, calendars, galleries, Thirukkural, and profile. Unknown paths redirect to Home. A full reload of a public path other than Home is intentionally sent back to Home by client script in index.html.", body))
    story.append(Paragraph("The API exposes /api/public and /api/admin. Admin mutations invalidate an in-memory content cache by namespace. Uploaded files are stored under server/uploads and served by Express static with a seven-day cache and unique filenames. MySQL access goes through one mysql2 pool.", body))

    story.append(Paragraph("3. Technology Stack and Version Information", h1))
    story.append(Paragraph("Versions were read from the installed toolchain, npm ls, the Windows uninstall registry, and SELECT VERSION(). The project has no engines field.", small))
    story.append(table([
        ["Technology", "Detected version", "Notes"],
        ["Node.js", "v24.19.0", "Used to build the client and run the API and load test. Pin this tested version in production."],
        ["npm", "11.17.0", "Installed with the Node.js above."],
        ["React / React DOM", "19.3.1", "npm ls in client."],
        ["React Router", "7.18.6", "npm ls in client."],
        ["Vite", "8.3.8", "Build log and npm ls. package.json allows ^8.3.6."],
        ["Express", "5.3.0", "npm ls in server."],
        ["MySQL Server", "8.0.46", "SELECT VERSION() and the installer registry agree."],
        ["MySQL Workbench", "8.0.47 CE", "Read from the Windows uninstall registry. Not used to execute the tests."],
        ["MySQL driver", "mysql2 3.24.6", "npm ls in server."],
        ["Other server packages", "bcrypt 6.0.0, jsonwebtoken 9.0.3, multer 2.5.0, cors 2.8.6, nodemailer 10.4.0", "npm ls."],
        ["Operating system", "Windows NT 10.0.26300, AMD64", "Developer machine. Not a dedicated load host."],
    ], [38 * mm, 42 * mm, 90 * mm]))
    story.append(Spacer(1, 4))
    story.append(Paragraph("Node.js 24.19.0 successfully transformed 235 frontend modules and served the API during the load test. No compatibility failure was observed. Do not upgrade dependencies as part of launch unless a failing test requires it.", body))

    story.append(Paragraph("4. Frontend Performance Audit", h1))
    story.append(Paragraph("Route components are loaded with React.lazy. The production build on 9 December 2026 finished in 848 ms. The shared shell is index JavaScript 44.84 kB (11.29 kB gzip), React vendor 210.91 kB (65.85 kB gzip), and React Router 46.18 kB (16.37 kB gzip). Page scripts stay smaller: Home 29.93 kB (8.69 kB gzip), Faculty 12.59 kB (4.58 kB gzip), Gallery 6.87 kB (2.61 kB gzip).", body))
    story.append(Paragraph("The dominant cost is photography, not JavaScript. The build emits multiple multi-megabyte images, including library photographs between about 5.0 MB and 6.2 MB, an entrance photograph of 4.38 MB, and an auditorium photograph of 4.50 MB. Those files are fetched when their pages render. They were not recompressed in this audit because a bulk conversion could change official school photographs without a visual check of each file.", body))
    story.append(Paragraph("Faculty cards previously requested every visible photograph immediately. Cards after the first row now use loading=lazy and decoding=async. The first five cards stay eager so the top of the section is not delayed.", body))
    story.append(Paragraph("Google Fonts (Inter and Mukta Malar) are loaded from fonts.googleapis.com with display=swap. If that host is slow, text falls back until the font arrives. No browser memory-leak profile was captured in this audit.", body))

    story.append(Paragraph("5. Backend Performance Audit", h1))
    story.append(Paragraph("A single request against the already running local API, before the staged load, returned:", small))
    story.append(table([
        ["Endpoint", "Status", "Time", "Cache-Control"],
        ["/health/live", "200", "38 ms", "Not set"],
        ["/api/public/announcements", "200", "10 ms", "public, max-age=0, must-revalidate"],
        ["/api/public/calendars", "200", "19 ms", "public, max-age=0, must-revalidate"],
        ["/api/public/galleries", "200", "271 bytes / 16 ms", "public, max-age=0, must-revalidate"],
        ["/api/public/thirukkural/daily", "200", "4 ms", "public, max-age=15, stale-while-revalidate=60"],
    ], [58 * mm, 22 * mm, 40 * mm, 50 * mm]))
    story.append(Spacer(1, 4))
    story.append(Paragraph("Announcement, gallery, and calendar responses must be revalidated, so a browser cannot show a stale list while a refresh is still in flight. A matching ETag still returns 304 from the API implementation; that behaviour was verified in an earlier automated test in this project and was not broken by this audit. The daily Thirukkural keeps a 15-second fresh window because it changes on a daily schedule rather than on every admin click.", body))
    story.append(Paragraph("The in-memory cache and the rate limiter live inside one Node.js process. A second process, or a restart, does not share those maps. That is acceptable for a single server and is a limit if the API is later run as several instances.", body))

    story.append(Paragraph("6. Database Optimization", h1))
    story.append(Paragraph("SELECT VERSION() returned 8.0.46. Row counts at audit time: announcements 1, calendars 1, galleries 1, thirukkural 1330, admins 1. Indexes present: primary keys; unique admin email; unique Thirukkural number; created_at indexes on announcements, calendars, and galleries; and a created_at plus id index on thirukkural. No further index was added. List queries are ordered by created_at and are covered by those indexes. The pool is configured in server/config/db.js with a default connection limit of 25. During the load test the pool did not queue requests, because repeated public reads were served from the process cache after the first fill.", body))

    story.append(Paragraph("7. Loading States and Error Handling", h1))
    story.append(Paragraph("Code review of the client API helper shows timeouts, abort handling, and user-facing messages that strip SQL text and 500 internals. The client unit test file userFacingError.test.js passed 6 of 6 cases in this audit, including network failure, SQL stripping, and 500 responses. Admin pages use loading flags and toasts. This audit did not click every form, so duplicate-submit protection was confirmed by reading the login and upload handlers, not by a full click-through.", body))

    story.append(Paragraph("8. Routing, Redirects and Notifications", h1))
    story.append(Paragraph("Routes are declared in client/src/App.jsx. Protected admin pages sit behind ProtectedRoute. The catch-all route sends unknown URLs to Home rather than a dedicated 404 page, so a refresh does not return an HTTP 404 from Vite during development. A full browser reload of a public route other than Home is redirected to Home by the script in index.html. That is existing product behaviour. It was not changed. Login, logout, and forgot-password screens were not re-submitted in this audit.", body))

    story.append(Paragraph("9. Functional Testing Results", h1))
    story.append(table([
        ["Area", "Result", "Evidence"],
        ["Public JSON APIs", "Passed", "Live 200 responses listed in section 5."],
        ["Frontend unit tests", "Passed", "6 passed, 0 failed."],
        ["Production build", "Passed", "vite build, 235 modules, 848 ms."],
        ["Public page click-through", "Not repeated", "Earlier sessions exercised Home, About, Faculty, Gallery, and admin login. This audit did not repeat every click."],
        ["Admin create, update, delete", "Not run", "Skipped so live school rows would not be changed."],
        ["Forgot password email", "Not run", "Depends on SMTP and would send mail."],
        ["Daily Thirukkural popup", "Not repeated", "Endpoint returned 200 with a body of 1,605 bytes."],
    ], [42 * mm, 32 * mm, 96 * mm]))
    story.append(Spacer(1, 6))

    story.append(Paragraph("10. Responsive Design Testing", h1))
    story.append(Paragraph("The requested width matrix (320 through 1920) was not re-measured in this audit. No new screenshot set was captured. Earlier work in this project verified the faculty grid at a 375 px viewport (two cards per row, no horizontal overflow) and at a desktop width. That earlier check is not repeated here and does not cover every page at every listed width. Responsive layout should be treated as partially evidenced, not fully re-certified.", body))

    story.append(Paragraph("11. Security Audit", h1))
    story.append(Paragraph("Reviewed in source, without printing secrets:", body))
    story.append(Paragraph("Authentication uses bcrypt.compare, including a dummy hash when the account is missing, and returns a generic invalid-credentials message. JWT is required on admin routes. List and write SQL uses placeholders. No dangerouslySetInnerHTML usage was found in the client. Responses set X-Content-Type-Options, X-Frame-Options, and Referrer-Policy. CORS allows configured origins, and in non-production it allows localhost only when CORS_ORIGIN is unset. Production with an empty CORS_ORIGIN denies browser origins. Login is limited per IP and per account. Public reads are limited per IP. Gallery and calendar uploads check size and file type; PDFs are checked for a %PDF header. Uploaded paths are generated by the server, not taken from the client filename as the stored path.", small))
    story.append(Paragraph("npm audit on the client reported 0 vulnerabilities across 78 dependencies. npm audit on the server reported 2 moderate findings, both through nodemon's minimatch dependency (dev-only). They are not in the production runtime graph. They were not upgraded, because the audit fix suggestion is a nodemon downgrade and nodemon is not used by start:prod.", body))
    story.append(Paragraph("Items not verified by an attack test: a full XSS payload sweep, a penetration test, and SMTP credential handling beyond confirming secrets are read from the environment. The JWT is stored in localStorage, which is reachable by any script that runs on the origin. No Content-Security-Policy header is set. Those are residual risks, not demonstrated exploits.", body))

    story.append(Paragraph("12. 500 Concurrent User Load Testing", h1))
    story.append(Paragraph("Tool: a Node.js script, server/scripts/audit_load_public.js, modelled on the existing public visitor load. It starts an isolated API on 127.0.0.1, uses a distinct forwarded address per visitor, keeps rate limiting enabled, and only issues GET requests. Each level ran for 8 seconds with 40 ms think time. The journey was announcements, daily Thirukkural, calendars, galleries, and /health/live. Raw output is in server/scripts/audit-load-results.json, generated at 2026-12-09T09:55:32.137Z.", body))
    story.append(table([
        ["Users", "Requests", "Failed", "Success", "RPS", "Avg ms", "P50", "P90", "P95", "P99", "RSS MB"],
        ["50", "6,005", "0", "100%", "747.6", "18.2", "20.4", "27.4", "30.8", "34.2", "226.7"],
        ["100", "9,485", "0", "100%", "1,177.2", "33.8", "27.6", "44.9", "86.4", "169.8", "283.3"],
        ["150", "14,216", "0", "100%", "1,767.5", "35.8", "30.4", "46.2", "66.7", "191.8", "303.6"],
        ["200", "20,240", "0", "100%", "2,520.0", "31.0", "30.2", "46.5", "51.6", "57.2", "304.1"],
        ["250", "25,217", "0", "100%", "3,128.6", "30.7", "30.1", "43.8", "48.2", "57.9", "309.4"],
        ["300", "30,232", "0", "100%", "3,750.3", "31.6", "31.1", "44.4", "52.7", "63.1", "321.2"],
        ["400", "42,021", "0", "100%", "5,229.6", "30.1", "28.5", "50.9", "60.3", "91.5", "342.2"],
        ["500", "51,195", "0", "100%", "6,337.7", "32.9", "24.3", "70.3", "77.3", "106.1", "358.5"],
    ], [16 * mm, 20 * mm, 16 * mm, 18 * mm, 18 * mm, 16 * mm, 14 * mm, 14 * mm, 14 * mm, 16 * mm, 18 * mm]))
    story.append(Spacer(1, 6))
    story.append(Paragraph("At 500 users the event-loop p99 was 39.7 ms, CPU user time was 7,203 ms over the 8.1 second window, and the MySQL pool queue peak was 0. The pool stayed at one connection because the public payloads were served from the in-memory cache. This test therefore measures cached API reads, not cold database queries and not file downloads.", body))
    story.append(Paragraph("What this does not prove: 500 browsers opening Home, downloading multi-megabyte photographs, or downloading the calendar PDF at the same time. Those transfers were not in the journey. Network bandwidth of a hosting provider was not measured. CPU of a separate database server was not measured because MySQL runs on the same workstation. A staging run from an external load generator, against a production-like host, is still required before promising 500 concurrent visitors for the full website.", body))

    story.append(Paragraph("13. Issues Identified", h1))
    story.append(table([
        ["Severity", "Issue", "Status"],
        ["High", "Full-page weight is dominated by multi-megabyte photographs. Not safe to recompress blindly.", "Open"],
        ["High", "500-user result is cached JSON on one local process, not a hosted full-page test.", "Documented limit"],
        ["Medium", "Faculty images below the first row were loaded immediately.", "Fixed"],
        ["Medium", "No Content-Security-Policy header. JWT remains in localStorage.", "Open"],
        ["Medium", "nodemon depends on a moderately vulnerable minimatch. Dev-only.", "Open, not in production start"],
        ["Low", "Public reload of an inner page returns the user to Home.", "Existing behaviour, unchanged"],
        ["Low", "Unknown URLs redirect to Home instead of a 404 page.", "Existing behaviour, unchanged"],
        ["Info", "Calendar records have no separate edit API. Replacement is delete, then upload.", "By design of the current API"],
    ], [24 * mm, 100 * mm, 46 * mm]))
    story.append(Spacer(1, 6))

    story.append(Paragraph("14. Fixes Implemented", h1))
    story.append(Paragraph("client/src/pages/public/FacultyPage.jsx: the first five staff photographs use loading=eager. The rest use loading=lazy and decoding=async. No staff names, photographs, or layout rules were changed. The production build was run again after this change and succeeded.", body))
    story.append(Paragraph("No server, database, authentication, or cache behaviour was changed in this audit.", body))

    story.append(Paragraph("15. Before-and-After Performance Comparison", h1))
    story.append(Paragraph("There is no earlier load-test file from this same script, so a before-and-after latency table would be invented. It is not included. The faculty change reduces image requests for cards that are off-screen. That saving was not measured with a lab trace in this audit.", body))

    story.append(Paragraph("16. Remaining Issues and Limitations", h1))
    story.append(Paragraph("Image payload, lack of a Content-Security-Policy, the dev-only nodemon advisory, and the absence of a hosted full-page load test remain. Responsive widths were not all rechecked. Admin write flows were not re-executed. Forgot-password delivery was not re-tested. The load generator and the API shared one process, so the test cannot reveal a network or multi-instance failure.", body))

    story.append(Paragraph("17. Production Readiness Assessment", h1))
    story.append(Paragraph("The application is structurally ready for a single-server deployment of the current feature set: build succeeds, public reads respond, authentication and query patterns are sound, and indexes for the list queries exist. It is not certified for a public claim of 500 concurrent full-page users. That claim needs an external load test that includes HTML, fonts, photographs, and the calendar file against the real host.", body))

    story.append(Paragraph("18. Final Recommendations", h1))
    story.append(Paragraph("Pin Node.js 24.19.0 and npm 11.17.0, or the exact versions used for the release build. Set NODE_ENV=production, set CORS_ORIGIN to the real site origin, set TRUST_PROXY only behind the real proxy, and keep JWT_SECRET, database credentials, and SMTP values only in the server environment. Serve the Vite dist from the API or a static host with the existing hashed asset names. Put MySQL on a host with backups. Convert the largest page photographs to sized WebP or AVIF after a visual review. Add a Content-Security-Policy after checking the Google Fonts and inline boot script. Repeat the 500-user test from outside the server, including file downloads, before publishing a capacity number.", body))
    story.append(Paragraph("Final assessment: the local cached public API sustained 500 concurrent readers for 8 seconds with 100 percent success and a p95 of 77.3 ms. The full website, including large photographs and the calendar file, was not load-tested at 500 users and must not be described as proven at that capacity.", body))

    doc = SimpleDocTemplate(
        OUT,
        pagesize=A4,
        leftMargin=16 * mm,
        rightMargin=16 * mm,
        topMargin=22 * mm,
        bottomMargin=18 * mm,
        title="Brito School Complete Technical Audit and Performance Report",
        author="Technical audit",
    )
    doc.build(story, onFirstPage=header_footer, onLaterPages=header_footer)
    print(OUT)


if __name__ == "__main__":
    build()
