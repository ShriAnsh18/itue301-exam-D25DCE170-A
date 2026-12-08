<!-- Paste these sections into README.md, replacing the Task 3 / backend / MongoDB placeholders -->

## Run the backend
```
cd server
npm install
cp .env.example .env      # on Windows: copy .env.example .env  (then edit it)
npm run seed              # optional: demo doctors + demo logins
npm start                 # same as: node server.js   (API on http://localhost:5000)
```
`server/.env` needs `MONGO_URI`, `JWT_SECRET` and `PORT`. The real `.env` is never committed; `.env.example` is.

Demo logins created by `npm run seed`:
- doctor: `doctor@medislot.com` / `Doctor@123`
- patient: `patient@medislot.com` / `Patient@123`

To point the frontend at this server, set `VITE_USE_MOCK=false` in `client/.env`.

## MongoDB setup
1. Install MongoDB Community and start it, or create a free Atlas cluster.
2. Local URI: `MONGO_URI=mongodb://127.0.0.1:27017/medislot`. Atlas: use the `mongodb+srv://...` string from "Connect", with your user and password.
3. Collections are created automatically with these exact names: `User`, `Doctor`, `Appointment`.
4. A doctor account is just a `User` with `role: 'doctor'`. Register always creates a patient, so `npm run seed` (or editing the role in MongoDB) makes the doctor.

## Task 3: REST API

Base path `/api/v1`. Errors are always `{ "success": false, "message": "..." }`.

| Method | Endpoint | Access | Success | Errors |
|---|---|---|---|---|
| POST | /auth/register | Public | 201 | 400, 409 |
| POST | /auth/login | Public | 200 | 400, 401 |
| GET | /doctors | Public | 200 | 500 |
| PATCH | /doctors/:id | Doctor | 200 | 400, 401, 403, 404 |
| POST | /appointments | Patient | 201 | 400, 401, 403, 404, 409 |
| GET | /appointments/my | Patient | 200 | 401, 403 |
| PATCH | /appointments/:id/cancel | Owner only | 200 | 401, 403, 404, 409 |
| PATCH | /appointments/:id/status | Doctor | 200 | 401, 403, 404, 409 |

Middleware (each in `server/middleware/`): `requestLogger` (global), `authGuard`, `authorize(...roles)`, `validateAppointment`, plus a 404 handler and a global error handler registered last.

### Richardson Maturity Model: Level 2
The API models resources with their own URLs (`/doctors`, `/appointments`) and uses HTTP verbs and status codes (201, 401, 403, 409) correctly, which is Level 2.
It is not Level 3 because responses carry no hypermedia links (HATEOAS) telling the client what it can do next.
