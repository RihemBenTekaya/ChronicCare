# ChronicCare — remote monitoring of chronic diseases (MERN)

**Problem.** Patients with diabetes, hypertension or chronic kidney disease see their doctor every 2–3 months.
Between two consultations nobody notices a deterioration, and patients often travel far for nothing.

**Solution.** The patient records glucose and blood pressure at home. The server flags values outside the
patient's thresholds automatically. The doctor follows patients on a dashboard (risk level, curves), adjusts
thresholds and leaves notes on measurements.

| Layer | Stack |
|---|---|
| Database | MongoDB Community Server locally / Atlas for deployment + Mongoose — 5 models, 1:1, 1:N and N↔N with `populate()` |
| API | Node.js, Express, JWT, bcrypt — `routes/ controllers/ models/ middlewares/` |
| Front-end | React 18 (Vite), React Router (nested routes), Context API, Axios + interceptors, Recharts |
| Cloud | Atlas + Render (API) + Vercel (front-end) |

```
backend/    Express API            (see backend/README.md: endpoints, rules, structure)
frontend/   React application
docs/       DEFENSE_GUIDE.md (oral preparation), DEPLOYMENT.md (step by step)
```

## Run locally

MongoDB Compass is a database client, not the database server. Start a local MongoDB
Community Server first, then use Compass to inspect the `chronic_care` database.

```powershell
# 1) API
Set-Location backend
npm ci
Copy-Item .env.example .env # configure MONGO_URI, JWT_SECRET, DOCTOR_INVITE_CODE
npm run dev                 # http://localhost:5000

# 2) Front-end (second terminal)
Set-Location frontend
npm ci
Copy-Item .env.example .env # VITE_API_URL=http://localhost:5000/api
npm run dev                 # http://localhost:5173
```

Create patient accounts from the app's registration page. To register a doctor, enter the
`DOCTOR_INVITE_CODE` configured in `backend/.env`. The API stores new accounts and records
in MongoDB; it does not preload sample users or measurements.

## Features

**Patient**: register/login, add measurements (glucose, systolic pressure), evolution chart with threshold lines and red
abnormal points, history with filter, edit/delete, read doctor notes, join care programs, edit profile.

**Doctor** (registers with an invite code): dashboard of his patients with risk level (normal / warning / high),
counters used as filters, search; patient page with chart, history, notes (add/edit/delete), per-patient thresholds
(past measurements are re-evaluated); create/edit/delete care programs.

**Security**: bcrypt hashes, JWT, `protect` + `restrictTo` middlewares, ownership checks (a patient only touches his data,
a doctor only sees patients of his programs), validated input, central error handler.

## What was verified

- API connected to the local MongoDB Community Server; health and metadata endpoints respond successfully.
- Front-end production build passes and the landing page opens locally.
- Not done: full registration and patient/doctor journeys in a browser, and cloud deployment (requires your accounts).
