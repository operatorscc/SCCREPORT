import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GET as getHealth, POST as postHealth } from '@/app/api/health/route';
import { GET as getKegiatan, POST as postKegiatan } from '@/app/api/kegiatan/route';
import { KEGIATAN_FIELD_NAMES } from '@/lib/validation';

// In-memory mock store for Supabase kegiatan table
const mockDb: Array<Record<string, unknown>> = [];
let forceDbError = false;

vi.mock('@/lib/supabase', () => ({
  getSupabaseAdmin: () => ({
    from: (table: string) => {
      if (table !== 'kegiatan') throw new Error(`Unexpected table: ${table}`);
      return {
        insert: (row: Record<string, unknown>) => ({
          select: () => ({
            single: async () => {
              if (forceDbError) {
                return {
                  data: null,
                  error: { code: 'ECONNREFUSED', message: 'Connection refused' },
                };
              }
              const duplicateHash = mockDb.find(
                (r) => r.idempotency_hash === row.idempotency_hash
              );
              if (duplicateHash) {
                return {
                  data: null,
                  error: {
                    code: '23505',
                    message:
                      'duplicate key value violates unique constraint "kegiatan_idempotency_hash_key"',
                  },
                };
              }
              if (row.forms_response_id) {
                const duplicateFormsId = mockDb.find(
                  (r) => r.forms_response_id === row.forms_response_id
                );
                if (duplicateFormsId) {
                  return {
                    data: null,
                    error: {
                      code: '23505',
                      message:
                        'duplicate key value violates unique constraint "kegiatan_forms_response_id_key"',
                    },
                  };
                }
              }
              const inserted = {
                ...row,
                id: `mock-uuid-${mockDb.length + 1}`,
                created_at: '2026-12-14T10:00:00.000Z',
              };
              mockDb.push(inserted);
              return { data: inserted, error: null };
            },
          }),
        }),
      };
    },
  }),
}));

const VALID_API_KEY = 'test-paladin-secret-key';

const DUMMY_PAYLOAD_27 = {
  timestamp_input: '2026-12-14T10:00:00Z',
  tanggal_kegiatan: '2026-12-14',
  jenis_laporan: 'Laporan Harian',
  nama_pelapor: 'Petugas Dummy',
  waktu_piket: 'Pagi',
  klasifikasi_lokasi_kegiatan: 'KPBI',
  regional_kegiatan: 'KPBI',
  lokasi: 'Gedung A',
  lokasi_KPBI: 'Jakarta',
  lokasi_sumatera: '',
  lokasi_jawa: '',
  lokasi_kti: '',
  petugas_piket_organik: 'Andi',
  kegiatan_kantor: 'Apel Pagi',
  informasi_kegiatan_dan_acara: 'Tidak ada',
  informasi_kegiatan_proyek: 'Pemeliharaan rutin',
  informasi_kegiatan_dan_acara_KPBI: 'Nihil',
  informasi_kegiatan_proyek_KPBI: 'Nihil',
  cuaca: 'Cerah',
  kegiatan_perkasan: 'Aman',
  keterangan_kegiatan_perkasan: 'Terkendali',
  jumlah_personil_pam_organik_standby: '5',
  jumlah_personil_pam: '10',
  no_telepon_petugas_organik: '081200000000',
  jumlah_personil_brimob: '2',
  jumlah_personil_safety: '1',
  lokasi_kpwdn: '',
};

function makeRequest(body: string, apiKey?: string) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (apiKey !== undefined) {
    headers['x-api-key'] = apiKey;
  }
  return new Request('http://localhost/api/kegiatan', {
    method: 'POST',
    headers,
    body,
  });
}

