# SkillExchange V2.2 — merged update

The existing Railway-compatible backend and frontend are the base. New login and registration design, date of birth, profile drawer, and 50-credit welcome bonus are integrated with server-side sessions. Existing users retain their passwords, account numbers, balances and bookings. No bonus is retroactively applied. The existing credit category `Referral bonus` is reused for the welcome bonus with a descriptive ledger entry.

## Upgrade the existing Railway deployment

1. Back up the existing MySQL database (Railway MySQL service). Keep the current application commit available for rollback.
2. Replace the source files in your existing deployment repository with this folder's contents, preserving its `.git` directory and local `.env` if present. Remove obsolete duplicate root HTML/JS/SQL files, `Skill exchange` directory/archive, old credential files, and any stale package-lock.json from the incompatible project. Do not copy any of those files into this release. Review `git status` before committing. Rotate any credentials previously committed.
3. Run `npm install` from the project root and commit the generated package-lock.json. It must match this version's package.json. Run `npm test` and `npm audit` and review results.
4. Keep the existing Railway application and MySQL services and environment variables. `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `NODE_ENV=production` must be set. For the existing private Railway connection, `DB_TRUST_PRIVATE_NETWORK=true` permits public-key retrieval only for `.railway.internal` hosts; prefer verified TLS where supported (`DB_SSL=true`). Never enable unverified retrieval for a public host. Keep `.env` out of Git.
5. Keep root directory `/`, pre-deploy `npm run seed`, start `npm start`, health check `/api/health`, timeout 300 seconds. Dockerfile installs dependencies. Railway supplies PORT. The seed command creates missing tables, adds nullable `users.date_of_birth` if absent, and extends demo availability. It does not drop tables, modify existing balances or overwrite existing users. This migration assumes the previously deployed V2.1 schema; it is not an upgrade from the incompatible legacy schema. Run only one initialization job at a time.
6. Push to a test branch/staging deployment with a copy of the database if possible, then deploy to main after testing. If pre-deploy fails, inspect logs; do not delete the database. A code rollback can leave the additive date-of-birth column in place.

## Smoke tests

- `/api/health`, `/api/tutors`, `/api/skills` respond successfully.
- Existing user logs in and retains balance/bookings. Missing date of birth displays Not provided.
- Register a new test account with a valid date of birth and a password of 12–128 characters. Verify 50.00 Cd and exactly one welcome ledger entry, including after logout/login and redeployment. Duplicate registration must not add another bonus.
- Profile drawer displays only the signed-in user's data; log out and confirm `/api/me`, `/api/transactions`, `/api/bookings` return 401.
- Book a future session, refresh, confirm persistence and verify a second user cannot book the same slot.
- Check the registration/login links, mobile navigation, account filters and profile drawer.

## Local setup

Node.js 22+ and MySQL 8+ are required. Create a database and dedicated user, copy `.env.example` to `.env`, fill credentials, then `npm install`, `npm run seed`, `npm test`, `npm start`. Open http://localhost:5000. Local public-key retrieval is permitted only for development at 127.0.0.1. Use HTTPS in production for secure cookies.

## Limitations and verification

Automatic credit settlement for tutoring/bookings, tutor management, cancellation, email verification, password recovery, and prevention of overlapping bookings across distinct slots remain outside this merge. The account and booking pages retain the deployed dynamic layout rather than the incoming static placeholders. Password minimum remains 12 characters; the incoming six-character rule and nonfunctional remember-me checkbox were not retained. Demo availability is in UTC. Date of birth is personal information; restrict database access and use test data for demonstrations. This is a university-project deployment candidate, not an audited production service.

JavaScript syntax and security unit tests passed. npm registry DNS failed in the editing environment, so no new lockfile was generated; the incoming incompatible lockfile is deliberately omitted. Live MySQL migration, integration tests and actual Railway deployment are not verified. Back up and test before production.
