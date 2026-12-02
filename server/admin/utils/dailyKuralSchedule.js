/**
 * Daily Thirukkural sequence.
 * Kural 1 is the Asia/Kolkata calendar date in THIRUKKURAL_START_DATE.
 * Number = ((days since start % 1330) + 1330) % 1330 + 1
 */
const TIMEZONE = "Asia/Kolkata";
const CYCLE_LENGTH = 1330;
const MS_PER_DAY = 86400000;
const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

let announcedConfigKey = null;

const ymdToUtcMs = (dateStr) => {
  const [year, month, day] = dateStr.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
};

const isRealCalendarDate = (year, month, day) => {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
};

const readStartDateConfig = () => {
  const raw = process.env.THIRUKKURAL_START_DATE;
  if (raw === undefined || raw === null || String(raw).trim() === "") {
    return {
      ok: false,
      date: null,
      reason: "THIRUKKURAL_START_DATE is missing. Set it to YYYY-MM-DD.",
    };
  }

  const value = String(raw).trim();
  const match = DATE_ONLY.exec(value);
  if (!match) {
    return {
      ok: false,
      date: null,
      reason: "THIRUKKURAL_START_DATE must be a real date in YYYY-MM-DD format.",
    };
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!isRealCalendarDate(year, month, day)) {
    return {
      ok: false,
      date: null,
      reason: "THIRUKKURAL_START_DATE must be a real date in YYYY-MM-DD format.",
    };
  }

  return { ok: true, date: value, reason: null };
};

const announceConfig = (config) => {
  const key = config.ok ? `ok:${config.date}` : `bad:${config.reason}`;
  if (announcedConfigKey === key) return;
  announcedConfigKey = key;
  if (config.ok) {
    console.log(`Daily Thirukkural sequence start date: ${config.date} (${TIMEZONE})`);
    return;
  }
  console.error(`Thirukkural schedule configuration error: ${config.reason}`);
};

const calendarDateInKolkata = (instant) => {
  if (typeof instant === "string" && DATE_ONLY.test(instant)) {
    return instant;
  }

  const date = instant instanceof Date ? instant : new Date(instant);
  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid clock value for daily Thirukkural");
  }

  return date.toLocaleDateString("en-CA", { timeZone: TIMEZONE });
};

const resolveClock = (clock) => {
  if (clock === undefined || clock === null || clock === "") {
    return new Date();
  }
  if (clock instanceof Date) {
    return clock;
  }
  if (typeof clock === "string" && DATE_ONLY.test(clock)) {
    return clock;
  }
  return new Date(clock);
};

const unconfiguredSchedule = (displayDate, reason) => ({
  configured: false,
  started: false,
  timezone: TIMEZONE,
  startDate: null,
  displayDate,
  daysSinceStart: null,
  cycleLength: CYCLE_LENGTH,
  kuralNumber: null,
  configurationError: reason,
});

const getDailyKuralSchedule = (clock) => {
  const displayDate = calendarDateInKolkata(resolveClock(clock));
  const config = readStartDateConfig();
  announceConfig(config);

  if (!config.ok) {
    return unconfiguredSchedule(displayDate, config.reason);
  }

  const daysSinceStart = Math.round(
    (ymdToUtcMs(displayDate) - ymdToUtcMs(config.date)) / MS_PER_DAY
  );

  if (daysSinceStart < 0) {
    return {
      configured: true,
      started: false,
      timezone: TIMEZONE,
      startDate: config.date,
      displayDate,
      daysSinceStart,
      cycleLength: CYCLE_LENGTH,
      kuralNumber: null,
    };
  }

  const kuralNumber = ((daysSinceStart % CYCLE_LENGTH) + CYCLE_LENGTH) % CYCLE_LENGTH + 1;
  return {
    configured: true,
    started: true,
    timezone: TIMEZONE,
    startDate: config.date,
    displayDate,
    daysSinceStart,
    cycleLength: CYCLE_LENGTH,
    kuralNumber,
  };
};

module.exports = {
  TIMEZONE,
  CYCLE_LENGTH,
  calendarDateInKolkata,
  readStartDateConfig,
  getDailyKuralSchedule,
};
