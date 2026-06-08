const { db } = require("./sqlite");

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
}

// Load all schedule entries for one user
async function getScheduleByUserId(userId) {
  const rows = await all(
    `
    SELECT id, title, zone_id, zone_name, start_time, end_time, days_json
    FROM schedules
    WHERE user_id = ?
    ORDER BY start_time ASC
    `,
    [userId]
  );

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    zoneId: row.zone_id,
    zoneName: row.zone_name,
    startTime: row.start_time,
    endTime: row.end_time,
    days: JSON.parse(row.days_json || "[]"),
  }));
}

// Replace the user's entire schedule with the latest client version
async function replaceScheduleForUser(userId, schedule) {
  await run(`DELETE FROM schedules WHERE user_id = ?`, [userId]);

  for (const item of schedule) {
    await run(
      `
      INSERT INTO schedules (
        user_id, title, zone_id, zone_name, start_time, end_time, days_json
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        userId,
        item.title,
        item.zoneId,
        item.zoneName || null,
        item.startTime,
        item.endTime || null,
        JSON.stringify(item.days || []),
      ]
    );
  }
}

module.exports = {
  getScheduleByUserId,
  replaceScheduleForUser,
};