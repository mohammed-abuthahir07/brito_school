const bcrypt = require("bcrypt");
const pool = require("../../config/db"); // Adjust path to your database configuration if needed

const seedAdmin = async () => {
  try {
    console.log("🌱 Seeding Brito School Admin...");

    // 1. Hash the password securely using bcrypt
    const plainPassword = "v8$K2#mP9@qL5!wX";
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);

    // 2. Temporarily disable foreign key checks to allow truncation
    await pool.query("SET FOREIGN_KEY_CHECKS = 0;");

    // 3. Truncate admins table to reset auto-increment ID to 1
    await pool.query("TRUNCATE TABLE admins;");

    // 4. Re-enable foreign key checks
    await pool.query("SET FOREIGN_KEY_CHECKS = 1;");

    // 5. Insert the admin matching your exact table columns
    const query = `
      INSERT INTO admins (
        id,
        email, 
        password, 
        mobile_number, 
        full_name, 
        alternative_email, 
        phone_primary, 
        phone_secondary, 
        School_location
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
      1,
      "stbrittohrsecschool@gmail.com",
      hashedPassword,
      "9876543210",
      "St. Britto Hr. Sec. S  chool",
      "stbrittohrsecschool@gmail.com",
      "0452-2362257",
      "0452-2362257",
      "Aarappalayam madurai"
    ];

    await pool.execute(query, values);

    console.log("✅ Admin seeded successfully!");
    console.log("----------------------------------------");
    console.log("Email: stbrittohrsecschool@gmail.com");
    console.log("Password: v8$K2#mP9@qL5!wX");
    console.log("----------------------------------------");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding Error:", error);
    process.exit(1);
  }
};

seedAdmin();

// running code : node admin/seed/seedAdmin.js