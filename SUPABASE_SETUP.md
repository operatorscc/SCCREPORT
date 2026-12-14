# Supabase Setup Guide — Paladin API

## 1. Existing Supabase Projects

| Project Name | Project ID | Region | Status | Suitability |
| :--- | :--- | :--- | :--- | :--- |
| `TMD-WAR` | `gttrrgwbxuijcenagaha` | `ap-southeast-1` | `ACTIVE_HEALTHY` | **Do NOT use** (separate app) |
| `dchacha_wedding_organizer` | `vwuxytcqdnxfofrobole` | `ap-northeast-2` | `INACTIVE` | **Do NOT use** (separate app) |

**Recommendation:** Create a dedicated free-tier Supabase project for Paladin API (e.g., `paladin-api` in `ap-southeast-1` Singapore for lowest latency from Indonesia) after explicit user approval.

## 2. Running the Migration

Once the dedicated Supabase project is created and approved:

1. Open **Supabase Dashboard** -> **SQL Editor** -> **New query**.
2. Paste the contents of `supabase/migrations/20261214000001_create_kegiatan_table.sql`.
3. Click **Run** and verify `public.kegiatan` is created with:
   - `id` (UUID PK)
   - 27 `TEXT` columns
   - `raw_payload` (`JSONB`)
   - `forms_response_id` (`TEXT`, partial unique index)
   - `idempotency_hash` (`TEXT NOT NULL UNIQUE`)
   - `created_at` (`TIMESTAMPTZ`)
   - Row Level Security (RLS) enabled (`anon` and `authenticated` denied; `service_role` bypasses RLS).

## 3. Retrieve Credentials

In **Supabase Dashboard** -> **Project Settings** -> **API**:
- Copy **Project URL** -> `SUPABASE_URL`
- Copy **service_role** (secret) key -> `SUPABASE_SERVICE_ROLE_KEY` (never expose to frontend or commit to Git).
