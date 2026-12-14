# Test Report — Paladin API

## 1. Automated Unit Tests (`npm test`)

- **Suite:** `tests/api.test.ts` (Vitest)
- **Coverage:**
  1. `GET /api/health` returns `200`, `POST /api/health` returns `405`
  2. `POST /api/kegiatan` with 27 fields returns `201` and stores all 27 fields + `raw_payload` + `idempotency_hash`
  3. Missing API key returns `401`
  4. Wrong API key returns `401`
  5. Invalid JSON returns `400`
  6. Missing required `timestamp_input` returns `400`
  7. Duplicate payload deduplicates and returns `200`
  8. Supabase connection failure returns `500` without leaking details
  9. `GET /api/kegiatan` returns `405`
  10. Empty API key returns `401`
  11. `Authorization: Bearer <key>` returns `201`
  12. Oversized payload (> 256 KB) returns `400`
  13. Concurrent duplicate requests create only 1 record
  14. Duplicate `forms_response_id` deduplicates and returns `200`

## 2. E2E Verification Checklist (Post-Deploy)

1. `GET https://<DOMAIN-VERCEL>/api/health` -> `200 OK`
2. `POST https://<DOMAIN-VERCEL>/api/kegiatan` with valid dummy 27-field payload -> `201 Created`
3. Verify record exists in Supabase `public.kegiatan`
4. Resend identical payload -> `200 OK` (`deduplicated: true`), no duplicate row in Supabase
5. Send different dummy submission -> `201 Created`, new row in Supabase
6. Send wrong API key -> `401 Unauthorized`
7. Send concurrent duplicate requests -> only 1 row created
