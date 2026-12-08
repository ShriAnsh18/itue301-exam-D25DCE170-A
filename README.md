# MediSlot (itue301-exam-D25DCE170-A)

Clinic appointment platform: patients book and track appointments, doctors move patients through the visit.
Stack: React (Vite) + Express.js + MongoDB (Mongoose).

## Run the frontend
```
cd client
npm install
cp .env.example .env     # on Windows: copy .env.example .env
npm run dev              # http://localhost:5173
```
`client/.env`:
- `VITE_API_URL` base URL of the Express server, e.g. `http://localhost:5000`
- `VITE_USE_MOCK` `true` runs on built-in mock data, `false` calls the real API

## Run the backend
_(fill in after Task 3: `cd server`, `npm install`, copy `.env.example` to `.env`, `npm start` or `node server.js`)_

## MongoDB setup
_(fill in after Task 3: local MongoDB or Atlas, and the `MONGO_URI` value format)_

## Task 2: Lazy loading measurements

`npm run build` in `client/`, main JS bundle (`dist/assets/index-*.js`):

| Build | Main JS bundle | Gzip | Separate DoctorPanel chunk |
|---|---|---|---|
| Before lazy loading (static `import DoctorPanel`) | 174.75 kB | 56.69 kB | No |
| After lazy loading (`React.lazy` + `Suspense`) | 175.61 kB | 57.11 kB | Yes, `DoctorPanel-*.js` 0.29 kB |

Screenshots (in `/screenshots`):
1. `build-output.png`: build output showing the separate `DoctorPanel` chunk
2. `network-slow3g.png`: DevTools Network tab (Slow 3G) showing `DoctorPanel-*.js` is requested only when `/doctor` is opened

### Analysis
The main bundle did not shrink. It grew by about 0.9 kB because the DoctorPanel is currently only a heading and a placeholder (0.29 kB), so there is almost nothing to move out, and `React.lazy` adds a small amount of loader code. The benefit is that the panel code is no longer in the initial download for patients, who never open `/doctor`. As the panel grows (tables, status forms), the saving in the main bundle grows with it, and patients never pay for that code.

## Task 3
_(API endpoints table)_

## Task 5
_(measurement tables and analysis)_
