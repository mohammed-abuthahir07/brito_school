const pool = require("../config/db");

async function main() {
  const [[versionRow]] = await pool.query("SELECT VERSION() AS version");
  const [indexes] = await pool.query(
    "SELECT table_name, index_name, GROUP_CONCAT(column_name ORDER BY seq_in_index) AS columns FROM information_schema.statistics WHERE table_schema = DATABASE() GROUP BY table_name, index_name ORDER BY table_name, index_name"
  );
  const tables = ["announcements", "calendars", "galleries", "thirukkural", "admins"];
  const counts = {};
  for (const table of tables) {
    const [[row]] = await pool.query(`SELECT COUNT(*) AS n FROM \`${table}\``);
    counts[table] = Number(row.n);
  }
  console.log(JSON.stringify({ mysql: versionRow.version, counts, indexes }, null, 2));
  await pool.end();
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
