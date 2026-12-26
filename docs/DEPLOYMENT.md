# Deployment checklist (Atlas → Render → Vercel)

Order matters: the front-end needs the API URL, and the API needs the front-end URL for CORS.

## 1. GitHub
1. Create a repository, commit regularly (the cahier grades the history).
2. Check that `.env` is NOT tracked: `git status` must not list it. Only `.env.example` files are committed.

## 2. MongoDB Atlas
1. Create a free **M0** cluster.
2. *Database Access*: create a user with a strong password.
3. *Network Access*: allow `0.0.0.0/0` (Render IPs change).
4. *Connect → Drivers*: copy the connection string, put the database name in it:
   `mongodb+srv://USER:PASSWORD@cluster.mongodb.net/chronic_care?retryWrites=true&w=majority`
5. Set this value as `MONGO_URI` in Render. No sample accounts or records are preloaded; create accounts through the app.

## 3. Render (API)
1. New → **Web Service**, connect the repo, **Root Directory = `backend`**.
2. Build command `npm install`, start command `npm start`.
3. Environment variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET` (random 48+ bytes),
   `JWT_EXPIRES_IN=7d`, `DOCTOR_INVITE_CODE`, and `CLIENT_URL` (fill it after step 4).
4. Deploy, then open `https://YOUR-API.onrender.com/` : it must answer `{"status":"ok",...}`.
   The free plan sleeps after inactivity: the first request can take ~30 s, open it before the demo.

## 4. Vercel (front-end)
1. Import the repo, **Root Directory = `frontend`**, framework Vite.
2. Environment variable `VITE_API_URL=https://YOUR-API.onrender.com/api`.
3. Deploy. `vercel.json` already contains the rewrite that makes page refreshes on `/patient`, `/doctor/...` work.

## 5. Close the loop
Back on Render set `CLIENT_URL=https://YOUR-APP.vercel.app` (no trailing slash) and redeploy the API.
Then test online: register a patient, add a measurement, log in as doctor (register with the invite code).

## Common problems
| Symptom | Cause |
|---|---|
| Network error / CORS error in the browser console | `CLIENT_URL` on Render does not exactly match the Vercel URL |
| Login works locally, 500 online | `MONGO_URI` wrong, or Atlas network access not open |
| 404 when refreshing a page on Vercel | `vercel.json` missing from `frontend/` |
| API very slow on first call | Render free plan waking up |
