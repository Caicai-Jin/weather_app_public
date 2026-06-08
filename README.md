# CampusGo WeatherWise

CampusGo WeatherWise is a prototype extension for the University of Windsor **CampusGo / SmartCampus** idea. It demonstrates how campus-specific weather information, student schedule data, and future personalization features can be combined into one simple web experience.

The project goal is to improve student life by showing **location-based weather**, **schedule-aware recommendations**, and a possible path for future integration with campus systems such as CampusGo and UWinSite Student. This matches the project vision described in the project charter and final reflection: building a usable demonstration website that shows how weather support could later be integrated into CampusGo while focusing on personalization and practical student decision-making.

---

## Project Overview

This prototype combines a lightweight frontend and backend:

- **Frontend:** HTML, CSS, and JavaScript
- **Backend:** Node.js + Express
- **Database:** SQLite
- **Authentication:** JWT + bcrypt
- **Weather source:** OpenWeather API
- **Future integration direction:** Google Calendar sync placeholder and a path toward UWinSite Student / CampusGo integration

The current demo allows a user to:

- view campus weather by zone
- browse forecast information
- manually add classes to a schedule
- save schedules locally as a guest
- save schedules to the backend when logged in
- switch between list and timetable-style schedule views
- see placeholder personalized advice based on the saved schedule

---

## Why This Project Exists

CampusGo WeatherWise was designed as a SmartCampus-style add-on that could help students plan their day more effectively by connecting **where they need to be**, **when they need to be there**, and **what the weather will be like**. The submitted project description emphasizes real-time, location-based weather updates, campus-zone forecasts, practical guidance, and a modular integration into the existing CampusGo environment. The final reflection also explains that, because the team did not have direct access to the original CampusGo source code, the scope was refined into a realistic standalone prototype/demo that still preserves the main idea and future integration path. fileciteturn0file0 fileciteturn0file1

---

## What the Prototype Demonstrates

This version is a **working proof of concept**, not just a static mockup.

It demonstrates:

- a student-facing CampusGo-style interface
- local and backend-backed schedule persistence
- campus zones mapped to weather lookups
- login support with demo student accounts
- a future path for personalization and calendar-based schedule import

Example future scenario:

1. A student logs in to CampusGo.
2. The student allows CampusGo to access schedule information from a campus system such as **UWinSite Student**.
3. The system pulls course names, class times, and building locations.
4. CampusGo maps each building to a campus weather zone.
5. The system checks the weather for the student’s upcoming locations and times.
6. The app generates personalized guidance such as bringing a coat, packing an umbrella, or leaving earlier if the weather may affect travel between buildings.

That kind of personalized student support is consistent with both the original project description and the later reflection on making the system more meaningful through schedule-based personalization. fileciteturn0file0 fileciteturn0file1

---

## Main Features in This Codebase

### 1. Campus weather by zone
The backend exposes weather and forecast endpoints for predefined campus zones:

- Main Campus
- Downtown Campus
- Human Kinetics / Toldo Lancer Centre

### 2. Student login
The backend supports login and registration using JWT authentication.

### 3. Guest schedule mode
If a user is not logged in, classes are stored in the browser using `localStorage`.

### 4. Logged-in schedule mode
If a user logs in, their schedule is stored in SQLite through the backend API.

### 5. Schedule list and timetable view
Users can switch between a simple list view and a weekly table-style schedule view.

### 6. Placeholder personalization
The weather page includes personalized advice placeholders to demonstrate the future direction of schedule-aware weather messaging.

### 7. Google Calendar sync placeholder
A Google sign-in / token flow is partially prepared in the frontend as a future extension point, although the actual calendar import logic is not yet implemented.

---

## Tech Stack

### Frontend
- HTML
- CSS
- Vanilla JavaScript
- Google Identity Services script (for future calendar sync)

### Backend
- Node.js
- Express
- CORS
- dotenv
- bcryptjs
- jsonwebtoken
- sqlite3
- nodemon (development)

---

## Folder Structure

