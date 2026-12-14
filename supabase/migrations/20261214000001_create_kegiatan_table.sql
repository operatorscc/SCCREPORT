-- Migration: Create kegiatan table for Paladin Power Automate API
-- Note: Do NOT execute against production without explicit user approval.

CREATE TABLE IF NOT EXISTS public.kegiatan (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    -- Optional Microsoft Forms response ID (for future Power Automate enhancement)
    forms_response_id TEXT,

    -- Deterministic SHA-256 hash of the canonical 27-field payload for idempotency
    idempotency_hash TEXT NOT NULL,

    -- Original JSON payload preserved as JSONB
    raw_payload JSONB NOT NULL,

    -- 27 legacy fields from Power Automate (stored as TEXT to preserve exact Forms values)
    timestamp_input TEXT,
    tanggal_kegiatan TEXT,
    jenis_laporan TEXT,
    nama_pelapor TEXT,
    waktu_piket TEXT,
    klasifikasi_lokasi_kegiatan TEXT,
    regional_kegiatan TEXT,
    lokasi TEXT,
    "lokasi_KPBI" TEXT,
    lokasi_sumatera TEXT,
    lokasi_jawa TEXT,
    lokasi_kti TEXT,
    petugas_piket_organik TEXT,
    kegiatan_kantor TEXT,
    informasi_kegiatan_dan_acara TEXT,
    informasi_kegiatan_proyek TEXT,
    "informasi_kegiatan_dan_acara_KPBI" TEXT,
    "informasi_kegiatan_proyek_KPBI" TEXT,
    cuaca TEXT,
    kegiatan_perkasan TEXT,
    keterangan_kegiatan_perkasan TEXT,
    jumlah_personil_pam_organik_standby TEXT,
    jumlah_personil_pam TEXT,
    no_telepon_petugas_organik TEXT,
    jumlah_personil_brimob TEXT,
    jumlah_personil_safety TEXT,
    lokasi_kpwdn TEXT,

    CONSTRAINT kegiatan_idempotency_hash_key UNIQUE (idempotency_hash)
);

-- Partial unique index for forms_response_id when provided
CREATE UNIQUE INDEX IF NOT EXISTS kegiatan_forms_response_id_key
    ON public.kegiatan (forms_response_id)
    WHERE forms_response_id IS NOT NULL;

-- Index on created_at for chronological queries
CREATE INDEX IF NOT EXISTS kegiatan_created_at_idx
    ON public.kegiatan (created_at DESC);

-- Enable Row Level Security (service_role bypasses RLS; anon/authenticated have no policies = denied)
ALTER TABLE public.kegiatan ENABLE ROW LEVEL SECURITY;
