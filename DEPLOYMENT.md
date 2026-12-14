# Vercel Deployment Guide — Paladin API

## 1. Project Configuration

- **Framework Preset:** Next.js
- **Root Directory:** `.` (or the `paladin-api` directory if in a monorepo)
- **Install Command:** `npm install`
- **Build Command:** `npm run build`
- **Node.js Version:** 20.x or 22.x
- **Runtime:** Node.js (uses `node:crypto` for `timingSafeEqual` and SHA-256)

## 2. Environment Variables

Configure these three **Server-only** Environment Variables in **Vercel Dashboard -> Project Settings -> Environment Variables** (Production & Preview):

| Variable | Description |
| :--- | :--- |
| `SUPABASE_URL` | Supabase Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase `service_role` secret key |
| `PALADIN_API_KEY` | Strong random secret key shared with Power Automate |

> **Security:** Never prefix these with `NEXT_PUBLIC_`, never commit `.env`, and never use dummy secrets in production.

## 3. Post-Deploy Verification

1. `GET https://<DOMAIN-VERCEL>/api/health` -> expect `200 OK` `{ "ok": true, "status": "healthy", "service": "paladin-api" }`.
2. Proceed to [TEST_REPORT.md](./TEST_REPORT.md) for E2E verification before cutting over Power Automate.
