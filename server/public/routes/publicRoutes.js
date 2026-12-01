const express = require("express");
const router = express.Router();
const {
  getPublicAnnouncements,
  getPublicCalendars,
  getPublicGalleries,
  getPublicKurals,
  getPublicDailyKural,
  registerAlumni,
} = require("../controller/publicController");

router.get("/announcements", getPublicAnnouncements);
router.get("/calendars", getPublicCalendars);
router.get("/galleries", getPublicGalleries);
router.get("/thirukkural/daily", getPublicDailyKural);
router.get("/thirukkural", getPublicKurals);
router.post("/alumni/register", registerAlumni);

module.exports = router;
