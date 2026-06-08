const { db } = require("./sqlite");

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
}

async function createUser({ studentId, name, email, passwordHash }) {
  const sql = `
    INSERT INTO users (student_id, name, email, password_hash)
    VALUES (?, ?, ?, ?)
  `;
  const result = await run(sql, [
    studentId || null,
    name || null,
    email,
    passwordHash,
  ]);
  return result.lastID;
}

function findUserByEmail(email) {
  return get(`SELECT * FROM users WHERE email = ?`, [email]);
}

function findUserById(id) {
  return get(
    `SELECT id, student_id, name, email, created_at FROM users WHERE id = ?`,
    [id],
  );
}

module.exports = { createUser, findUserByEmail, findUserById };