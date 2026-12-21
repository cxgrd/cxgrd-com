import { NextRequest, NextResponse } from 'next/server';
import {
  consumeGitHubInstallationState,
  ensureGitHubInstallationStatesTable,
  ensureInstallationsTable,
  linkInstallationToTeam,
  upsertInstallation,
} from '@/lib/merge-policy-db';
import { ensureAuthSchema, getTeamMember } from '@/lib/auth-db';
import {
  verifyAuthToken,
  verifyGitHubInstallationState,
} from '@/lib/auth-token';
import { getInstallationAccount } from '@/lib/github-app';

const SITE_URL = process.env.SITE_URL ?? 'https://www.cxgrd.com';

function callbackFailure(): NextResponse {
  return new NextResponse(
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>GitHub App setup failed</title></head><body><main><h1>GitHub App could not be linked</h1><p>Confirm you are signed in as an active team owner or admin, then try again from the dashboard.</p><a href="/dashboard">Return to dashboard</a></main></body></html>',
    {
      status: 400,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    },
  );
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const installationId = Number(searchParams.get('installation_id'));
  const setupAction = searchParams.get('setup_action');
  const stateToken = searchParams.get('state');
  const token = request.cookies.get('cxgrd_token')?.value;
  const claims = token ? verifyAuthToken(token) : null;
  const state = stateToken ? verifyGitHubInstallationState(stateToken) : null;

  if (
    !Number.isSafeInteger(installationId) ||
    installationId <= 0 ||
    (setupAction !== 'install' && setupAction !== 'update') ||
    !claims ||
    !state ||
    state.accountId !== claims.sub
  ) {
    return callbackFailure();
  }

  try {
    await ensureAuthSchema();
    await ensureGitHubInstallationStatesTable();
    const member = await getTeamMember(state.teamId, claims.sub);
    if (!member || member.status !== 'active' || member.role === 'dev') {
      return callbackFailure();
    }

    const account = await getInstallationAccount(installationId);
    const consumed = await consumeGitHubInstallationState({
      nonce: state.nonce,
      teamId: state.teamId,
      accountId: claims.sub,
    });
    if (!consumed) return callbackFailure();

    await ensureInstallationsTable();
    await upsertInstallation({
      installationId,
      accountLogin: account.login,
      accountType: account.type,
    });
    const linked = await linkInstallationToTeam({ installationId, teamId: state.teamId });
    if (!linked) {
      console.error(`GitHub installation ${installationId} is already linked to another team`);
      return callbackFailure();
    }

    return NextResponse.redirect(new URL('/dashboard', SITE_URL));
  } catch (error) {
    console.error('GitHub installation callback error:', error);
    return callbackFailure();
  }
}
