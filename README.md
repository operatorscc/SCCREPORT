# Paladin API

Next.js App Router API replacing the legacy PHP endpoint (`http://paladinsetyagarda.co.id/MIGRASI/scc/app/apiexcel2.php`) for ingesting 27-field Microsoft Forms activity reports from Power Automate into Supabase PostgreSQL.

## Architecture

`Microsoft Forms` -> `Power Automate (HTTP POST)` -> `Paladin API (Vercel / Next.js)` -> `Supabase PostgreSQL`

## Endpoints

- `GET /api/health` — Health check (`200 OK`, no secrets exposed).
- `POST /api/kegiatan` — Authenticated ingestion endpoint (`x-api-key` or `Authorization: Bearer <key>`).
  - Validates JSON object & 256 KB max payload.
  - Validates required `timestamp_input` and 27-field contract.
  - Enforces idempotency via `idempotency_hash` (SHA-256 of canonical 27 fields) and optional `forms_response_id`.
  - Returns `201 Created` on new insert, `200 OK` (`deduplicated: true`) on duplicate/retry.

## Documentation

- [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) — Supabase project selection & SQL migration guide.
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Vercel deployment & environment variable guide.
- [POWER_AUTOMATE_MIGRATION.md](./POWER_AUTOMATE_MIGRATION.md) — Power Automate HTTP action cutover guide.
- [SECURITY_AUDIT.md](./SECURITY_AUDIT.md) — Security audit & RLS/key-handling summary.
- [TEST_REPORT.md](./TEST_REPORT.md) — Unit test & E2E verification scenarios.

## Local Development

```bash
npm install
npm test
npm run typecheck
npm run build
```
