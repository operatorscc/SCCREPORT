import { NextResponse } from 'next/server';
import { methodNotAllowed } from '@/lib/errors';

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      status: 'healthy',
      service: 'paladin-api',
    },
    { status: 200 }
  );
}

export async function POST() {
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
