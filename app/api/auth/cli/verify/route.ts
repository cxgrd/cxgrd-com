import { NextRequest, NextResponse } from 'next/server';
import { buildGitHubAuthorizeUrl } from '@/lib/github-oauth';
import { createOAuthState } from '@/lib/auth-token';
import { ensureAuthSchema, verifyCliAuthSessionCode } from '@/lib/auth-db';
import { isDatabaseConfigured } from '@/lib/db';

export async function POST(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Auth API not available' }, { status: 501 });
  }

  try {
    await ensureAuthSchema();

    const body = await request.json().catch(() => ({})) as {
      sessionId?: string;
      verificationCode?: string;
    };
    const { sessionId, verificationCode } = body;

    if (
      typeof sessionId !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(sessionId) ||
      typeof verificationCode !== 'string' ||
      !/^[A-HJ-NP-Z2-9]{10}$/.test(verificationCode)
    ) {
      return NextResponse.json({ error: 'Invalid verification request' }, { status: 400 });
    }

    const verified = await verifyCliAuthSessionCode(sessionId, verificationCode);
    if (!verified) {
      return NextResponse.json(
        { error: 'Invalid, expired, or already-used verification code' },
        { status: 401 },
      );
    }

    const state = createOAuthState('cli', { sessionId });
    return NextResponse.json(
      { authorizationUrl: buildGitHubAuthorizeUrl(state) },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    console.error('CLI auth verification error:', error);
    return NextResponse.json({ error: 'Failed to verify CLI session' }, { status: 500 });
  }
}
