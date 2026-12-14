import crypto from 'node:crypto';
import { z } from 'zod';

export const MAX_PAYLOAD_BYTES = 256 * 1024; // 256 KB

// Coerce string/number/boolean/null/undefined from Microsoft Forms into string | null
const formFieldSchema = z
  .union([z.string(), z.number(), z.boolean(), z.null(), z.undefined()])
  .transform((val) => {
    if (val === null || val === undefined) return null;
    return String(val);
  });

export const KEGIATAN_FIELD_NAMES = [
  'timestamp_input',
  'tanggal_kegiatan',
  'jenis_laporan',
  'nama_pelapor',
  'waktu_piket',
  'klasifikasi_lokasi_kegiatan',
  'regional_kegiatan',
  'lokasi',
  'lokasi_KPBI',
  'lokasi_sumatera',
  'lokasi_jawa',
  'lokasi_kti',
  'petugas_piket_organik',
  'kegiatan_kantor',
  'informasi_kegiatan_dan_acara',
  'informasi_kegiatan_proyek',
  'informasi_kegiatan_dan_acara_KPBI',
  'informasi_kegiatan_proyek_KPBI',
  'cuaca',
  'kegiatan_perkasan',
  'keterangan_kegiatan_perkasan',
  'jumlah_personil_pam_organik_standby',
  'jumlah_personil_pam',
  'no_telepon_petugas_organik',
  'jumlah_personil_brimob',
  'jumlah_personil_safety',
  'lokasi_kpwdn',
] as const;

export const kegiatanSchema = z.object({
  timestamp_input: formFieldSchema.refine((v) => v !== null && v.trim().length > 0, {
    message: 'timestamp_input is required',
  }),
  tanggal_kegiatan: formFieldSchema,
  jenis_laporan: formFieldSchema,
  nama_pelapor: formFieldSchema,
  waktu_piket: formFieldSchema,
  klasifikasi_lokasi_kegiatan: formFieldSchema,
  regional_kegiatan: formFieldSchema,
  lokasi: formFieldSchema,
  lokasi_KPBI: formFieldSchema,
  lokasi_sumatera: formFieldSchema,
  lokasi_jawa: formFieldSchema,
  lokasi_kti: formFieldSchema,
  petugas_piket_organik: formFieldSchema,
  kegiatan_kantor: formFieldSchema,
  informasi_kegiatan_dan_acara: formFieldSchema,
  informasi_kegiatan_proyek: formFieldSchema,
  informasi_kegiatan_dan_acara_KPBI: formFieldSchema,
  informasi_kegiatan_proyek_KPBI: formFieldSchema,
  cuaca: formFieldSchema,
  kegiatan_perkasan: formFieldSchema,
  keterangan_kegiatan_perkasan: formFieldSchema,
  jumlah_personil_pam_organik_standby: formFieldSchema,
  jumlah_personil_pam: formFieldSchema,
  no_telepon_petugas_organik: formFieldSchema,
  jumlah_personil_brimob: formFieldSchema,
  jumlah_personil_safety: formFieldSchema,
  lokasi_kpwdn: formFieldSchema,
  forms_response_id: formFieldSchema.optional(),
});

export type KegiatanPayload = z.infer<typeof kegiatanSchema>;

/**
 * Computes a deterministic SHA-256 hash over the canonical 27-field payload
 * so Power Automate retries with identical data are deduplicated.
 */
export function computeIdempotencyHash(payload: KegiatanPayload): string {
  const canonical: Record<string, string | null> = {};
  for (const key of KEGIATAN_FIELD_NAMES) {
    canonical[key] = payload[key] ?? null;
  }
  return crypto
    .createHash('sha256')
    .update(JSON.stringify(canonical))
    .digest('hex');
}
