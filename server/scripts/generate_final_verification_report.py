"""Final technical verification report. Measurements come from this session only."""
import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    PageBreak, Image, ListFlowable, ListItem, KeepTogether,
)

OUT = os.path.abspath(os.path.join(
    os.path.dirname(__file__), "..", "..",
    "Brito_School_Final_Technical_Verification_and_Performance_Report.pdf",
))
EVIDENCE = os.path.join(os.path.dirname(__file__), "audit-evidence")

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="H1x", parent=styles["Heading1"], fontName="Times-Bold", fontSize=15, spaceBefore=11, spaceAfter=6, textColor=colors.HexColor("#1a1a1a")))
styles.add(ParagraphStyle(name="H2x", parent=styles["Heading2"], fontName="Times-Bold", fontSize=12, spaceBefore=8, spaceAfter=4))
styles.add(ParagraphStyle(name="Bodyx", parent=styles["Normal"], fontName="Times-Roman", fontSize=10, leading=13.5, spaceAfter=5))
styles.add(ParagraphStyle(name="Smallx", parent=styles["Normal"], fontName="Times-Roman", fontSize=8.5, leading=11, textColor=colors.HexColor("#333")))
styles.add(ParagraphStyle(name="Coverx", parent=styles["Title"], fontName="Times-Bold", fontSize=18, leading=22, alignment=1))


def P(text):
    return Paragraph(text, styles["Bodyx"])


def S(text):
    return Paragraph(text, styles["Smallx"])


def bullets(items):
    return ListFlowable(
        [ListItem(Paragraph(i, styles["Bodyx"]), leftIndent=8) for i in items],
        bulletType="bullet", start="•", leftIndent=14,
    )


def table(data, col_widths):
    t = Table(data, colWidths=col_widths, repeatRows=1)
    t.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (-1, 0), "Times-Bold"),
        ("FONTNAME", (0, 1), (-1, -1), "Times-Roman"),
        ("FONTSIZE", (0, 0), (-1, -1), 8),
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#efe6d6")),
        ("GRID", (0, 0), (-1, -1), 0.3, colors.HexColor("#b9b1a4")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 3),
        ("RIGHTPADDING", (0, 0), (-1, -1), 3),
        ("TOPPADDING", (0, 0), (-1, -1), 3),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
    ]))
    return t


def shot(name, caption, width=150 * mm):
    path = os.path.join(EVIDENCE, name)
    if not os.path.exists(path):
        return P(f"Screenshot {name} was not on disk when this PDF was generated.")
    img = Image(path, width=width, height=width * 0.56, kind="proportional")
    return KeepTogether([img, S(caption), Spacer(1, 3 * mm)])