```text
campus_go/
├── backend/
│   ├── db/
│   │   ├── scheduleRepo.js
│   │   ├── sqlite.js
│   │   └── userRepo.js
│   ├── middleware/
│   │   └── auth.js
│   ├── public/
│   │   ├── app.js
│   │   ├── index.html
│   │   └── styles.css
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── scheduleRoutes.js
│   ├── services/
│   │   ├── weatherService.js
│   │   └── zoneService.js
│   ├── utils/
│   │   └── cache.js
│   ├── .env
│   ├── package.json
│   └── server.js
└── package-lock.json
```

---

## How the System Works

### Frontend flow
The frontend is served from `backend/public/`.

Main files:
- `index.html` → app layout and views
- `styles.css` → app styling
- `app.js` → navigation, auth handling, schedule handling, weather loading, rendering, and placeholder Google sync logic

### Backend flow
The backend entry point is `backend/server.js`.

It does the following:
- loads environment variables
- starts the Express app
- initializes SQLite
- mounts auth and schedule routes
- serves the frontend
- provides health, zone, weather, and forecast endpoints

### Database flow
SQLite stores:
- user accounts
- schedule entries for logged-in users

### Weather flow
When the frontend requests weather for a selected zone:
- the backend validates the zone
- coordinates are taken from `zoneService.js`
- weather data is fetched from OpenWeather
- the response is normalized for frontend use
- results are cached temporarily in memory

---

## Mock Data and Future Integration Direction

A major theme of this project is using mock or seeded data to demonstrate a realistic future system.

### Current mock / prototype elements

#### Hardcoded campus zones
The current code contains a small fixed zone list for weather lookup.

#### Seeded demo students
The SQLite setup seeds demo student accounts so login can be demonstrated without needing a real university authentication system.

#### Guest schedule storage
Guest users save schedules in `localStorage`, which helps simulate a working student experience even before full backend integration.

#### Placeholder personalized advice
The frontend currently shows sample schedule-based advice to demonstrate what a future intelligent recommendation layer could look like.

#### Google Calendar sync placeholder
The frontend includes a prepared Google token flow, but the real calendar import is not yet implemented.

### Future backend possibilities
These areas could later be expanded to support:

- UWinSite Student class import
- CampusGo integration
- real building-to-zone mapping
- dynamic weather-aware recommendations
- full calendar sync
- more advanced CRUD operations for classes/events
- notifications for severe weather

This future direction aligns with the project charter, which highlights modular integration, localized weather information, alerts, and schedule-aware practicality, and with the final reflection, which notes that the demo was intentionally shaped to tell a complete system story rather than only show isolated UI pieces. fileciteturn0file0 fileciteturn0file1

---

## Demo Accounts

The backend seeds these default student accounts on first run:

| Email | Password |
|---|---|
| `student1@uwindsor.ca` | `Password123` |
| `student2@uwindsor.ca` | `Password123` |
| `student3@uwindsor.ca` | `Password123` |

> Note: the **login UI label says “Student Account”**, but the backend login route expects an **email address**.

---

## Setup Instructions

## 1. Prerequisites
Make sure you have the following installed:

- **Node.js 18+** (recommended)
- **npm**
- internet connection for OpenWeather API calls and Google script loading

You do **not** need a separate database server because this project uses SQLite.

---

## 2. Extract or clone the project
If using the provided zip:

1. Extract the zip folder.
2. Open a terminal or command prompt.
3. Navigate into the backend folder.

Example:

```bash
cd campus_go/backend
```

---

## 3. Install dependencies
If `node_modules` is missing or you want a clean install, run:

```bash
npm install
```

If `node_modules` is already included in the folder, the project may still run without reinstalling, but a fresh `npm install` is recommended for reliability.

---

## 4. Fix the `.env` file before running
The included `.env` in this zip contains a **merge conflict marker**, so you should clean it first.

Replace the contents of `backend/.env` with something like this:

```env
OPENWEATHER_API_KEY=your_openweather_api_key_here
PORT=3000
JWT_SECRET=replace_this_with_a_strong_secret
```

### Important notes
- `OPENWEATHER_API_KEY` is required for `/api/weather` and `/api/forecast`.
- `JWT_SECRET` is required for login/session token generation.
- `PORT=3000` matches the current backend default.

> If `JWT_SECRET` is missing, login and protected routes will not work correctly.

---

## 5. Start the backend server
Run:

```bash
npm start
```

For development with auto-restart:

```bash
npm run dev
```

