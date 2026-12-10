# SkillExchange V2.1

HTML/CSS/JavaScript, Express and MySQL. Express serves both the web interface and API from one origin.

## Run locally

1. Install Node.js 22+ and MySQL 8+. Create a **new empty** database named `skillexchange_db` and a database user with access to it. Do not reuse the original exposed password.
2. Copy `.env.example` to `.env` (`copy .env.example .env` on Windows, `cp .env.example .env` on Linux/macOS). Fill in the MySQL credentials.
3. From the project root run:

```sh
npm install
npm run seed
npm test
npm start
```

4. Open http://localhost:5000. Register your own account (password at least 12 characters). Go to Planning, select a future slot, book it and open My bookings. Refresh to verify persistence. Try the same slot from a second account; it should no longer be available.

The seed command creates tables and adds the eight original placeholder tutors and eight weeks of sample availability in UTC. It can be rerun to extend availability. Sample tutors cannot log in. Existing databases require a separate migration: `CREATE TABLE IF NOT EXISTS` does not upgrade old tables. Back up existing data; do not delete it.

## Deploy (generic Node hosting / Railway-style service)

- Push this project to GitHub, excluding `.env` and `node_modules`. If using the old repository, remove tracked `Database/db_credentials.env` and rotate the old password; old commits may still contain secrets. This archive excludes the original `.git` directory deliberately.
- Provision a MySQL 8 database and a Node service from the repository root. Set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and `NODE_ENV=production` in the hosting dashboard. Set `DB_SSL=true` if your database provider requires TLS with a trusted CA. Use the private database network where available.
- Install with `npm install`, run `npm run seed` once against the new database using a trusted service shell or initialization job, and start with `npm start`. The server binds to `0.0.0.0` and respects `PORT`. A Dockerfile is also supplied.
- Enable HTTPS (production login cookies require HTTPS). Set health check to `/api/health`. Confirm the platform uses one trusted reverse proxy; adjust Express trust proxy if your topology differs.
- Commit the generated `package-lock.json` after the first successful install and use `npm ci` for reproducible builds afterward. Run `npm audit` and review results.

## Scope and limitations

Registration/login/logout, private account/transaction reads, database-backed tutors/skills/availability, persistent bookings, atomic same-slot booking protection, and booking history are implemented. The original styles and main interface are retained. The unrelated watch placeholders were replaced. Credits are read from the ledger; automatic settlement, tutoring management, cancellation, password recovery, email verification, and prevention of overlapping bookings across different slots are not implemented. Tutor/availability management currently requires database administration. The demo data is synthetic; remove it before using real data. The account trend chart was removed rather than display fake values. Times are UTC. This is a university-project deployment candidate, not an audited production service.

## Verification

`node --test` (2 security unit tests) and `node --check` on all JavaScript files passed in the editing environment. npm registry access was unavailable (DNS failure), so dependencies and a lockfile could not be installed/generated. Live MySQL, HTTP integration, browser layout and hosted deployment are unverified. Run the above smoke test locally before publishing. Verify unauthorized `/api/me`, `/api/transactions`, `/api/bookings` return 401; confirm another account cannot view your bookings; verify a simultaneous booking yields one success and one conflict. Do not expose real personal data until those checks pass.
