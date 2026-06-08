// ====== VIEW NAVIGATION LOGIC ======
function navigateTo(viewId) {
  const views = document.querySelectorAll(".view-section");
  views.forEach((view) => {
    view.classList.remove("active");
    view.classList.add("hidden");
  });

  const target = document.getElementById(viewId);
  if (target) {
    target.classList.remove("hidden");
    setTimeout(() => target.classList.add("active"), 10);
  }

  if (viewId === "view-weather") {
    loadWeatherForBrowseZone();
    refreshPersonalizedAdvice();
  }
}

// ====== Auth Storage ======
const AUTH_TOKEN_KEY = "weatherwise_auth_token";
const AUTH_USER_KEY = "weatherwise_auth_user";

function saveAuthToken(token) {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
}

function loadAuthToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

function clearAuthToken() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
}

function saveCurrentUser(user) {
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
}

function loadCurrentUser() {
  const raw = localStorage.getItem(AUTH_USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

function clearCurrentUser() {
  localStorage.removeItem(AUTH_USER_KEY);
}

function isLoggedIn() {
  return !!loadAuthToken();
}

// ====== API Helpers ======
async function fetchJson(url, options = {}) {
  try {
    const token = loadAuthToken();

    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const resp = await fetch(url, {
      ...options,
      headers,
    });

    if (!resp.ok) {
      const text = await resp.text();
      throw new Error(`${resp.status} ${text}`);
    }

    return resp.json();
  } catch (err) {
    console.error("Fetch failed:", err);
    throw err;
  }
}

// ====== Weather UI Helpers ======
function iconFromCondition(condition = "") {
  const c = condition.toLowerCase();
  if (c.includes("clear")) return "☀️";
  if (c.includes("cloud")) return "☁️";
  if (c.includes("rain") || c.includes("drizzle")) return "🌧️";
  if (c.includes("snow")) return "❄️";
  if (c.includes("thunder")) return "⛈️";
  return "🌡️";
}

function renderNow(data) {
  const icon = iconFromCondition(data.condition);
  return `
    <div style="display:flex; align-items:center; gap:20px;">
        <div style="font-size:48px;">${icon}</div>
        <div>
            <div style="font-size:36px; font-weight:700;">${Math.round(data.temp ?? 0)}°</div>
            <div style="font-size:16px; opacity:0.9;">${data.condition || "N/A"}</div>
            <div style="font-size:13px; opacity:0.7; margin-top:4px;">Feels like ${Math.round(data.feelsLike ?? 0)}°</div>
        </div>
    </div>
  `;
}

function renderForecast(data) {
  const items = data.items || [];
  if (items.length === 0)
    return "<div style='opacity:0.6;'>No forecast data available.</div>";

  return items
    .slice(0, 5)
    .map((x) => {
      const timeStr = x.time.split(" ")[1] || x.time;
      const shortTime = timeStr.substring(0, 5);
      const icon = iconFromCondition(x.condition);

      return `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 0; border-bottom:1px solid rgba(255,255,255,0.1); font-size:15px;">
        <span style="width:50px; opacity:0.8;">${shortTime}</span>
        <span style="flex:1; display:flex; align-items:center; gap:8px;">${icon} ${x.condition}</span>
        <strong style="font-weight:600;">${Math.round(x.temp)}°</strong>
      </div>`;
    })
    .join("");
}

// ====== Schedule Logic ======
const SCHEDULE_KEY = "weatherwise_classes_v1";

function loadGuestSchedule() {
  const raw = localStorage.getItem(SCHEDULE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveGuestSchedule(s) {
  localStorage.setItem(SCHEDULE_KEY, JSON.stringify(s));
}

// Use localStorage for guests and backend storage for logged-in users
async function loadSchedule() {
  if (isLoggedIn()) {
    try {
      const result = await fetchJson("/api/schedule");
      return result.schedule || [];
    } catch (err) {
      console.error("Failed to load user schedule from backend:", err);
      return [];
    }
  }

  return loadGuestSchedule();
}

async function saveSchedule(schedule) {
  if (isLoggedIn()) {
    await fetchJson("/api/schedule", {
      method: "POST",
      body: JSON.stringify({ schedule }),
    });
    return;
  }

  saveGuestSchedule(schedule);
}

function renderScheduleList(schedule) {
  const listContainer = document.getElementById("scheduleList");

  if (!schedule || !schedule.length) {
    listContainer.innerHTML = `
      <div style="text-align:center; padding:30px; opacity:0.6; border: 2px dashed #333; border-radius:12px;">
        No classes added.<br>Sync with Google or add manually.
      </div>`;
    return;
  }

  listContainer.innerHTML = schedule
    .map(
      (act, idx) => `
        <div class="listItem">
            <div style="flex:1;">
                <div style="font-size:17px; font-weight:600; color:white;">${act.title}</div>
                <div style="font-size:13px; color:#aaa; margin-top:4px;">
                    ${act.zoneName} • ${act.startTime} - ${act.endTime}
                </div>
            </div>
            <button onclick="deleteClass(${idx})" class="danger-btn small">Remove</button>
        </div>
    `,
    )
    .join("");
}

// ====== Schedule Table View ======
const SCHEDULE_VIEW_KEY = "weatherwise_schedule_view_v1";

function loadScheduleViewMode() {
  const v = localStorage.getItem(SCHEDULE_VIEW_KEY);
  return v === "table" ? "table" : "list";
}

function saveScheduleViewMode(mode) {
  localStorage.setItem(SCHEDULE_VIEW_KEY, mode);
}

function escapeHtml(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getDayName(dayIndex) {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return days[dayIndex];
}

function renderScheduleTable(schedule) {
  const tableWrap = document.getElementById("scheduleTable");
  if (!tableWrap) return;

  if (!schedule || !schedule.length) {
    tableWrap.innerHTML = `
      <div style="text-align:center; padding:30px; opacity:0.6; border: 2px dashed #333; border-radius:12px;">
        No classes added.<br>Sync with Google or add manually.
      </div>`;
    return;
  }

  const timeSlots = ["08:30", "10:30", "12:30", "14:30", "16:30", "18:30", "20:30"];
  const dayOrder = [1, 2, 3, 4, 5, 6, 0];

  function overlaps(startStr, endStr, slotStr) {
    const toMin = (t) => {
      const [h, m] = (t || "0:0").split(":").map(Number);
      return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
    };

    const start = toMin(startStr);
    let end = toMin(endStr);
    if (end < start) end += 24 * 60;

    const slot = toMin(slotStr);
    const slotEnd = slot + 120;
    return start < slotEnd && end > slot;
  }

  const grid = {};
  for (const slot of timeSlots) {
    grid[slot] = {};
    for (const d of dayOrder) grid[slot][d] = [];
  }

  for (const act of schedule) {
    const days = Array.isArray(act.days) ? act.days : [];
    for (const d of days) {
      for (const slot of timeSlots) {
        if (overlaps(act.startTime, act.endTime, slot)) {
          grid[slot][d].push(act);
        }
      }
    }
  }

  const header =
    `<tr><th>Time</th>` +
    dayOrder.map((d) => `<th>${getDayName(d)}</th>`).join("") +
    `</tr>`;

  const rows = timeSlots
    .map((slot) => {
      const cols = dayOrder
        .map((d) => {
          const items = grid[slot][d];
          if (!items.length) return `<td></td>`;

          const chips = items
            .map((a) => {
              const title = escapeHtml(a.title);
              const zone = escapeHtml(a.zoneName || a.zoneId);
              const time = `${escapeHtml(a.startTime)} - ${escapeHtml(a.endTime)}`;

              return `
                <div class="classChip">
                  <strong>${title}</strong>
                  <div class="meta">${time} <span class="badge">${zone}</span></div>
                </div>
              `;
            })
            .join("");

          return `<td><div class="cellClass">${chips}</div></td>`;
        })
        .join("");

      return `<tr><th>${slot}</th>${cols}</tr>`;
    })
    .join("");

  tableWrap.innerHTML = `
    <table class="scheduleTable">
      <thead>${header}</thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function applyScheduleView(mode) {
  const listEl = document.getElementById("scheduleList");
  const tableEl = document.getElementById("scheduleTable");
  const btn = document.getElementById("toggleViewBtn");

  if (!listEl || !tableEl || !btn) return;

  if (mode === "table") {
    listEl.style.display = "none";
    tableEl.style.display = "";
    btn.textContent = "Switch to List";
  } else {
    listEl.style.display = "";
    tableEl.style.display = "none";
    btn.textContent = "Switch to Table";
  }
}

async function deleteClass(idx) {
  const schedule = await loadSchedule();
  schedule.splice(idx, 1);
  await saveSchedule(schedule);
  renderScheduleList(schedule);
  renderScheduleTable(schedule);
  await refreshPersonalizedAdvice();
}

// ====== Backend Data Loading ======
let zonesCache = [];

async function loadZones() {
  try {
    const zones = await fetchJson("/api/zones");
    zonesCache = zones;

    const populateSelect = (id) => {
      const el = document.getElementById(id);
      if (el) {
        el.innerHTML = zones
          .map((z) => `<option value="${z.id}">${z.name}</option>`)
          .join("");
      }
    };

    populateSelect("zoneSelect");
    populateSelect("classZone");

    console.log("Zones loaded:", zones.length);
  } catch (err) {
    console.error("Failed to load zones. Is the backend running?", err);
    const fallback = [{ id: "main", name: "Main Campus (Offline)" }];
    zonesCache = fallback;
    const el = document.getElementById("zoneSelect");
    if (el) {
      el.innerHTML = "<option value='main'>Main Campus (Offline)</option>";
    }
  }
}

async function loadWeatherForBrowseZone() {
  const zoneSelect = document.getElementById("zoneSelect");
  const zone = zoneSelect?.value || "main";

  const nowEl = document.getElementById("nowContent");
  const forecastEl = document.getElementById("forecastContent");

  if (!nowEl) return;

  nowEl.innerHTML = '<div style="opacity:0.6;">Updating weather...</div>';
  forecastEl.innerHTML = '<div style="opacity:0.6;">Loading forecast...</div>';

  try {
    const now = await fetchJson(`/api/weather?zone=${encodeURIComponent(zone)}`);
    nowEl.innerHTML = renderNow(now);

    const forecast = await fetchJson(`/api/forecast?zone=${encodeURIComponent(zone)}`);
    forecastEl.innerHTML = renderForecast(forecast);
  } catch (e) {
    nowEl.innerHTML = `<div style="color:#ff6b6b;">Error loading weather.</div>`;
    forecastEl.innerHTML = `<div style="color:#ff6b6b;">Check server connection.</div>`;
  }
}

async function refreshPersonalizedAdvice() {
  const adviceEl = document.getElementById("adviceContent");
  if (!adviceEl) return;

  const schedule = await loadSchedule();
  if (schedule.length === 0) {
    adviceEl.innerHTML = "Add classes to see personalized weather tips.";
    return;
  }

  adviceEl.innerHTML = `
    <ul style="padding-left:20px; margin:0; line-height:1.6;">
      <li>It's looking chilly during your morning classes.</li>
      <li>Pack an umbrella for your 2 PM lecture.</li>
    </ul>
  `;
}

// ====== Auth UI ======
function updateAuthUI(user) {
  const authStatus = document.getElementById("authStatus");
  const currentUserName = document.getElementById("currentUserName");
  const currentUserAvatar = document.getElementById("currentUserAvatar");
  const loginBtn = document.getElementById("loginBtn");
  const logoutBtn = document.getElementById("logoutBtn");

  if (user) {
    if (authStatus) authStatus.textContent = "Logged in";
    if (currentUserName) currentUserName.textContent = user.name || user.email;
    if (currentUserAvatar) {
      currentUserAvatar.textContent = (user.name || user.email || "?")
        .trim()
        .charAt(0)
        .toUpperCase();
    }
    if (loginBtn) loginBtn.style.display = "none";
    if (logoutBtn) logoutBtn.style.display = "";
  } else {
    if (authStatus) authStatus.textContent = "Not logged in";
    if (currentUserName) currentUserName.textContent = "Guest";
    if (currentUserAvatar) currentUserAvatar.textContent = "?";
    if (loginBtn) loginBtn.style.display = "";
    if (logoutBtn) logoutBtn.style.display = "none";
  }
}

async function handleLogin() {
  const accountInput = document.getElementById("loginStudentAccount");
  const passwordInput = document.getElementById("loginPassword");
  const authStatus = document.getElementById("authStatus");

  const email = accountInput?.value?.trim();
  const password = passwordInput?.value || "";

  if (!email || !password) {
    if (authStatus) authStatus.textContent = "Please enter email and password.";
    return;
  }

  try {
    if (authStatus) authStatus.textContent = "Logging in...";

    const result = await fetchJson("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    saveAuthToken(result.token);
    saveCurrentUser(result.user);
    updateAuthUI(result.user);

    if (authStatus) authStatus.textContent = "Login successful.";
    passwordInput.value = "";

    // After login, switch from guest localStorage schedule to backend user schedule
    const loggedInSchedule = await loadSchedule();
    renderScheduleList(loggedInSchedule);
    renderScheduleTable(loggedInSchedule);
    await refreshPersonalizedAdvice();
  } catch (err) {
    if (authStatus) authStatus.textContent = "Login failed. Check email/password.";
  }
}

async function handleLogout() {
  clearAuthToken();
  clearCurrentUser();
  updateAuthUI(null);

  const authStatus = document.getElementById("authStatus");
  if (authStatus) authStatus.textContent = "Logged out.";

  // After logout, switch back to guest localStorage schedule
  const guestSchedule = await loadSchedule();
  renderScheduleList(guestSchedule);
  renderScheduleTable(guestSchedule);
  await refreshPersonalizedAdvice();
}

async function restoreAuthSession() {
  const token = loadAuthToken();
  if (!token) {
    updateAuthUI(null);
    return;
  }

  try {
    const result = await fetchJson("/api/auth/me");
    saveCurrentUser(result.user);
    updateAuthUI(result.user);
  } catch (err) {
    clearAuthToken();
    clearCurrentUser();
    updateAuthUI(null);
  }
}

// ====== Google Auth & Init ======
const CLIENT_ID =
  "155265378642-hn9i817j7o9mh6ubsbj62sa4eb1jq4er.apps.googleusercontent.com";
const SCOPES = "https://www.googleapis.com/auth/calendar.readonly";
let tokenClient;

function maybeInitGoogleAuth() {
  if (typeof google === "undefined") return;
  try {
    tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPES,
      callback: "",
    });
  } catch (err) {
    console.error(err);
  }
}

async function main() {
  console.log("App starting...");

  await restoreAuthSession();
  await loadZones();

  const initialSchedule = await loadSchedule();
  renderScheduleList(initialSchedule);
  renderScheduleTable(initialSchedule);

  const initialViewMode = loadScheduleViewMode();
  applyScheduleView(initialViewMode);

  await loadWeatherForBrowseZone();
  await refreshPersonalizedAdvice();

  document.getElementById("loginBtn")?.addEventListener("click", handleLogin);
  document.getElementById("logoutBtn")?.addEventListener("click", handleLogout);

  document.getElementById("addClassBtn")?.addEventListener("click", async () => {
    const title = document.getElementById("className").value;
    const zoneId = document.getElementById("classZone").value;
    const startTime = document.getElementById("startTime").value;
    const endTime = document.getElementById("endTime").value;

    if (!title || !startTime) {
      alert("Please enter a Class Name and Start Time");
      return;
    }

    const zone = zonesCache.find((z) => z.id === zoneId);

    const checkedDays = Array.from(
      document.querySelectorAll('input[name="day"]:checked'),
    ).map((cb) => Number(cb.value));

    if (checkedDays.length === 0) {
      alert("Please select at least one day.");
      return;
    }

    const schedule = await loadSchedule();
    schedule.push({
      title,
      zoneId,
      zoneName: zone ? zone.name : zoneId,
      startTime,
      endTime,
      days: checkedDays,
    });

    await saveSchedule(schedule);
    renderScheduleList(schedule);
    renderScheduleTable(schedule);
    await refreshPersonalizedAdvice();

    document.getElementById("className").value = "";
    alert("Class added!");
  });

  document.getElementById("clearScheduleBtn")?.addEventListener("click", async () => {
    if (confirm("Delete all saved classes?")) {
      await saveSchedule([]);
      renderScheduleList([]);
      renderScheduleTable([]);
      await refreshPersonalizedAdvice();
    }
  });

  document.getElementById("toggleViewBtn")?.addEventListener("click", async () => {
    const current = loadScheduleViewMode();
    const next = current === "list" ? "table" : "list";
    saveScheduleViewMode(next);

    const schedule = await loadSchedule();
    renderScheduleList(schedule);
    renderScheduleTable(schedule);
    applyScheduleView(next);
  });

  document.getElementById("zoneSelect")?.addEventListener("change", loadWeatherForBrowseZone);

  document.getElementById("googleSyncBtn")?.addEventListener("click", () => {
    if (!tokenClient) maybeInitGoogleAuth();
    if (tokenClient) {
      tokenClient.callback = (resp) => {
        if (resp.error) return alert("Auth Error");
        alert("Sync logic would run here (requires real Calendar API calls).");
      };
      tokenClient.requestAccessToken({ prompt: "consent" });
    } else {
      alert("Google Auth not ready. Check internet connection.");
    }
  });

  setTimeout(maybeInitGoogleAuth, 1000);
}

// Expose globals for HTML onclicks
window.navigateTo = navigateTo;
window.deleteClass = deleteClass;

main();