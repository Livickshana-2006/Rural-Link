# RuralLink — Local-first rural employment intelligence platform

RuralLink is a three-tier React, Express and MySQL application for rural worker profiles, employer vacancies, applications, explainable job matching and workforce skill-demand signals.

## Current implementation scope
- Worker and employer self-registration; administrator provisioned by database initialization.
- JWT authentication, bcrypt password hashing, role-based API access, request validation and rate limiting on authentication.
- Worker profile and skills management; employer vacancy create/read/update/delete.
- Job search, application submission and employer application-status management.
- Explainable matching score: skill overlap 60%, location 25%, education 10%, experience 5%.
- Admin workforce dashboard, worker directory and job-demand vs profile-supply skill signals.
- Admin-only offline batch synchronization endpoint with idempotent client IDs.
- Local-first setup; no AWS resources are created.

The matching and workforce-intelligence features are transparent rule-based MVP algorithms, not a trained ML model. The offline sync API accepts records from a community terminal integration, but does not itself implement ESP32 firmware, local terminal storage, IVR telephony or SMS gateway connectivity.

## Requirements
- Windows 10/11
- Node.js 20 LTS or newer supported LTS
- MySQL Server 8.0+
- VS Code recommended

## Configure MySQL once
Copy `backend/.env.example` to `backend/.env`. Edit only this file for backend DB settings:
`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`.
Set `JWT_SECRET` to a random string of at least 32 characters. Change `ADMIN_PASSWORD` before first initialization. Frontend has only `VITE_API_URL`.

## Install and run
Open PowerShell in `RuralLink/backend`:
```powershell
Copy-Item .env.example .env
notepad .env
npm install
npm run db:init
npm run dev
```
Keep backend running. Open a second PowerShell in `RuralLink/frontend`:
```powershell
Copy-Item .env.example .env
npm install
npm run dev
```
Open http://localhost:5173. API health: http://localhost:5000/api/health.

## Initial administrator
Email: value of `ADMIN_EMAIL` in backend/.env (default `admin@rurallink.local`)
Password: value of `ADMIN_PASSWORD` in backend/.env (default `ChangeMe123!`)
If the admin already exists, initialization does not reset its password.

## API overview
- `POST /api/auth/register` — worker/employer registration
- `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/dashboard`
- `GET/PUT /api/workers/me`, `GET /api/workers`, `GET /api/workers/recommendations`
- `GET /api/jobs`, `POST /api/jobs`, `GET /api/jobs/mine`, `PUT/DELETE /api/jobs/:id`
- `POST /api/jobs/:jobId/apply`
- `GET /api/applications/mine`, `GET /api/applications/employer`, `PATCH /api/applications/:id`
- `POST /api/offline/sync` (admin)
- `GET /api/intelligence/skill-gaps` (admin)

Protected API calls require `Authorization: Bearer <token>`.

## Security and operational notes
- Never commit `.env` files. Never use the default administrator password beyond local evaluation.
- Passwords are hashed with bcrypt. JWT signing secret is backend-only.
- This is a student project MVP. Before public production use, add HTTPS, stronger audit coverage, consent/privacy workflows, abuse controls, admin management UI, formal migrations, backups, monitoring, accessibility testing and security review.
