import { NextResponse } from 'next/server';

export function jsonError(
  status: number,
  error: string,
  details?: Record<string, unknown>
) {
  return NextResponse.json(
    {
      ok: false,
      error,
      ...(details ? { details } : {}),
    },
    { status }
  );
}

export function methodNotAllowed() {
  return jsonError(405, 'Method not allowed');
}
