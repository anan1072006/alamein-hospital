import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Guarded demo seed for a fresh deployment.
//   GET /api/seed?secret=THE_SECRET      or      POST with header x-seed-secret
// Refuses when the secret is wrong, when the server has no SEED_SECRET set,
// and when the database already holds data.
async function handle(req: NextRequest) {
  const url = new URL(req.url);
  const given = req.headers.get('x-seed-secret') ?? url.searchParams.get('secret') ?? '';
  const expected = process.env.SEED_SECRET ?? '';

  if (!expected) {
    return NextResponse.json(
      { ok: false, error: 'SEED_SECRET is not set on the server, so seeding is closed.' },
      { status: 503 }
    );
  }
  if (given !== expected) {
    return NextResponse.json({ ok: false, error: 'Wrong or missing secret.' }, { status: 401 });
  }

  const existing = await db.user.count();
  if (existing > 0) {
    return NextResponse.json(
      { ok: false, error: 'This database already has data. Seeding is refused.', users: existing },
      { status: 409 }
    );
  }

  const { runSeed } = require('../../../lib/seed');
  await runSeed();

  const [users, tickets, complaints] = await Promise.all([
    db.user.count(),
    db.queueTicket.count(),
    db.complaint.count()
  ]);
  return NextResponse.json({ ok: true, users, tickets, complaints });
}

export async function GET(req: NextRequest) {
  return handle(req);
}

export async function POST(req: NextRequest) {
  return handle(req);
}
