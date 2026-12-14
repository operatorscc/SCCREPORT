# Security Audit — Paladin API

## Summary

| Control | Status | Notes |
| :--- | :--- | :--- |
| API Key Authentication | **PASS** | `x-api-key` and `Authorization: Bearer` verified with `crypto.timingSafeEqual` |
| Service Role Key Isolation | **PASS** | Server-only (`SUPABASE_SERVICE_ROLE_KEY`), never `NEXT_PUBLIC_` |
| Row Level Security (RLS) | **PASS** | `ALTER TABLE public.kegiatan ENABLE ROW LEVEL SECURITY;` with no `anon`/`authenticated` policies |
| Payload Size Limit | **PASS** | Enforces 256 KB max (`MAX_PAYLOAD_BYTES`) before JSON parsing |
| Error Information Leakage | **PASS** | Database errors logged server-side by code only; generic `500` returned to client |
| Idempotency & Replay Safety | **PASS** | `idempotency_hash` (SHA-256) + `forms_response_id` unique constraints; `200 OK` on duplicate |
| `poweredByHeader` | **PASS** | Disabled in `next.config.ts` |