If everything starts correctly, you should see a message similar to:

```text
✅ SQLite DB opened: ...
✅ Seeded default student account: student1@uwindsor.ca
✅ Server running at http://localhost:3000
```

---

## 6. Open the website
After the backend is running, open your browser and go to:

```text
http://localhost:3000
```

Because Express serves the frontend from the `public` folder, you do **not** need a separate frontend server.

---

## 7. Test the app
Suggested test flow:

### Guest mode
1. Open the app.
2. Do not log in.
3. Add a class manually.
4. Switch between list and timetable view.
5. Refresh the page.
6. Confirm the schedule is still stored locally.

### Logged-in mode
1. Log in with one of the demo accounts.
2. Add classes.
3. Refresh the page.
4. Confirm the schedule is now loaded from the backend database.

### Weather mode
1. Go to the weather page.
2. Change the zone.
3. Confirm current weather and forecast load correctly.

---

## API Endpoints

### Health check
```http
GET /api/health
```

### Zones
```http
GET /api/zones
```

### Current weather
```http
GET /api/weather?zone=main
```

### Forecast
```http
GET /api/forecast?zone=main
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "student1@uwindsor.ca",
  "password": "Password123"
}
```

### Register
```http
POST /api/auth/register
Content-Type: application/json
```

### Current authenticated user
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Load saved schedule
```http
GET /api/schedule
Authorization: Bearer <token>
```

### Save full schedule
```http
POST /api/schedule
Authorization: Bearer <token>
Content-Type: application/json
```

---

## Example User Story

A future production version of this project could work like this:

A student signs in to CampusGo and gives permission for the app to access their schedule data from UWinSite Student. CampusGo then pulls the student’s courses, times, and building locations. Each building is matched to a campus weather zone. Based on the student’s schedule, the system checks weather conditions for the specific times and places where the student will be on campus. Instead of only showing generic weather, the app gives practical guidance such as bringing a coat for an evening class, packing an umbrella for an afternoon class downtown, or leaving earlier if severe weather may affect travel between buildings.

This type of scenario reflects the intended student-centered value of the project as described in the project documents. fileciteturn0file0 fileciteturn0file1

---

## Known Limitations

This prototype is intentionally lightweight and still has some unfinished areas:

- the login UI wording should be updated to reflect email-based login more clearly
- the included `.env` file must be cleaned before use
- Google Calendar sync is only a placeholder
- personalized advice is not yet truly generated from schedule + forecast logic
- zone data is hardcoded instead of database-driven
- some views such as buildings/map/categories are still placeholder pages
- severe weather notifications are not yet implemented

---

## Troubleshooting

### Problem: weather does not load
Possible causes:
- missing or invalid `OPENWEATHER_API_KEY`
- no internet connection
- API rate limit or external weather API issue

### Problem: login fails even with demo credentials
Check:
- `JWT_SECRET` exists in `.env`
- you are using the full email address, not just `student1`
- the server was restarted after editing `.env`

### Problem: app will not start
Check:
- dependencies installed with `npm install`
- `.env` no longer contains merge conflict markers
- you are running the command inside `backend/`

### Problem: Google sync does not import classes
This is expected in the current prototype. The button currently demonstrates a future integration point only.

---

## Future Improvements

Possible next steps include:

- replacing hardcoded zones with database-backed campus location data
- importing class schedules from UWinSite Student or Google Calendar
- generating truly personalized advice from class time, campus zone, and forecast data
- supporting push notifications for snow, rain, and severe weather
- adding building search and more detailed campus map integration
- improving admin/setup tooling for campus configuration

These future directions are consistent with the original project objectives around modular integration, localized weather support, alerts, and student usability. fileciteturn0file0

---

## Team / Context

Project title used in the course documents:

**SmartCampus -- Better Students' Life on Campus: CampusGo WeatherWise** fileciteturn0file0

The project reflection emphasizes that the most important accomplishment was turning the original idea into a usable standalone demonstration website with a realistic future implementation path. fileciteturn0file1

---

## License / Academic Note

This repository belongs to our COMP-4990 course project prototype / demo. Any integration with CampusGo would need the CampusGo team agrees on licensing, API keys, and student data handling follow appropriate privacy and security requirements.
