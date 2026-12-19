import { NextRequest, NextResponse } from "next/server";
import { ensureAuthSchema, ensurePendingCliAuthSession } from '@/lib/auth-db';
import { isDatabaseConfigured } from '@/lib/db';

// POST /api/auth/cli/initiate
// CLI calls this first to get a sessionId, then opens the browser
export async function POST(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 501 });
  }

  try {
    await ensureAuthSchema();

    const body = await request.json().catch(() => ({})) as {
      sessionId?: string;
      verificationCode?: string;
      pollToken?: string;
    };
    const { sessionId, verificationCode, pollToken } = body;

    if (
      typeof sessionId !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(sessionId) ||
      typeof verificationCode !== 'string' ||
      !/^[A-HJ-NP-Z2-9]{10}$/.test(verificationCode) ||
      typeof pollToken !== 'string' ||
      pollToken.length < 32 ||
      pollToken.length > 128
    ) {
      return NextResponse.json({ error: "Invalid CLI session credentials" }, { status: 400 });
    }

    await ensurePendingCliAuthSession({ sessionId, verificationCode, pollToken });

    return NextResponse.json({ sessionId, status: 'pending' });
  } catch (error) {
    console.error('CLI auth initiate error:', error);
    return NextResponse.json({ error: "Failed to create session" }, { status: 500 });
  }
}
