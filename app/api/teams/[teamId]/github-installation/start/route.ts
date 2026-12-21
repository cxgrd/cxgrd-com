import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken, createGitHubInstallationState } from '@/lib/auth-token';
import { ensureAuthSchema, getTeamMember } from '@/lib/auth-db';
import {
  createGitHubInstallationStateRecord,
  ensureGitHubInstallationStatesTable,
} from '@/lib/merge-policy-db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ teamId: string }> },
) {
  const token = request.cookies.get('cxgrd_token')?.value;
  const claims = token ? verifyAuthToken(token) : null;
  if (!claims) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const { teamId } = await params;
    await ensureAuthSchema();
    const member = await getTeamMember(teamId, claims.sub);
    if (!member || member.status !== 'active' || member.role === 'dev') {
      return NextResponse.json({ error: 'Active team admin access required' }, { status: 403 });
    }

    await ensureGitHubInstallationStatesTable();
    const state = createGitHubInstallationState(teamId, claims.sub);
    await createGitHubInstallationStateRecord({
      nonce: state.nonce,
      teamId: state.teamId,
      accountId: state.accountId,
      expiresAt: new Date(state.exp * 1000),
    });

    const installUrl = new URL('https://github.com/apps/cxgrd/installations/new');
    installUrl.searchParams.set('state', state.token);
    return NextResponse.redirect(installUrl);
  } catch (error) {
    console.error('GitHub installation start error:', error);
    return NextResponse.json({ error: 'Failed to start GitHub App installation' }, { status: 500 });
  }
}
