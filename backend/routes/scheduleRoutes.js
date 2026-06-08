const express = require("express");
const { requireAuth } = require("../middleware/auth");
const {
  getScheduleByUserId,
  replaceScheduleForUser,
} = require("../db/scheduleRepo");

const router = express.Router();

// Get the logged-in user's schedule
router.get("/", requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const schedule = await getScheduleByUserId(userId);

    res.json({
      ok: true,
      schedule,
    });
  } catch (err) {
    res.status(500).json({
      ok: false,
      error: err.message,
    });
  }
});

// Replace the logged-in user's full schedule
router.post("/", requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const schedule = req.body.schedule;

    if (!Array.isArray(schedule)) {
      return res.status(400).json({
        ok: false,
        error: "schedule must be an array",
      });
    }

    await replaceScheduleForUser(userId, schedule);

    res.json({
      ok: true,
      message: "Schedule saved successfully",
    });
  } catch (err) {
    res.status(500).json({
      ok: false,
      error: err.message,
    });
  }
});

module.exports = router;