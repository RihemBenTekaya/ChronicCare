# Chronic Care API — remote monitoring of chronic diseases

REST API (Node.js, Express, MongoDB/Mongoose, JWT) for the MERN project.
A **patient** records glucose and blood pressure; the server flags abnormal values automatically;
the **doctor** follows his patients on a dashboard (risk level), adjusts thresholds and writes notes.

## Run locally

```powershell
npm ci
Copy-Item .env.example .env # then edit MONGO_URI, JWT_SECRET, DOCTOR_INVITE_CODE
npm run dev               # http://localhost:5000
```

MongoDB Compass is a client; a local MongoDB Community Server must be running separately.
New users register through the app and are saved to the database configured by `MONGO_URI`.

## Environment variables

| Variable | Purpose |
|---|---|
| `PORT` | Server port (Render sets it automatically) |
| `MONGO_URI` | MongoDB / Atlas connection string |
| `JWT_SECRET` | Secret used to sign tokens (long random string) |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |
| `CLIENT_URL` | Allowed front-end origin(s) for CORS, comma separated |
| `DOCTOR_INVITE_CODE` | Code required to register as doctor (`role: "admin"`) |

## Data model (5 models)

- **User** — name, email, password (bcrypt hash), role `admin` (doctor) | `user` (patient)
- **PatientProfile** — 1:1 with User: pathology, birthDate, custom thresholds
- **CareProgram** — N↔N: `doctors: [User]`, `patients: [User]` (loaded with `.populate()`)
- **Measurement** — 1:N from a patient: type (`glucose` | `systolic`), value, measuredAt, `isAbnormal`
- **DoctorNote** — 1:N from a measurement: doctor, content

## Business rules

- `isAbnormal` is computed **by the server** when a measurement is saved: value < min or > max, using the patient's custom threshold if the doctor defined one, otherwise the default (`config/constants.js`). Defaults are demo values, not medical advice.
- When a doctor changes thresholds, all the patient's existing measurements are re-evaluated.
- **Risk level** (computed, not stored) = abnormal measurements in the last 7 days: 0 → `normal`, 1–2 → `warning`, 3+ → `high`.
- A doctor can only see patients who share a care program with him. A patient only sees his own data, and only the *number* of patients in a program.
- Anyone can register as patient. Registering as doctor requires `DOCTOR_INVITE_CODE`.

## Endpoints

`Bearer <token>` is required everywhere except `/api/meta`, `register` and `login`.

| Method & route | Access | Description |
|---|---|---|
| `GET /api/meta` | public | Types, units, default thresholds, pathologies |
| `POST /api/auth/register` | public | Create account (+ profile for patients) → 201 |
| `POST /api/auth/login` | public | Returns `{ token, user }` |
| `GET /api/auth/me` | logged in | Current user (restore session) |
| `GET/PUT /api/profile/me` | patient | Own profile (pathology, birthDate) |
| `POST /api/measurements` | patient | `{ type, value, measuredAt? }` → 201 |
| `GET /api/measurements/me?type=&from=&to=` | patient | Own measurements, oldest first |
| `PUT/DELETE /api/measurements/:id` | patient (owner) | Edit value/date, delete |
| `GET /api/measurements/:id/notes` | owner or his doctor | Doctor notes of a measurement |
| `GET /api/patients?risk=` | doctor | Dashboard: patients + risk level |
| `GET /api/patients/:id` | doctor | Patient profile + effective thresholds |
| `GET /api/patients/:id/measurements` | doctor | Measurements (same filters) |
| `PUT /api/patients/:id/thresholds` | doctor | `{ glucose: {min,max}, systolic: null }` (null = default) |
| `GET /api/programs`, `GET /api/programs/:id` | logged in | Programs (populated doctors) |
| `POST /api/programs` | doctor | Create program |
| `PUT/DELETE /api/programs/:id` | doctor of the program | Update / delete |
| `POST /api/programs/:id/join`, `/leave` | logged in | Join/leave as patient or as doctor |
| `POST /api/notes` | doctor | `{ measurementId, content }` |
| `PUT/DELETE /api/notes/:id` | author | Edit / delete own note |

Status codes: 200, 201, 204, 400 (validation), 401 (no/invalid token), 403 (wrong role / not your data), 404, 409 (duplicate).

## Code structure

```
server.js            starts the server (DB connection, then listen)
app.js               Express app: CORS, JSON, routes, 404, error handler
config/              db connection + medical constants
models/              the 5 Mongoose schemas
middlewares/         auth.js (protect, restrictTo), errorHandler, notFound
controllers/         business logic (one file per resource)
routes/              URL → controller mapping + protection per route
utils/               thresholds, input validation, access rules, asyncHandler, HttpError
```

Request flow: `route → protect (JWT) → restrictTo (role) → controller → Mongoose → JSON`.
Any thrown `HttpError` / Mongoose error goes to `errorHandler`, which turns it into a status code + `{ message }`.

## Deployment

1. **MongoDB Atlas**: create a free M0 cluster, a database user, allow network access (`0.0.0.0/0` for Render), copy the connection string into `MONGO_URI`.
2. **Render** (Web Service, root = this folder): build `npm install`, start `npm start`. Add all variables above in the dashboard (never in Git). Set `CLIENT_URL` to the Vercel URL.
3. **Vercel**: deploy the React app and point its API base URL variable to the Render URL.
4. Register accounts through the deployed app; no sample data is inserted automatically.
