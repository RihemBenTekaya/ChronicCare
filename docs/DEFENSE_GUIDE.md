# Oral defense guide (15 / 20 points)

The jury asks you to explain **every line** and may ask for a live change. Read the code once with this guide beside it.

## 1. One request, end to end
Patient saves a glucose value of 1.8:

1. `MeasurementForm` (controlled form) calls `measurementService.create` → `api.post('/measurements')`.
2. Axios **request interceptor** (`frontend/src/services/api.js`) adds `Authorization: Bearer <token>`.
3. Express: `routes/measurementRoutes.js` → `protect` → `restrictTo('user')` → `createMeasurement`.
4. `protect` (`middlewares/auth.js`): reads the header, `jwt.verify` with `JWT_SECRET`, loads the user, puts it in `req.user`.
5. `createMeasurement`: `parseMeasurement` validates type/value/date; loads the patient's profile;
   `isAbnormal(type, value, profile)` compares with custom or default thresholds; `Measurement.create`.
   The patient id comes from `req.user`, never from the body.
6. Answer `201` + JSON. Errors are thrown as `HttpError` and turned into JSON by `errorHandler`.
7. Front-end: `onCreated` → `useFetch.reload()` refreshes the list and the chart.

## 2. Back-end concepts you must be able to explain
| Question | Where | Answer in one sentence |
|---|---|---|
| Why is the password never stored in clear? | `models/User.js` `pre('save')` | bcrypt hashes it with a salt (10 rounds); only the hash is stored, `select:false` hides it from queries. |
| How does login work? | `authController.login` | Find user with `+password`, `bcrypt.compare`, sign a JWT `{id}` with the secret, same error for unknown email / wrong password. |
| What is a JWT? | `signToken`, `protect` | A signed token (header.payload.signature). The server trusts it only if the signature checks and it has not expired. It is not encrypted. |
| `protect` vs `restrictTo` | `middlewares/auth.js` | `protect` = who are you (authentication). `restrictTo` = are you allowed (authorization, role). |
| Why `asyncHandler`? | `utils/asyncHandler.js` | Express 4 does not catch rejected promises, the wrapper sends them to `next(err)`. |
| What does `populate()` do? | `programController`, `patientController`, `noteController` | Replaces stored ObjectIds by the referenced documents (a second query done by Mongoose). |
| How is the N↔N modelled? | `models/CareProgram.js` | Two arrays of ObjectIds with `ref: 'User'`; `$addToSet` joins without duplicates, `$pull` leaves. |
| How is the 1:1 guaranteed? | `models/PatientProfile.js` | `user` has `unique: true`. |
| Where is the alert computed? | `utils/thresholds.js`, `measurementController` | At save time on the server; recomputed for all measurements when thresholds change (`bulkWrite`). |
| How is the risk level computed? | `utils/thresholds.js`, `patientController.listPatients` | Abnormal values in the last 7 days: 0 normal, 1–2 warning, 3+ high. Not stored. |
| Why can't a doctor read any patient? | `utils/access.js` | `CareProgram.exists({doctors, patients})`: they must share a program. |
| Why can't someone register as admin? | `authController.register` | `role: 'admin'` requires `DOCTOR_INVITE_CODE`. |
| Status codes used | controllers | 200, 201 created, 204 deleted, 400 validation, 401 no/invalid token, 403 forbidden, 404, 409 duplicate. |

## 3. Front-end concepts
| Question | Where |
|---|---|
| Global state | `context/AuthContext.jsx` (Context API: user, loading, login, register, logout) |
| Session persistence | token in `localStorage`; on startup `me()` restores the user; `loading` avoids a wrong redirect |
| Interceptors | `services/api.js`: request adds the token, response calls `logout` on a 401 (not for login/register calls) |
| Nested routes + layout | `routes/routes.jsx` + `layouts/RootLayout.jsx` (`Outlet`) |
| Protected routes by role | `routes/ProtectedRoute.jsx` (layout route, `Navigate`, `state.from` to return after login) |
| Dynamic param | `useParams` in `PatientDetail` (`/doctor/patients/:id`) |
| Custom hook | `hooks/useFetch.js` (loading/error/data, cancellation flag, silent reload) |
| Controlled forms | `MeasurementForm`, `Login`, `Register`, `ThresholdsEditor` |
| Conditional rendering | `Navbar` per role, loading/error/empty states in every page, doctor-only controls in `ProgramCard` |
| `useMemo` | dashboard counters and filtered rows, chart data |
| Reusable components | `MeasurementChart`, `MeasurementTable`, `NotesPanel`, `RiskBadge`, `ProgramCard` |

## 4. Live modifications the jury may ask (and how)
- **Add a measurement type (e.g. weight)**: `backend/config/constants.js` (add to `DEFAULT_THRESHOLDS`, `VALID_RANGES`, `UNITS`),
  `frontend/src/constants.js` (`TYPES`, `TYPE_LABELS`, `UNITS`). The rest adapts.
- **Change the risk rule**: `riskLevel` in `backend/utils/thresholds.js` and `riskFromCount` in `frontend/src/utils/helpers.js`.
- **Change the 7-day window**: `since` in `patientController.listPatients` and `countAbnormalSince` calls.
- **Add a field to a model** (e.g. `phone` in PatientProfile): schema, controller update, form.
- **New protected route**: controller function, route with `protect` (+ `restrictTo`), service function, page, entry in `routes.jsx`.
- **Token lifetime**: `JWT_EXPIRES_IN`.

## 5. Honest limits (say them before the jury does)
- Default thresholds are demo values, not medical advice.
- No push/email alerts: the alert is a flag visible on the dashboard.
- The token is kept in `localStorage` (simple, but exposed to XSS; httpOnly cookies would be the hardened option).
- No automated tests in the repository; no rate limiting on login.
- Dashboard statistics are computed in JavaScript from the patients' measurements, fine at this size; an aggregation pipeline would scale better.

## 6. Report: screenshots to take
Landing, register, patient dashboard (chart with a red point), add-measurement alert, history with a doctor note, programs,
doctor dashboard (filter high risk), patient detail with thresholds editor, Atlas collections, Render and Vercel dashboards.
