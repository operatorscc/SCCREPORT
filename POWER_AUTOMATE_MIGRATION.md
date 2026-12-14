# Power Automate Migration Guide

**Target Flow:** `paladin - api to sql kegiatan`  
**Flow ID:** `32cce4dd-82ef-4d9d-8cc7-9cf8b82336f8`

> **IMPORTANT:** Do NOT modify the live Power Automate flow until Paladin API is deployed to Vercel, connected to Supabase, and passes all E2E tests.

## Legacy Flow Structure

1. When a new response is submitted (Microsoft Forms)
2. Get response details
3. Compose
4. HTTP (previously pointing to `http://paladinsetyagarda.co.id/MIGRASI/scc/app/apiexcel2.php`)

## New HTTP Action Configuration

Update **only** the HTTP action (keep all 27 field mappings intact, including `klasifikasi_lokasi_kegiatan` and `regional_kegiatan`):

- **Method:** `POST`
- **URI:** `https://<DOMAIN-VERCEL>/api/kegiatan`
- **Headers:**
  - `Content-Type`: `application/json`
  - `x-api-key`: `<PALADIN_API_KEY>`
- **Body:** Keep the exact 27-field JSON body from the Compose/HTTP step.
- **Optional Enhancement:** Add `"forms_response_id": "@{triggerOutputs()?['body/resourceData/responseId']}"` to enable Forms-level deduplication in addition to the 27-field SHA-256 hash.
