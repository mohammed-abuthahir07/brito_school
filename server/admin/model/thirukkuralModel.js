const pool = require("../../config/db");
const {
  calendarDateInKolkata,
  getDailyKuralSchedule,
} = require("../utils/dailyKuralSchedule");

const KURAL_COLUMNS =
  "id, kural_number, tamil_text, english_meaning, explanation, created_at, updated_at";

const applyPagination = (query, pagination) => {
  if (!pagination) {
    return query;
  }
  return `${query} LIMIT ${pagination.limit} OFFSET ${pagination.offset}`;
};

const kolkataDateString = (overrideDate) => {
  if (overrideDate === undefined || overrideDate === null || overrideDate === "") {
    return calendarDateInKolkata(new Date());
  }
  return calendarDateInKolkata(overrideDate);
};

const getTotalKuralsCount = async () => {
  const [rows] = await pool.query("SELECT COUNT(*) AS total FROM thirukkural");
  return Number(rows[0]?.total || 0);
};

const getAllKurals = async (pagination = null) => {
  const query = applyPagination(
    `SELECT ${KURAL_COLUMNS} FROM thirukkural ORDER BY kural_number ASC`,
    pagination
  );
  const [rows] = pagination ? await pool.execute(query) : await pool.query(query);
  return rows;
};

const getKuralById = async (id) => {
  const query = `
    SELECT ${KURAL_COLUMNS}
    FROM thirukkural
    WHERE id = ?
    LIMIT 1
  `;
  const [rows] = await pool.execute(query, [id]);
  return rows[0];
};

const getKuralByNumber = async (kuralNumber) => {
  const query = `
    SELECT ${KURAL_COLUMNS}
    FROM thirukkural
    WHERE kural_number = ?
    LIMIT 1
  `;
  const [rows] = await pool.execute(query, [kuralNumber]);
  return rows[0] || null;
};

const getDailyKural = async (clock) => {
  const schedule = getDailyKuralSchedule(clock);
  if (!schedule.started || !schedule.kuralNumber) {
    return { kural: null, schedule };
  }

  const kural = await getKuralByNumber(schedule.kuralNumber);
  return { kural: kural || null, schedule };
};

const createKural = async (kuralNumber, tamilText, englishMeaning, explanation) => {
  const query = `
    INSERT INTO thirukkural (kural_number, tamil_text, english_meaning, explanation)
    VALUES (?, ?, ?, ?)
  `;
  const [result] = await pool.execute(query, [
    kuralNumber,
    tamilText,
    englishMeaning,
    explanation || null,
  ]);
  return result.insertId;
};

const updateKural = async (id, kuralNumber, tamilText, englishMeaning, explanation) => {
  const query = `
    UPDATE thirukkural
    SET kural_number = ?, tamil_text = ?, english_meaning = ?, explanation = ?
    WHERE id = ?
  `;
  const [result] = await pool.execute(query, [
    kuralNumber,
    tamilText,
    englishMeaning,
    explanation || null,
    id,
  ]);
  return result.affectedRows;
};

const deleteKural = async (id) => {
  const query = `
    DELETE FROM thirukkural
    WHERE id = ?
  `;
  const [result] = await pool.execute(query, [id]);
  return result.affectedRows;
};

module.exports = {
  kolkataDateString,
  getTotalKuralsCount,
  getAllKurals,
  getKuralById,
  getKuralByNumber,
  getDailyKural,
  createKural,
  updateKural,
  deleteKural,
};
