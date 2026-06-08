// Load the .env file First - Rohan
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const { getZones, getZoneById } = require("./services/zoneService");
const {
  getCurrentWeatherByCoords,
  getForecastByCoords,
} = require("./services/weatherService");
const { getCache, setCache } = require("./utils/cache");

// SQLite init
const { initDb } = require("./db/sqlite");
const authRoutes = require("./routes/authRoutes");
const scheduleRoutes = require("./routes/scheduleRoutes");

// JWT auth middleware to protect routes
const { requireAuth } = require("./middleware/auth");

// Jin: Avoid printing secrets. This only prints true/false (safe) but can be removed later.
console.log("API KEY loaded?", !!process.env.OPENWEATHER_API_KEY);

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Zihe: Initialize SQLite database and mount authentication routes
app.use("/api/auth", authRoutes);
// Zihe: Mount protected schedule routes for logged-in users
app.use("/api/schedule", scheduleRoutes);

// Zihe: Protected route to return current authenticated user info
app.get("/api/auth/me", requireAuth, (req, res) => {
  res.json({
    ok: true,
    user: req.user,
  });
});

// Jin: Serve frontend files (index.html, app.js, styles.css) from /public
app.use(express.static("public"));

// Basic route (sanity check)
app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    message: "WeatherWise backend is running",
    time: new Date().toISOString(),
  });
});

// Jin: Removed app.get("/") because it overrides static index.html.
// If we  want a text endpoint, we can also use /api instead.
app.get("/api", (req, res) => {
  res.send(
    "WeatherWise backend API. Try /api/health /api/zones /api/weather /api/forecast",
  );
});

app.get("/api/zones", (req, res) => {
  res.json(getZones());
});

// Jin: Helper to validate the zone query (prevents repeated code + cleaner error handling)
function getZoneOrSend400(req, res) {
  const zoneId = (req.query.zone || "main").toString();
  const zone = getZoneById(zoneId);
  if (!zone) {
    res.status(400).json({
      ok: false,
      error: `Invalid zone '${zoneId}'. Try /api/zones to see valid ids.`,
    });
    return null;
  }
  return zone;
}

// Current weather
app.get("/api/weather", async (req, res) => {
  const zone = getZoneOrSend400(req, res);
  if (!zone) return;

  const cacheKey = `weather:${zone.id}`;
  const cached = getCache(cacheKey);

  // Jin: Use spread syntax to merge cached data into the response
  if (cached) return res.json({ zone: zone.id, ...cached, cached: true });

  try {
    const data = await getCurrentWeatherByCoords(zone.lat, zone.lon);
    setCache(cacheKey, data, 10 * 60 * 1000); // 10 minutes
    res.json({ zone: zone.id, ...data, cached: false });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Forecast
app.get("/api/forecast", async (req, res) => {
  const zone = getZoneOrSend400(req, res);
  if (!zone) return;

  const cacheKey = `forecast:${zone.id}`;
  const cached = getCache(cacheKey);

  // Jin: Use spread syntax to merge cached data into the response
  if (cached) return res.json({ zone: zone.id, ...cached, cached: true });

  try {
    const data = await getForecastByCoords(zone.lat, zone.lon);
    setCache(cacheKey, data, 30 * 60 * 1000); // 30 minutes
    res.json({ zone: zone.id, ...data, cached: false });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Start server
const PORT = process.env.PORT || 3000;

// init DB before listening
try {
  initDb();
} catch (e) {
  console.error("❌ Failed to init DB:", e);
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});