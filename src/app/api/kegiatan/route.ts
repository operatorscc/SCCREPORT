import { NextResponse } from 'next/server';
import { verifyApiKey } from '@/lib/auth';
import { jsonError, methodNotAllowed } from '@/lib/errors';
import { getSupabaseAdmin } from '@/lib/supabase';
import {
  computeIdempotencyHash,
  KEGIATAN_FIELD_NAMES,
  kegiatanSchema,
  MAX_PAYLOAD_BYTES,
} from '@/lib/validation';

export async function POST(request: Request) {
  // 1. Authenticate API key
  const auth = verifyApiKey(request);
  if (!auth.valid) {
    return jsonError(401, auth.reason ?? 'Unauthorized');
  }

  // 2. Check payload size and parse JSON
  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return jsonError(400, 'Unable to read request body');
  }

  if (Buffer.byteLength(rawText, 'utf8') > MAX_PAYLOAD_BYTES) {
    return jsonError(400, 'Payload exceeds maximum allowed size');
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    return jsonError(400, 'Invalid JSON payload');
  }

  if (typeof parsedJson !== 'object' || parsedJson === null || Array.isArray(parsedJson)) {
    return jsonError(400, 'JSON payload must be an object');
  }

  // 3. Validate 27-field contract
  const validation = kegiatanSchema.safeParse(parsedJson);
  if (!validation.success) {
    return jsonError(400, 'Payload validation failed', {
      issues: validation.error.issues.map((i) => ({
        path: i.path.join('.'),
        message: i.message,
      })),
    });
  }

  const data = validation.data;
  const idempotencyHash = computeIdempotencyHash(data);

  // Build row preserving all 27 fields + raw_payload + idempotency_hash
  const row: Record<string, unknown> = {
    idempotency_hash: idempotencyHash,
    forms_response_id: data.forms_response_id ?? null,
    raw_payload: parsedJson,
  };

  for (const field of KEGIATAN_FIELD_NAMES) {
    row[field] = data[field];
  }

  // 4. Insert into Supabase
  try {
    const supabase = getSupabaseAdmin();
    const { data: inserted, error } = await supabase
      .from('kegiatan')
      .insert(row)
      .select('id, created_at')
      .single();

    if (error) {
      if (error.code === '23505') {
        const isHashConflict = error.message?.includes('kegiatan_idempotency_hash_key');
        const isFormsIdConflict = error.message?.includes('kegiatan_forms_response_id_key');
        if (isHashConflict || isFormsIdConflict) {
          return NextResponse.json(
            {
              ok: true,
              deduplicated: true,
              message: 'Duplicate submission ignored',
            },
            { status: 200 }
          );
        }
        return jsonError(409, 'Conflict: duplicate record');
      }

      console.error('[POST /api/kegiatan] Database insert error:', error.code ?? 'UNKNOWN');
      return jsonError(500, 'Failed to store kegiatan record');
    }

    return NextResponse.json(
      {
        ok: true,
        deduplicated: false,
        id: inserted?.id ?? null,
        created_at: inserted?.created_at ?? null,
      },
      { status: 201 }
    );
  } catch {
    console.error('[POST /api/kegiatan] Unexpected internal error');
    return jsonError(500, 'Internal server error');
  }
}

export async function GET() {
  return methodNotAllowed();
}

export async function PUT() {
  return methodNotAllowed();
}

export async function DELETE() {
  return methodNotAllowed();
}

export async function PATCH() {
  return methodNotAllowed();
}