def build():
    story = []
    story.append(Spacer(1, 16 * mm))
    story.append(Paragraph("St. Britto Higher Secondary School", styles["Coverx"]))
    story.append(Spacer(1, 4 * mm))
    story.append(Paragraph("Final Technical Verification and Performance Report", styles["Coverx"]))
    story.append(Spacer(1, 6 * mm))
    story.append(Paragraph("Second verification round · 9 December 2026", styles["Bodyx"]))
    story.append(Paragraph("Baseline: Brito_School_Complete_Technical_Audit_and_Performance_Report.pdf", styles["Bodyx"]))
    story.append(Paragraph("Prepared for senior developer review. Results below were measured in this session. Tests that were not executed are marked Not Tested.", styles["Bodyx"]))
    story.append(PageBreak())

    story.append(Paragraph("1. Executive Summary", styles["H1x"]))
    story.append(P("This round completed the tests the first audit left open: public page behaviour, controlled admin CRUD, a 15-width responsive sweep, real image and PDF timings, and a second full-page concurrent-user run against the local Vite and API processes. No application source file was changed in this round. The faculty lazy-loading change from the first audit is still present."))
    story.append(P("Public pages and the logged-out admin login passed overflow checks at every requested width, with no console errors in that sweep. Controlled announcement and gallery records were created, shown on the public API, deleted, and confirmed absent. The live calendar PDF was downloaded and was not replaced. A second calendar upload returned HTTP 409."))
    story.append(P("The full-page load test is a local-machine test, not a staging or production test. At 500 concurrent visitors the corrected run recorded 4,510 requests, 0 failures, and a 100 percent success rate. The 95th percentile response time at that level was 7.29 seconds and the 99th percentile was 8.41 seconds. That meets the success-rate target and does not meet an acceptable page-response target. The dominant cost is multi-megabyte photographs, including the 4.3 MB entrance image."))
    story.append(P("Production readiness remains conditional. Content Security Policy, JWT storage, the nodemon advisory, direct-URL reload behaviour, and image weight are unchanged from the first audit."))

    story.append(Paragraph("2. Previous Audit Findings and Their Status", styles["H1x"]))
    story.append(table([
        ["Earlier finding", "Status this round", "Evidence"],
        ["Faculty photographs used eager loading", "Fixed", "FacultyPage.jsx still sets lazy after the first five cards. Not re-measured with a network waterfall."],
        ["Cached JSON API held 500 users at 100 percent", "Still true, and still not a page test", "audit-load-results.json from the first audit was not rerun."],
        ["Full-page and asset concurrency not measured", "Measured locally", "audit-load-fullpage-localhost.json. The first harness file remains as a failed run."],
        ["Responsive matrix not remeasured", "Partial", "105 checks passed: Home, About, Facilities, Alumni, Faculty, Gallery, and admin login. Logged-in admin layouts were not opened."],
        ["Admin CRUD not rerun", "Partial", "API CRUD for a test announcement and a 10-byte gallery image. Calendar file not mutated. No browser click-through."],
        ["Multi-megabyte photographs", "Not fixed", "Entrance image still 4,281.2 KB. No recompression was applied."],
        ["No Content-Security-Policy", "Not fixed", "Live response header check returned csp null."],
        ["JWT in localStorage", "Not fixed", "Client auth storage was not changed."],
        ["nodemon / minimatch moderate advisory", "Not fixed", "Dev dependency left in place. Production install omits it."],
        ["Public inner-route reload sends the browser to /", "Not fixed", "index.html boot script unchanged. The sweep used in-app clicks."],
        ["Unknown URLs redirect to /", "Not fixed", "App.jsx catch-all unchanged."],
        ["Calendar has no edit route", "Not fixed", "Replacement remains delete plus upload. Live file was not deleted."],
    ], [42 * mm, 32 * mm, 106 * mm]))

    story.append(Paragraph("3. Project Architecture", styles["H1x"]))
    story.append(P("The client is a Vite React application. Public routes are lazy-loaded. A boot script in index.html replaces a full reload of any public path other than / with /. In-app React Router navigation does not hit that script. The Express API serves JSON under /api and uploaded files under /uploads. MySQL holds announcements, calendars, galleries, thirukkural, and admins. Public list routes for announcements, galleries, and calendars send Cache-Control: public, max-age=0, must-revalidate with an ETag. The client fetches those three lists with cache: 'no-cache'. Thirukkural keeps a 15-second cache and stale-while-revalidate. Uploaded files use a 7-day immutable cache because each file name is unique."))

    story.append(Paragraph("4. Technology Stack and Exact Versions", styles["H1x"]))
    story.append(P("Rechecked on 9 December 2026 from the running machine, not copied from the first report."))
    story.append(table([
        ["Component", "Version", "How checked"],
        ["Windows", "NT 10.0.26300 AMD64", "os.version()"],
        ["Node.js", "v24.19.0", "node -v, this session"],
        ["npm", "11.17.0", "npm -v, this session"],
        ["React", "19.3.1", "npm ls react in client/"],
        ["Vite", "8.3.8", "npm ls vite in client/"],
        ["Express", "5.3.0", "npm ls express in server/"],
        ["mysql2", "3.24.6", "npm ls mysql2 in server/"],
        ["bcrypt", "6.0.0", "npm ls bcrypt in server/"],
        ["jsonwebtoken", "9.0.3", "npm ls jsonwebtoken in server/"],
        ["MySQL Server", "8.0.46", "SELECT VERSION() via audit_db_snapshot.js"],
        ["MySQL Workbench", "8.0.47 CE", "Registry Uninstall key, rechecked earlier the same day"],
        ["MySQL Shell", "8.0.46 / 26.7.0 CLI", "mysqlsh --version, earlier the same day"],
    ], [42 * mm, 48 * mm, 90 * mm]))
    story.append(P("Row counts at the end of this round: announcements 1, calendars 1, galleries 1, thirukkural 1330, admins 1. Indexes on created_at, thirukkural (created_at, id), unique kural_number, and unique admin email are present."))

    story.append(Paragraph("5. Public Website Functional Test Results", styles["H1x"]))
    story.append(P("Method: headless Chrome opened http://localhost:5173/, dismissed the Daily Thirukkural dialog when it appeared, then clicked in-app links. Direct address changes were avoided because a reload of /about, /facilities, /alumni, /faculty, /gallery, /announcements, or /calendar is designed to land on /."))
    story.append(table([
        ["Check", "Result"],
        ["Home, About, Facilities, Alumni, Faculty, Gallery via in-app links", "Pass. Each stayed on its route at all 15 widths. Broken-image count was part of the pass rule and the failure list is empty."],
        ["Faculty pagination", "Pass in the earlier browser check this day: page 1 shows 40 cards, page 2 shows 36, and the view returns to #faculty-members."],
        ["Gallery lightbox counter", "Pass. The 1/1 counter is absent. Title and description remain."],
        ["Gallery description length", "Pass in the earlier browser check. The Christmas caption scrolls and the stored ending is visible."],
        ["Announcements, calendar, daily kural API", "Pass. HTTP 200 in the load baseline."],
        ["Calendar PDF bytes", "Pass. 215,757 bytes, HTTP 200, 24.9 ms on the single baseline fetch."],
        ["Gallery JPEG bytes", "Pass. 472.6 KB, HTTP 200, 8.9 ms on the single baseline fetch."],
        ["Entrance image", "Pass as a file fetch. 4,281.2 KB, HTTP 200, 33.4 ms on this machine."],
        ["Console errors during the 90 public viewport checks", "Pass. console errors 0, page errors 0."],
        ["Navbar and footer link click of every item", "Partial. The sweep clicked the route needed to reach each tested page. It did not click every footer anchor."],
        ["Announcements page and calendar page as viewport documents", "Not in the 15-width set. Their APIs and the live calendar PDF were read."],
        ["Empty, error, and duplicate-submit UI states", "Not Tested in the browser."],
    ], [78 * mm, 102 * mm]))

    story.append(Paragraph("6. Admin Functional Test Results", styles["H1x"]))
    story.append(table([
        ["Check", "Result"],
        ["Login page at 15 widths", "Pass. No horizontal overflow. Motto badge is absent."],
        ["Invalid login nobody-verify@example.com", "Pass. HTTP 401. Password is not recorded here."],
        ["Protected routes without a token", "Pass. HTTP 401 from the API. Browser visits to dashboard, announcements, calendars, galleries, thirukkural, and profile at 390 px all landed on /admin/login."],
        ["Forgot password page", "Partial. /admin/forgot-password renders the Password Recovery steps and does not overflow at 390 px. No email was sent. SMTP delivery is Not Tested."],
        ["Expired session click-through", "Not Tested beyond the missing-token 401."],
        ["Dashboard, profile, and Thirukkural management screens while signed in", "Not Tested. No admin browser session was opened, so real rows could not be clicked by mistake."],
    ], [70 * mm, 110 * mm]))

    story.append(Paragraph("7. CRUD Verification", styles["H1x"]))
    story.append(P("Script: server/scripts/verify_functional.js. Prefix VERIFY plus a timestamp. The script signs a token for the existing admin row and deletes only rows it created. After the run, remaining prefixed announcements and galleries were 0. Live counts stayed at 1 calendar and 1 gallery."))
    story.append(table([
        ["Operation", "Result"],
        ["Create announcement", "Pass. HTTP 200. Public list showed the new title."],
        ["Update announcement", "Pass. Public list showed the edited title. A repeat with the previous ETag returned HTTP 200, not 304."],
        ["Delete announcement", "Pass. Public list no longer contained the title."],
        ["Upload gallery image", "Pass. A 10-byte JPEG was stored, fetched at HTTP 200 in 23.4 ms, then deleted. Public list no longer contained it."],
        ["Delete or replace the live calendar", "Not Tested. The real PDF was left in place."],
        ["Second calendar upload while one exists", "Pass. HTTP 409 and the message tells the admin to remove the existing PDF. The controller unlinks the rejected file."],
        ["Download live calendar", "Pass. HTTP 200, 215,757 bytes, 15.9 ms in the CRUD script and 24.9 ms in the later baseline."],
        ["Daily Thirukkural read", "Pass. HTTP 200 in 51.4 ms. No row was edited."],
    ], [62 * mm, 118 * mm]))

    story.append(Paragraph("8. Responsive Testing Results", styles["H1x"]))
    story.append(P("Widths: 320, 360, 375, 390, 414, 480, 600, 768, 820, 1024, 1280, 1366, 1440, 1600, and 1920 px. Pages: Home, About, Facilities, Alumni, Faculty, Gallery, and admin login. A check passed only when the address matched, scrollWidth did not exceed clientWidth, and no image had finished loading with a natural width of 0. Console and page errors were collected for the whole sweep."))
    story.append(P("Result: 105 checks, 0 horizontal-overflow failures, 0 console errors, 0 page errors. Evidence file: server/scripts/audit-evidence/responsive.json."))
    story.append(shot("home-320.png", "Figure 1. Home at 320 px. Captured during the sweep."))
    story.append(shot("faculty-375.png", "Figure 2. Faculty at 375 px."))
    story.append(shot("gallery-1440.png", "Figure 3. Gallery at 1440 px."))
    story.append(shot("facilities-1920.png", "Figure 4. Facilities at 1920 px."))
    story.append(shot("admin-login-390.png", "Figure 5. Admin login at 390 px."))
    story.append(shot("admin-login-1440.png", "Figure 6. Admin login at 1440 px."))
    story.append(P("Logged-in admin sidebars, tables, upload modals, and toasts were not measured at these widths. Touch events were not synthesised. The sweep used a desktop Chrome viewport with a narrow width, which is not a physical phone."))

    story.append(Paragraph("9. Image and PDF Performance Results", styles["H1x"]))
    story.append(P("Single-request timings are from the corrected baseline on this PC. They are not a remote visitor's timings."))
    story.append(table([
        ["Asset", "Size", "HTTP", "Time"],
        ["Home document /", "2.4 KB", "200", "8.0 ms"],
        ["Announcements JSON", "0.3 KB", "200", "14.0 ms"],
        ["Calendars JSON", "0.3 KB", "200", "8.4 ms"],
        ["Galleries JSON", "0.3 KB", "200", "2.0 ms"],
        ["Daily Thirukkural JSON", "1.6 KB", "200", "45.7 ms"],
        ["Live calendar PDF", "210.7 KB", "200", "24.9 ms"],
        ["Live gallery JPEG", "472.6 KB", "200", "8.9 ms"],
        ["School/Entrence.jpg", "4,281.2 KB", "200", "33.4 ms"],
    ], [55 * mm, 30 * mm, 25 * mm, 30 * mm]))
    story.append(P("Largest source photographs still on disk, unchanged: library1 6,100.5 KB, library4 5,689.8 KB, Brito/img4 5,624.2 KB, library2 5,594.7 KB, library3 4,892.9 KB, stdium 4,521.1 KB, Auditorium1 4,390.6 KB, Entrence.jpg 4,281.2 KB, Schoolsideview 3,800.3 KB, nss1 3,603.6 KB, basketball 2,983.8 KB. An unused calendar PDF of 16,122.1 KB and an unused gallery JPEG of 8,639 KB remain on disk and are not the live database rows."))
    story.append(P("Faculty cards after the first five use loading=lazy and decoding=async. Pagination puts 40 cards in the DOM per page, so later pages are not downloaded until opened. A browser waterfall proving that the browser skipped off-screen faculty files was not captured. Responsive srcset delivery is not implemented. Cache for uploads is 7 days and immutable. Public JSON must revalidate."))

    story.append(Paragraph("10. Backend Performance Results", styles["H1x"]))
    story.append(P("The API process that served these tests was the existing node server.js on port 5000. CPU and RSS below are the Node harness process, not a separate APM agent. At 500 concurrent users the harness used about 8.9 s of user CPU and 1.9 s of system CPU across the 12.8 s run, and its RSS was 267.4 MB. Host free memory at that point was 2,206 MB. No API process restart was required for the corrected run. No 429 responses appeared, because each virtual user used a distinct X-Forwarded-For value and the earlier single-IP budget was not the path under test."))

    story.append(Paragraph("11. Database Performance", styles["H1x"]))
    story.append(P("The daily kural read was the slowest JSON baseline at 45.7 ms. List endpoints that hit the in-memory content cache returned in 2 to 14 ms. The first audit's isolated pool stayed at one connection because cached reads did not query MySQL on every hit. This full-page run did not sample pool queue, database CPU, or slow-query log. Those items are Not Tested for the full-page levels. Indexes listed in section 4 were present when rechecked."))

    story.append(Paragraph("12. Full-Page Load Testing Results", styles["H1x"]))
    story.append(P("Tool: server/scripts/audit_load_fullpage.js, a Node worker pool. Each user, for 6 seconds with 60 ms think time, requests the home document, four public JSON routes, the live calendar PDF, the live gallery JPEG, and Entrence.jpg. This is eight URLs, not every image on Home, Facilities, and Faculty."))
    story.append(P("First attempt, file audit-load-fullpage-results.json, is a harness failure and is not a capacity result. Vite is listening on [::1]:5173 only. Requests to 127.0.0.1:5173 returned status 0 in about 1 ms. The same run later received HTTP 429 because one client address exhausted the public read limiter. Those percentages are discarded."))
    story.append(P("Corrected attempt used http://localhost:5173. Home returned HTTP 200 and Entrence.jpg was included. File: server/scripts/audit-load-fullpage-localhost.json. Generated 2026-12-09T10:08:11.734Z."))

    story.append(Paragraph("13. 500 Concurrent User Test Results", styles["H1x"]))
    story.append(P("Environment: this developer machine. Staging was not available. These numbers must not be quoted as a hosted staging or production result."))
    story.append(table([
        ["Users", "Requests", "Failed", "Success", "Avg ms", "P50", "P95", "P99", "MB"],
        ["50", "1,432", "0", "100%", "147.4", "27.4", "993.7", "1,108.1", "796.0"],
        ["100", "2,183", "0", "100%", "208.8", "31.6", "1,580.8", "1,685.8", "1,103.3"],
        ["150", "1,367", "0", "100%", "536.0", "56.4", "3,433.8", "4,293.0", "791.1"],
        ["200", "1,483", "0", "100%", "612.6", "88.8", "4,288.2", "4,646.5", "472.2"],
        ["250", "1,879", "20", "98.94%", "656.1", "538.3", "1,867.4", "2,016.3", "597.5"],
        ["300", "2,470", "0", "100%", "551.6", "360.7", "1,397.1", "1,576.9", "773.0"],
        ["400", "3,760", "0", "100%", "992.2", "200.2", "5,862.4", "6,648.9", "2,280.9"],
        ["500", "4,510", "0", "100%", "1,151.3", "169.3", "7,290.3", "8,413.0", "2,709.9"],
    ], [16 * mm, 20 * mm, 16 * mm, 20 * mm, 18 * mm, 16 * mm, 20 * mm, 20 * mm, 20 * mm]))
    story.append(P("The 20 failures at 250 users were status 0 connection errors, not HTTP 500. Every other level in this corrected run was 100 percent HTTP 200. Throughput at 500 users was 351.3 requests per second while moving 2,709.9 MB in 12.8 seconds. Median latency stayed under 200 ms at 400 and 500 users because many JSON responses are small. The tail is the entrance image and other large bodies queueing on one PC."))
    story.append(P("Verdict against the stated target: success rate at 500 users passes 99 percent. Response time does not. A visitor on the slow tail waited more than 7 seconds. The cached-JSON result from the first audit, 6,337 requests per second at 32.9 ms average, remains valid only for JSON and health checks on an isolated process."))

    story.append(Paragraph("14. Security Verification", styles["H1x"]))
    story.append(table([
        ["Finding", "Still present", "Risk", "Action this round"],
        ["No Content-Security-Policy", "Yes", "Medium. Inline boot script and Google Fonts need a tested policy before one is added.", "Not changed. A wrong policy would blank the public site."],
        ["JWT in localStorage", "Yes", "Medium if an XSS sink appears. No dangerouslySetInnerHTML was found in the client.", "Not changed. Moving the token is an authentication redesign."],
        ["nodemon moderate advisory", "Yes, dev only", "Low for production. npm audit on the server reports 2 moderate via nodemon to minimatch.", "Not upgraded. Client npm audit reports 0."],
        ["Large photographs", "Yes", "High for page weight and concurrency tail latency.", "Not recompressed. Originals preserved."],
        ["Production CORS and proxy", "Unchanged", "High if production is deployed with the development origin list.", "Not changed. TRUST_PROXY stays off unless the environment sets it. Production still denies CORS when CORS_ORIGIN is empty."],
        ["Upload validation", "Partial", "Medium. PDFs are checked by magic bytes. The one-PDF rule returns 409.", "No new validator. Live upload of a bad file was not repeated."],
        ["Auth and authorisation", "Holds for the tested calls", "Missing token and bad login return 401. Browser admin routes redirect to login.", "No change."],
        ["SQL injection and XSS", "No new sink found", "Queries seen in this project use placeholders. Public text is rendered as React text.", "No exploit payload was sent into the live database."],
        ["Sensitive data exposure", "Secrets not printed", ".env was not copied into this report. Error responses in the tested calls did not include stack traces.", "No change."],
        ["Error logging", "Unchanged", "Low. Console logging remains. No central error sink was added.", "No change."],
    ], [38 * mm, 28 * mm, 52 * mm, 62 * mm]))

    story.append(Paragraph("15. Issues Identified", styles["H1x"]))
    story.append(bullets([
        "Full-page tail latency at 400 and 500 local users exceeds 5 seconds at p95. Cause: multi-megabyte images on one machine, not HTTP 500.",
        "250-user sample recorded 20 connection failures (98.94 percent). Neighbouring levels were 100 percent, so this is treated as local socket pressure, not a stable defect.",
        "The first full-page script targeted 127.0.0.1 while Vite is on localhost IPv6. That run is invalid and is kept only as harness evidence.",
        "Logged-in admin layout, SMTP, expired-session UI, and duplicate form submission were not exercised.",
        "CSP is absent. JWT remains in localStorage. nodemon's advisory remains in development.",
        "A full reload of a public inner route still opens Home. That is existing behaviour, and it surprised the first automated navigation attempt.",
    ]))

    story.append(Paragraph("16. Fixes Implemented", styles["H1x"]))
    story.append(P("No application source file was edited in this verification round. The load script's default web origin was changed from 127.0.0.1 to localhost, and its output file was split so the failed run is not overwritten. The faculty lazy-loading edit from the first audit is still the only application change from the audit work, and it was not reverted."))
    story.append(P("Test data cleanup: the VERIFY announcement and the 10-byte gallery image were deleted by the same script. Prefixed rows remaining: 0."))

    story.append(Paragraph("17. Before-and-After Comparison", styles["H1x"]))
    story.append(table([
        ["Item", "First audit", "This round"],
        ["Public viewport matrix", "Not remeasured", "105 checks, 0 overflow, 0 console errors"],
        ["Admin login viewports", "Not remeasured", "15 widths, 0 overflow"],
        ["Announcement CRUD", "Not rerun", "Create, update, delete, public visibility, cleanup"],
        ["Gallery upload", "Not rerun", "10-byte image upload, fetch, delete, cleanup"],
        ["Calendar mutation", "Not rerun", "Still not mutated. Download and 409 conflict tested."],
        ["Entrance image timing", "Size only", "HTTP 200, 4,281.2 KB, 33.4 ms locally"],
        ["Full-page 500 users", "Not tested", "100 percent of 4,510 requests, p95 7,290 ms, local only"],
        ["CSP, JWT, nodemon, image weight", "Open", "Still open"],
    ], [42 * mm, 48 * mm, 90 * mm]))

    story.append(Paragraph("18. Remaining Risks and Limitations", styles["H1x"]))
    story.append(bullets([
        "There is no staging host in this workspace. A 500-user test on the future host is still required.",
        "The journey covers eight URLs. It does not download every facilities or faculty photograph.",
        "Logged-in admin pages were not laid out at 15 widths.",
        "Forgot-password email was not sent.",
        "Database CPU, connection storms under cache misses, and slow-query logs were not captured during the full-page run.",
        "One developer PC saturates on a 4.3 MB image long before a CDN would.",
        "In-memory rate limits and the content cache reset on process restart and are not shared across processes.",
    ]))

    story.append(Paragraph("19. Production Deployment Recommendations", styles["H1x"]))
    story.append(bullets([
        "Put photographs behind compression and a CDN. Keep the original files. Generate display sizes for entrance, library, auditorium, and gallery images.",
        "Set CORS_ORIGIN to the real site origin. Leave TRUST_PROXY unset until a known reverse proxy is in front, then set it explicitly.",
        "Require JWT_SECRET of at least 16 characters. The production boot already refuses to start without it.",
        "Add a Content-Security-Policy only after a browser pass that includes the inline boot script, Google Fonts, and uploaded images.",
        "Run npm ci --omit=dev on the server so nodemon is not installed in production.",
        "Repeat audit_load_fullpage.js against the staging origin with AUDIT_WEB and AUDIT_API set. Do not point it at production during school hours.",
        "Confirm SMTP on staging with a mailbox you control before relying on forgot-password.",
        "Remove unused upload files only after confirming they are not referenced. The 16 MB PDF and 8 MB JPEG on disk were not the live rows during this test, and they were not deleted.",
    ]))

    story.append(Paragraph("20. Final Production Readiness Assessment", styles["H1x"]))
    story.append(table([
        ["Area", "Status"],
        ["Public pages in the sweep", "Pass for Home, About, Facilities, Alumni, Faculty, and Gallery. Announcements and Calendar pages were not opened in the viewport sweep."],
        ["Responsive public pages and login", "Pass at 15 widths"],
        ["Logged-in admin responsive and click-through", "Not Tested"],
        ["Announcement and gallery CRUD with cleanup", "Pass"],
        ["Live calendar preserved, conflict enforced", "Pass"],
        ["Image and PDF delivery of the live files", "Pass on this machine"],
        ["500 concurrent full-page users, success rate", "Pass locally, 100 percent of 4,510 requests"],
        ["500 concurrent full-page users, response time", "Fail for page experience. p95 7.29 s"],
        ["Staging or production load test", "Not Tested. No staging access."],
        ["Security headers other than CSP", "Pass for nosniff, SAMEORIGIN, and referrer policy"],
        ["CSP, JWT storage, image weight", "Open"],
        ["Overall", "Conditional. Functional checks that were run passed. Do not treat the local 500-user success rate as a production capacity certificate."],
    ], [78 * mm, 102 * mm]))

    story.append(Paragraph("Heavy Load Stability, Server Reliability & Recovery Testing", styles["H1x"]))
    story.append(P("This section was measured on 9 December 2026 after the first full-page run. It is a local lab result. Staging was not available. Production was not tested. The lab API listened on port 5001 with TRUST_PROXY enabled so each virtual visitor had a distinct address. The school MySQL service was not stopped. The same Node process, pid 30144, and the same mysqld process, pid 6376, were present from the first sample to the last. Uptime moved from 19 seconds to 218 seconds without resetting. Unexpected restarts: 0. Out-of-memory errors: 0. Health-check failures during the runs: 0. The server log showed no uncaught exception."))
    story.append(P("The journey was public JSON (announcements, calendars, galleries, daily Thirukkural) plus the liveness check. It is not the full-page photograph journey. The earlier full-page run remains the page-weight result: at 500 users, p95 was 7,290 ms because of multi-megabyte images."))
    story.append(table([
        ["Users", "Requests", "Success", "Failed", "P95 ms", "P99 ms", "Node CPU", "Node RSS", "Pool wait", "Loop p99"],
        ["50", "3,664", "100%", "0", "42.0", "263.4", "42.7%", "85 MB", "0", "77 ms"],
        ["100", "7,238", "100%", "0", "44.4", "55.5", "64.8%", "87 MB", "0", "46 ms"],
        ["200", "8,509", "100%", "0", "100.3", "230.5", "52.2%", "91 MB", "0", "93 ms"],
        ["300", "8,750", "100%", "0", "174.5", "268.3", "48.3%", "95 MB", "0", "85 ms"],
        ["400", "7,501", "100%", "0", "299.2", "453.5", "38.9%", "91 MB", "0", "78 ms"],
        ["500", "7,284", "100%", "0", "394.6", "576.0", "32.6%", "95 MB", "0", "82 ms"],
        ["750", "7,120", "100%", "0", "576.6", "657.4", "28.8%", "96 MB", "0", "92 ms"],
        ["1000", "7,045", "100%", "0", "733.0", "875.0", "23.8%", "100 MB", "0", "80 ms"],
    ], [16*mm, 18*mm, 18*mm, 16*mm, 18*mm, 18*mm, 20*mm, 18*mm, 18*mm, 18*mm]))
    story.append(P("MySQL connection pool peak was 3 connections. The queue stayed at 0, so public traffic did not exhaust the pool. The Windows working set of mysqld stayed at 23.4 MB and its CPU counter did not move by a measurable tenth of a percent. That fits the in-memory response cache: most list reads never queried MySQL. Database ping latency, which does query MySQL, peaked at 208.6 ms during the 1,000-user sample. Active HTTP connections reached 1,001 while keep-alive sockets from the 1,000-user sample were still open. Node RSS did not keep climbing after that; the later admin sample peaked at 121.8 MB."))
    story.append(P("Stress beyond 500 users did not find a crash. At 1,000 concurrent API visitors the success rate was still 100 percent. Latency grew with concurrency: p95 moved from 42 ms at 50 users to 733 ms at 1,000 users. The practical limit on this PC is response time, not a process death. A hosted machine with a CDN in front would have a different limit. This test does not prove the server can never crash."))
    story.append(P("Two hundred concurrent downloads of the live calendar PDF: 1,271 requests, 100 percent HTTP 200, 261.5 MB, p95 755 ms, p99 843 ms. Forty concurrent downloads of the 4,281 KB entrance image from the Vite dev server: 146 requests, 100 percent HTTP 200, 610.4 MB, p95 1,396 ms. The API process stayed up during the image burst. The image burst measures the dev server and the disk, not a CDN."))
    story.append(P("Admin write during 200 public API users: create, update, and delete of one STABLE-prefixed announcement returned HTTP 200. Create took 108 ms. Public traffic during that window stayed at 100 percent of 10,357 requests, p95 109 ms. The test row was deleted. Counts after the run matched the counts before it: announcements 1, calendars 1, galleries 1, Thirukkural 1330, leftover STABLE rows 0. Gallery upload, calendar replacement, Thirukkural edits, and profile edits were not performed during the load, so those admin screens are not certified under traffic."))
    story.append(P("Recovery: after two seconds of quiet, 25 announcement reads succeeded, average 13.3 ms, p95 16.6 ms. Health returned HTTP 200 and the database status was CONNECTED. The same process ids were still alive."))
    story.append(P("Not performed, because this MySQL instance holds the school data: stopping the database, pulling the network, and filling the disk. Overload behaviour that is already in the code: a full connection queue returns HTTP 503 with the message \"Server is busy. Please try again shortly.\" That path was not forced, because the queue never filled. Rate limiting still returns HTTP 429 for one address that exceeds 10,000 public reads in 15 minutes. Request timeout is 120 seconds. Shutdown on SIGINT or SIGTERM closes the HTTP server and then the pool, with a 10-second force-exit."))
    story.append(P("Capacity statement: on this developer PC the API stayed stable through 1,000 concurrent cached JSON visitors. The full website, including the entrance photograph, is not that fast. Do not publish 1,000 users as a hosted capacity number."))

    story.append(Paragraph("Frontend & Backend Performance Optimization – Before and After Results", styles["H1x"]))
    story.append(P("The public API path, the React pages, and the image files were left as they were. A second pass through rendering, effects, and queries did not find a safe change that would shrink the multi-megabyte photographs or remove a measured duplicate request. Adding React.memo across the tree was not done. Image files were not recompressed, because quality was not rechecked and the originals must stay."))
    story.append(P("One backend change was made so this stability run could be measured: GET /health now reports event-loop delay, the open HTTP connection count, and the existing pool figures. The histogram resets after each health read. Public list handlers were not changed. Caching, validation, and rate limits were not removed."))
    story.append(table([
        ["Measurement", "Before this optimization pass", "After"],
        ["Home JS / CSS production build", "Vite 8.3.8 build from the first audit. Shell JS 44.84 kB, CSS 32.80 kB.", "Not rebuilt. No client source changed, so the bundle is unchanged."],
        ["Faculty image loading", "First five eager, the rest lazy.", "Same source. No new timing."],
        ["Public list cache", "max-age 0, must-revalidate, in-memory server cache.", "Unchanged. Pool stayed at 1 to 3 connections under the API storm, which is the cache working."],
        ["API p95 at 500 distinct visitors", "Not measured with per-visitor addresses. The full-page p95 was 7,290 ms.", "394.6 ms for JSON and liveness only. The full-page number is still 7,290 ms."],
        ["API p95 at 1,000 visitors", "Not tested.", "733 ms. 7,045 of 7,045 requests succeeded."],
        ["Entrance image, 40 concurrent", "Single fetch 33.4 ms when the disk was idle.", "p95 1,396 ms while 610 MB moved. Same 4,281.2 KB file."],
        ["Calendar PDF", "Single fetch 24.9 ms, 210.7 KB.", "200 concurrent: p95 755 ms, 0 failures."],
        ["Admin create during public load", "Not measured.", "108 ms, HTTP 200, while 200 public users were reading."],
        ["Node RSS under API load", "Harness RSS was recorded earlier; the API process itself was not sampled.", "Peak health RSS 121.8 MB. No climb after traffic stopped."],
        ["Event-loop p99", "Not exposed by the API.", "Peak sample 159 ms during the PDF burst. Typical API samples 46 to 93 ms."],
        ["Console / unit tests", "Frontend userFacingError 6 passed earlier.", "Re-run: 6 passed. Daily Thirukkural schedule and sequence: 35 passed. Live api.test.js was not re-run."],
    ], [42*mm, 68*mm, 70*mm]))
    story.append(P("Loading and error behaviour already in the client was not rewritten. Home calendar fetch, the daily Thirukkural provider, and the admin forms already clear loading in a finally path and ignore aborted requests. No infinite spinner was reproduced in this pass. Upload progress UI and every admin error toast were not click-tested again."))
    story.append(P("Remaining bottleneck: the entrance, library, and facilities photographs. They dominate page weight and the full-page tail. The next real speed gain is sized derivatives on a CDN, after a visual check, with the original files kept. A Content-Security-Policy is still absent. The JWT remains in localStorage."))
    story.append(P("Files modified for this pass: server/server.js (health metrics only) and server/scripts/audit_stability.js. Result file: server/scripts/audit-stability-results.json. No client file changed. The lab process on port 5001 was started only for this test and is not the application the school runs."))

    story.append(Paragraph("Appendix A. Files and how to repeat the tests", styles["H1x"]))
    story.append(P("Application source modified in this round: none."))
    story.append(P("Application source still carrying the first audit fix: client/src/pages/public/FacultyPage.jsx (lazy loading after the first five portraits)."))
    story.append(bullets([
        "server/scripts/verify_functional.js — controlled CRUD. Run from server/ with the API up. It refuses to replace an existing calendar.",
        "server/scripts/audit_load_fullpage.js — local full-page load. Output: audit-load-fullpage-localhost.json. The invalid first run is audit-load-fullpage-results.json.",
        "server/scripts/audit_load_public.js — cached JSON load from the first audit. Output: audit-load-results.json.",
        "server/scripts/audit_db_snapshot.js — version, counts, indexes. It prints no secrets.",
        "server/scripts/audit-evidence/responsive.json and the six PNGs embedded above.",
        "server/scripts/audit_stability.js — local API stability, PDF burst, entrance burst, admin write during traffic, and recovery. Output: audit-stability-results.json. Requires a lab API with TRUST_PROXY=true. It deletes only announcements whose title starts with STABLE.",
        "server/scripts/generate_final_verification_report.py — this PDF.",
        "server/server.js — health now includes event-loop delay and the open HTTP connection count.",
    ]))
    story.append(P("Frontend unit tests userFacingError.test.js: 6 passed, recorded earlier this day, not rerun after this round because no client source changed. Frontend production build was not rerun for the same reason. The last build in the first audit succeeded with Vite 8.3.8. Backend api.test.js was not rerun against the live database because its gallery capacity cases insert many rows."))
    story.append(Spacer(1, 4 * mm))
    story.append(S("End of report. No passwords, JWT secrets, or connection strings are included."))

    doc = SimpleDocTemplate(
        OUT, pagesize=A4,
        leftMargin=16 * mm, rightMargin=16 * mm,
        topMargin=14 * mm, bottomMargin=14 * mm,
        title="Brito School Final Technical Verification and Performance Report",
        author="Technical verification, 9 December 2026",
    )
    doc.build(story)
    print(OUT)


if __name__ == "__main__":
    build()
