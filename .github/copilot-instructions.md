## Quick orientation

This repo is a full-stack TaskLynk scaffold. The active backend lives in `server/` (Node + Express, ES modules). The frontend is a Create React App inside `client/`. There are also multiple skeleton variants (`tasklynk_skeleton*`) but the canonical app is at the repository root (`server/`, `client/`).

## Architecture (what to know fast)
- Backend: `server/` — Express app wired in `server/server.js`. Routes mount under `/api/*` (e.g. `/api/auth`, `/api/jobs`, `/api/files`).
- Database: Postgres (Supabase) via `pg` connection. `server/config/db.js` exposes a small wrapper that accepts the existing `pool.query(sql, params)` and `getConnection()` patterns so controllers can keep using the same calls. Use `DATABASE_URL` (Supabase) or PG_* env vars.
- ID/sequence pattern: `server/services/idGeneratorService.js` uses explicit DB transactions and a `sequences` table for safe incremental IDs (FOR UPDATE, commit/rollback). Treat these functions as critical for concurrency correctness.
- Auth: JWTs are issued by `server/utils/jwt.js` and enforced by `server/middleware/authMiddleware.js` (use `requireAuth` and `requireRole(...)`). Tokens come as `Authorization: Bearer <token>`.
- File uploads: `server/controllers/fileController.js` uses `multer` and stores files in `uploads/`. The server serves that folder statically (`/uploads`). `server/server.js` ensures the directory exists at startup.

## Common developer workflows / commands
- Start backend (dev): from `server/` run `npm run dev` (uses `nodemon server.js`). From repo root `npm run dev` is also wired to `server/server.js`.
- Start frontend (dev): from `client/` run `npm start` (CRA). The client `package.json` has `proxy: "http://localhost:5000"` so API calls to `/api/*` go to the local backend.
- Build frontend: `cd client && npm run build`.
- Initialize DB schema: `node server/scripts/init-db.js` — this creates Postgres-compatible tables and a default admin user. Ensure `DATABASE_URL` (or PGHOST/PGUSER/PGPASSWORD/PGDATABASE) points to your Supabase Postgres.

## Important environment variables
 - DATABASE_URL or PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE — connection to Supabase Postgres used by `server/config/db.js` and `server/scripts/init-db.js`.
- JWT_SECRET, JWT_EXPIRES_IN — used by `server/utils/jwt.js`.
- PORT — server port (defaults to 5000).
- AUTO_APPROVE_ADMINS, AUTO_APPROVE_USERS, REGISTRATION_LIMIT — affect `user` registration flow in `server/controllers/userController.js`.

## Patterns & conventions (concrete examples)
- Direct SQL with parameterized queries: see `server/controllers/authController.js` (SELECT by email), `server/controllers/jobController.js` (dynamic WHERE assembly for filters), and `server/controllers/userController.js` (INSERT/UPDATE patterns). Always use `?` param placeholders.
- Transactions for sequences: `server/services/idGeneratorService.js` acquires a connection, `beginTransaction()`, `SELECT ... FOR UPDATE`, then `UPDATE` and `commit()` — follow this exact pattern when manipulating the `sequences` table.
- Role & status values: `role` ∈ {`admin`, `freelancer`, `client`} and `status` ∈ {`pending`, `approved`, `suspended`, `removed`} — many controllers rely on these exact strings.
- Auth middleware: secure endpoints use `requireAuth` (adds `req.user`) and `requireRole('client','admin')` as needed (see `server/routes/jobRoutes.js`). Respect `req.user` shape from `signJwt` (contains `user_id`, `role`, `name`, `email`).
- File uploads: route uses `upload.single('file')` and controller expects `req.file` plus `job_id`/`uploader_id` in body; uploaded files are referenced by `url` fields set to `/uploads/<filename>`.

## Integration points & external dependencies
- External services are minimal: Supabase/Postgres (connect via `DATABASE_URL`), JWT, Multer for uploads. No payment gateway or external cloud storage is present in this code (some skeleton/subprojects include cloud config, but not in the active `server/`).
- Database initialization script: `server/scripts/init-db.js` — run this after setting DB env vars to seed tables and an admin user.

## Where to look for the implementation details
- App entry/backbone: `server/server.js`
- DB pool: `server/config/db.js`
- Auth: `server/utils/jwt.js`, `server/middleware/authMiddleware.js`, `server/controllers/authController.js`
- User flows & approvals: `server/controllers/userController.js`
- Job flows: `server/controllers/jobController.js`, `server/routes/jobRoutes.js`
- File uploads: `server/controllers/fileController.js`, `server/routes/fileRoutes.js`
- ID generation / sequences: `server/services/idGeneratorService.js`
- DB schema & seed: `server/scripts/init-db.js`

## What I (the AI) should avoid or confirm before editing
- Do not change the sequences/transaction pattern — concurrency correctness depends on SELECT ... FOR UPDATE + transaction.
- When adding APIs, follow the existing `pool.query` param style and return consistent status codes and JSON shapes (see existing controllers).
- Confirm environment variable defaults before running `init-db.js` (script will create DB named by MYSQLDATABASE).

If any of the above sections are unclear or you'd like more examples (e.g., sample request/response bodies for specific endpoints), tell me which endpoints or areas to expand and I will update this file.
