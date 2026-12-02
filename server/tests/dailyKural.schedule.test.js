const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const {
  getDailyKuralSchedule,
  CYCLE_LENGTH,
} = require("../admin/utils/dailyKuralSchedule");

describe("Daily Thirukkural IST schedule", () => {
  const previous = process.env.THIRUKKURAL_START_DATE;

  before(() => {
    process.env.THIRUKKURAL_START_DATE = "2026-12-11";
  });

  after(() => {
    if (previous === undefined) delete process.env.THIRUKKURAL_START_DATE;
    else process.env.THIRUKKURAL_START_DATE = previous;
  });

  const cases = [
    ["2026-12-10", false, null],
    ["2026-12-11", true, 1],
    ["2026-12-12", true, 2],
    ["2026-12-13", true, 3],
    ["2026-12-14", true, 4],
    ["2027-12-09", true, 364],
    ["2027-12-10", true, 365],
    ["2027-12-11", true, 366],
    ["2030-08-01", true, 1330],
    ["2030-08-02", true, 1],
    ["2030-08-03", true, 2],
  ];

  for (const [date, started, kuralNumber] of cases) {
    it(`${date} → ${started ? `Kural ${kuralNumber}` : "before sequence start"}`, () => {
      const schedule = getDailyKuralSchedule(date);
      assert.equal(schedule.configured, true);
      assert.equal(schedule.startDate, "2026-12-11");
      assert.equal(schedule.cycleLength, CYCLE_LENGTH);
      assert.equal(schedule.timezone, "Asia/Kolkata");
      assert.equal(schedule.displayDate, date);
      assert.equal(schedule.started, started);
      assert.equal(schedule.kuralNumber, kuralNumber);
    });
  }

  it("changes at exactly 00:00 IST, not UTC midnight", () => {
    const justBefore = getDailyKuralSchedule(new Date("2026-12-10T18:29:59.000Z"));
    const exactlyMidnight = getDailyKuralSchedule(new Date("2026-12-10T18:30:00.000Z"));
    const justAfter = getDailyKuralSchedule(new Date("2026-12-10T18:30:00.500Z"));
    const utcMidnightStillPreviousDay = getDailyKuralSchedule(
      new Date("2026-12-11T00:00:00.000Z")
    );

    assert.equal(justBefore.displayDate, "2026-12-10");
    assert.equal(justBefore.started, false);
    assert.equal(justBefore.kuralNumber, null);

    assert.equal(exactlyMidnight.displayDate, "2026-12-11");
    assert.equal(exactlyMidnight.kuralNumber, 1);
    assert.equal(justAfter.kuralNumber, 1);

    assert.equal(utcMidnightStillPreviousDay.displayDate, "2026-12-11");
    assert.equal(utcMidnightStillPreviousDay.kuralNumber, 1);
  });

  it("rollover midnight 1 Aug 2030 IST → 2 Aug 2030 IST restarts at Kural 1", () => {
    const lastOfCycle = getDailyKuralSchedule(new Date("2030-07-31T18:30:00.000Z"));
    const nextDay = getDailyKuralSchedule(new Date("2030-08-01T18:30:00.000Z"));
    assert.equal(lastOfCycle.displayDate, "2030-08-01");
    assert.equal(lastOfCycle.kuralNumber, 1330);
    assert.equal(nextDay.displayDate, "2030-08-02");
    assert.equal(nextDay.kuralNumber, 1);
  });

  it("the same UTC instant yields the same IST kural for any visitor", () => {
    const instant = new Date("2026-12-11T08:00:00.000Z");
    const first = getDailyKuralSchedule(instant);
    const second = getDailyKuralSchedule(instant.toISOString());
    assert.equal(first.kuralNumber, second.kuralNumber);
    assert.equal(first.displayDate, "2026-12-11");
    assert.equal(first.kuralNumber, 1);
  });

  it("20 December 2026 becomes Kural 1 when that date is configured", () => {
    process.env.THIRUKKURAL_START_DATE = "2026-12-20";
    assert.equal(getDailyKuralSchedule("2026-12-19").started, false);
    assert.equal(getDailyKuralSchedule("2026-12-19").kuralNumber, null);
    assert.equal(getDailyKuralSchedule("2026-12-20").kuralNumber, 1);
    assert.equal(getDailyKuralSchedule("2026-12-21").kuralNumber, 2);
    assert.equal(getDailyKuralSchedule("2026-12-22").kuralNumber, 3);
    process.env.THIRUKKURAL_START_DATE = "2026-12-11";
  });

  it("1 January 2027 becomes Kural 1 when that date is configured", () => {
    process.env.THIRUKKURAL_START_DATE = "2027-01-01";
    assert.equal(getDailyKuralSchedule("2026-12-31").started, false);
    assert.equal(getDailyKuralSchedule("2027-01-01").kuralNumber, 1);
    assert.equal(getDailyKuralSchedule("2027-01-02").kuralNumber, 2);
    assert.equal(getDailyKuralSchedule("2027-01-03").kuralNumber, 3);
    assert.equal(getDailyKuralSchedule("2030-08-22").kuralNumber, 1330);
    assert.equal(getDailyKuralSchedule("2030-08-23").kuralNumber, 1);
    process.env.THIRUKKURAL_START_DATE = "2026-12-11";
  });

  it("rejects a missing or invalid start date without using a fallback date", () => {
    delete process.env.THIRUKKURAL_START_DATE;
    const missing = getDailyKuralSchedule("2026-12-11");
    assert.equal(missing.configured, false);
    assert.equal(missing.started, false);
    assert.equal(missing.startDate, null);
    assert.equal(missing.kuralNumber, null);

    for (const invalid of ["12-11-2026", "2026/12/11", "2026-13-01", "2026-02-31", "tomorrow"]) {
      process.env.THIRUKKURAL_START_DATE = invalid;
      const schedule = getDailyKuralSchedule("2026-12-11");
      assert.equal(schedule.configured, false, invalid);
      assert.equal(schedule.kuralNumber, null, invalid);
      assert.equal(schedule.startDate, null, invalid);
    }

    process.env.THIRUKKURAL_START_DATE = "2026-12-11";
  });

  it("a new process reads THIRUKKURAL_START_DATE instead of a hardcoded date", () => {
    const script = `
      const { getDailyKuralSchedule } = require("./admin/utils/dailyKuralSchedule");
      const start = process.env.THIRUKKURAL_START_DATE;
      const onStart = getDailyKuralSchedule(start);
      const before = getDailyKuralSchedule("2026-12-11");
      if (onStart.startDate !== "2027-03-05") process.exit(2);
      if (onStart.kuralNumber !== 1) process.exit(3);
      if (before.started !== false || before.kuralNumber !== null) process.exit(4);
    `;
    const result = spawnSync(process.execPath, ["-e", script], {
      cwd: path.resolve(__dirname, ".."),
      env: { ...process.env, THIRUKKURAL_START_DATE: "2027-03-05" },
      encoding: "utf8",
    });
    assert.equal(result.status, 0, result.stderr || result.stdout);
  });
});