describe('Paladin API', () => {
  beforeEach(() => {
    process.env.PALADIN_API_KEY = VALID_API_KEY;
    mockDb.length = 0;
    forceDbError = false;
  });

  it('1. GET /api/health returns 200 healthy without leaking secrets', async () => {
    const res = await getHealth();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toEqual({
      ok: true,
      status: 'healthy',
      service: 'paladin-api',
    });

    const res405 = await postHealth();
    expect(res405.status).toBe(405);
  });

  it('2 & 9. POST /api/kegiatan with 27 fields stores record in database and returns 201', async () => {
    const res = await postKegiatan(
      makeRequest(JSON.stringify(DUMMY_PAYLOAD_27), VALID_API_KEY)
    );
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.deduplicated).toBe(false);
    expect(json.id).toBe('mock-uuid-1');

    // Verify all 27 fields + raw_payload + idempotency_hash are stored
    expect(mockDb).toHaveLength(1);
    const stored = mockDb[0];
    for (const field of KEGIATAN_FIELD_NAMES) {
      expect(stored[field]).toBe(DUMMY_PAYLOAD_27[field]);
    }
    expect(stored.raw_payload).toEqual(DUMMY_PAYLOAD_27);
    expect(typeof stored.idempotency_hash).toBe('string');
  });

  it('3. POST /api/kegiatan without API key returns 401', async () => {
    const res = await postKegiatan(makeRequest(JSON.stringify(DUMMY_PAYLOAD_27)));
    expect(res.status).toBe(401);
    const json = await res.json();
    expect(json.ok).toBe(false);
  });

  it('4. POST /api/kegiatan with wrong API key returns 401', async () => {
    const res = await postKegiatan(
      makeRequest(JSON.stringify(DUMMY_PAYLOAD_27), 'wrong-key')
    );
    expect(res.status).toBe(401);
    const json = await res.json();
    expect(json.ok).toBe(false);
  });

  it('5. POST /api/kegiatan with invalid JSON returns 400', async () => {
    const res = await postKegiatan(makeRequest('{invalid-json', VALID_API_KEY));
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.ok).toBe(false);
  });

  it('6. POST /api/kegiatan with missing required field returns 400', async () => {
    const { timestamp_input: _, ...missingRequired } = DUMMY_PAYLOAD_27;
    const res = await postKegiatan(
      makeRequest(JSON.stringify(missingRequired), VALID_API_KEY)
    );
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.ok).toBe(false);
  });

  it('7. Resending identical payload deduplicates and returns 200', async () => {
    const first = await postKegiatan(
      makeRequest(JSON.stringify(DUMMY_PAYLOAD_27), VALID_API_KEY)
    );
    expect(first.status).toBe(201);

    const second = await postKegiatan(
      makeRequest(JSON.stringify(DUMMY_PAYLOAD_27), VALID_API_KEY)
    );
    expect(second.status).toBe(200);
    const json = await second.json();
    expect(json.ok).toBe(true);
    expect(json.deduplicated).toBe(true);
    expect(mockDb).toHaveLength(1);
  });

  it('8. Supabase connection failure returns 500 without leaking details', async () => {
    forceDbError = true;
    const res = await postKegiatan(
      makeRequest(JSON.stringify(DUMMY_PAYLOAD_27), VALID_API_KEY)
    );
    expect(res.status).toBe(500);
    const json = await res.json();
    expect(json).toEqual({
      ok: false,
      error: 'Failed to store kegiatan record',
    });
  });

  it('GET /api/kegiatan returns 405 Method Not Allowed', async () => {
    const res = await getKegiatan();
    expect(res.status).toBe(405);
  });

  it('10. POST /api/kegiatan with empty API key returns 401', async () => {
    const res = await postKegiatan(makeRequest(JSON.stringify(DUMMY_PAYLOAD_27), ''));
    expect(res.status).toBe(401);
  });

  it('11. POST /api/kegiatan supports Authorization: Bearer <key>', async () => {
    const req = new Request('http://localhost/api/kegiatan', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${VALID_API_KEY}`,
      },
      body: JSON.stringify(DUMMY_PAYLOAD_27),
    });
    const res = await postKegiatan(req);
    expect(res.status).toBe(201);
  });

  it('12. POST /api/kegiatan with payload > 256 KB returns 400', async () => {
    const oversized = {
      ...DUMMY_PAYLOAD_27,
      kegiatan_kantor: 'A'.repeat(260 * 1024),
    };
    const res = await postKegiatan(
      makeRequest(JSON.stringify(oversized), VALID_API_KEY)
    );
    expect(res.status).toBe(400);
  });

  it('13. Concurrent duplicate requests create only 1 record', async () => {
    const [r1, r2, r3] = await Promise.all([
      postKegiatan(makeRequest(JSON.stringify(DUMMY_PAYLOAD_27), VALID_API_KEY)),
      postKegiatan(makeRequest(JSON.stringify(DUMMY_PAYLOAD_27), VALID_API_KEY)),
      postKegiatan(makeRequest(JSON.stringify(DUMMY_PAYLOAD_27), VALID_API_KEY)),
    ]);
    const statuses = [r1.status, r2.status, r3.status].sort();
    expect(statuses).toEqual([200, 200, 201]);
    expect(mockDb).toHaveLength(1);
  });

  it('14. Duplicate forms_response_id deduplicates and returns 200', async () => {
    const first = await postKegiatan(
      makeRequest(
        JSON.stringify({ ...DUMMY_PAYLOAD_27, forms_response_id: 'resp-101' }),
        VALID_API_KEY
      )
    );
    expect(first.status).toBe(201);

    const second = await postKegiatan(
      makeRequest(
        JSON.stringify({
          ...DUMMY_PAYLOAD_27,
          nama_pelapor: 'Updated Name',
          forms_response_id: 'resp-101',
        }),
        VALID_API_KEY
      )
    );
    expect(second.status).toBe(200);
    const json = await second.json();
    expect(json.deduplicated).toBe(true);
    expect(mockDb).toHaveLength(1);
  });
});
