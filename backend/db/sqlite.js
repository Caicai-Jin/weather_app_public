const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const bcrypt = require("bcryptjs");

const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(__dirname, "weatherwise.sqlite");

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) console.error("❌ Failed to open SQLite DB:", err.message);
  else console.log("✅ SQLite DB opened:", DB_PATH);
});

//Seed predefined student accounts
async function seedDefaultStudents() {
  const students = [
    {
      studentId: "110000001",
      name: "Demo Student 1",
      email: "student1@uwindsor.ca",
      password: "Password123",
    },
    {
      studentId: "110000002",
      name: "Demo Student 2",
      email: "student2@uwindsor.ca",
      password: "Password123",
    },
    {
      studentId: "110000003",
      name: "Demo Student 3",
      email: "student3@uwindsor.ca",
      password: "Password123",
    },
  ];

  for (const s of students) {
    const existing = await new Promise((resolve, reject) => {
      db.get(
        `SELECT id FROM users WHERE email = ?`,
        [s.email],
        (err, row) => {
          if (err) return reject(err);
          resolve(row);
        },
      );
    });

    if (!existing) {
      const passwordHash = await bcrypt.hash(s.password, 10);

      await new Promise((resolve, reject) => {
        db.run(
          `
          INSERT INTO users (student_id, name, email, password_hash)
          VALUES (?, ?, ?, ?)
          `,
          [s.studentId, s.name, s.email, passwordHash],
          (err) => {
            if (err) return reject(err);
            resolve();
          },
        );
      });

      console.log(`✅ Seeded default student account: ${s.email}`);
    }
  }
}

function initDb() {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id TEXT,
        name TEXT,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `);

    db.run(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`);

    db.run(`
      CREATE TABLE IF NOT EXISTS schedules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        zone_id TEXT NOT NULL,
        zone_name TEXT,
        start_time TEXT NOT NULL,
        end_time TEXT,
        days_json TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY(user_id) REFERENCES users(id)
      )
    `);

    db.run(
      `CREATE INDEX IF NOT EXISTS idx_schedules_user_id ON schedules(user_id)`,
      async (err) => {
        if (err) {
          console.error("❌ Failed to create index:", err.message);
          return;
        }

        try {
          await seedDefaultStudents();
        } catch (e) {
          console.error("❌ Failed to seed default students:", e.message);
        }
      }
    );
  });
}

module.exports = { db, initDb };