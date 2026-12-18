import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/lib/auth-token';
import { ensureAuthSchema, getTeamMember } from '@/lib/auth-db';
import { ensureMergePolicyTable, getMergePolicy, getInstallationByRepo } from '@/lib/merge-policy-db';
import { postCommitStatus } from '@/lib/github-app';
import { insertAuditEvent } from '@/lib/auth-db';

function extractToken(req: NextRequest): string | null {
  const auth = req.headers.get('authorization');
  if (auth?.startsWith('Bearer ')) return auth.slice(7);
  return null;
}

interface ImpactedFile {
  path: string;
  reason: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  distance: number;
  impactType: 'direct' | 'transitive' | 'potential';
  changeRequired: boolean;
  suggestedFix?: string;
}


// POST /api/teams/[teamId]/ci-check
// Called by `cxgrd check --ci` after running checks locally.
// Looks up the merge policy, decides pass/fail, then posts GitHub commit status.
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ teamId: string }> },
) {
  try {
    const token = extractToken(request);
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const claims = verifyAuthToken(token);
    if (!claims) return NextResponse.json({ error: 'Invalid token' }, { status: 401 });

    const { teamId } = await params;
    await ensureAuthSchema();
    await ensureMergePolicyTable();

    const member = await getTeamMember(teamId, claims.sub);
    if (!member || member.status !== 'active') {
      return NextResponse.json({ error: 'Not an active team member' }, { status: 403 });
    }

    const body = await request.json() as {
      repoId?: string;
      repoOwner?: string;
      repoName?: string;
      repoFullName?: string;
      gitRef?: string;
      changedFiles?: string[];
      blastRadius?: number;
      impactedFiles?: ImpactedFile[];
      riskLevel?: 'critical' | 'high' | 'medium' | 'low';
      passed?: boolean;
      issueCount?: number;
      errorCount?: number;
      summary?: string;
    };

    if (!body.gitRef) return NextResponse.json({ error: 'gitRef is required' }, { status: 400 });
    if (!body.repoId) return NextResponse.json({ error: 'repoId is required' }, { status: 400 });
    const repoFullName = `${body.repoOwner ?? ''}/${body.repoName ?? ''}`;
    if (!body.repoOwner || !body.repoName || (body.repoFullName && body.repoFullName !== repoFullName)) {
      return NextResponse.json(
        { error: 'repoOwner and repoName are required to post a GitHub status' },
        { status: 400 },
      );
    }
    const idempotencyKey = request.headers.get('x-cxgrd-idempotency-key');
    if (!idempotencyKey || !/^[0-9a-f-]{36}$/i.test(idempotencyKey)) {
      return NextResponse.json({ error: 'A valid idempotency key is required' }, { status: 400 });
    }

    const installation = await getInstallationByRepo(repoFullName, teamId);
    if (!installation) {
      return NextResponse.json(
        { error: `No GitHub App installation for ${repoFullName} is linked to this team` },
        { status: 409 },
      );
    }

    const policy = await getMergePolicy(teamId, repoFullName);
    const blastRadiusBlocked =
      policy !== null &&
      body.blastRadius !== undefined &&
      body.blastRadius > policy.maxBlastRadius;
    const riskBlocked =
      policy !== null &&
      body.riskLevel !== undefined &&
      policy.blockOnRisk.includes(body.riskLevel);
    const blocked = !body.passed || blastRadiusBlocked || riskBlocked;
    const policyReason = blastRadiusBlocked
      ? `Blast radius ${body.blastRadius} exceeds limit of ${policy.maxBlastRadius}`
      : riskBlocked
        ? `Risk level '${body.riskLevel}' is blocked by team policy`
        : '';
    const description = blocked
      ? policyReason || (body.summary ?? 'cxgrd check failed')
      : body.summary ?? 'cxgrd check passed';

    await postCommitStatus({
      owner: body.repoOwner,
      repo: body.repoName,
      sha: body.gitRef,
      installationId: installation.installationId,
      state: blocked ? 'failure' : 'success',
      description: description.slice(0, 140),
      targetUrl: 'https://www.cxgrd.com/dashboard',
    });

    await insertAuditEvent({
      teamId,
      accountId: claims.sub,
      actorEmail: claims.email,
      actorRole: member.role,
      eventType: 'check',
      repoId: body.repoId,
      gitRef: body.gitRef,
      passed: !blocked,
      riskLevel: body.riskLevel,
      blastRadius: body.blastRadius,
      summary: body.summary ?? '',
      metadata: { issueCount: body.issueCount, errorCount: body.errorCount, ci: true },
      idempotencyKey,
    });

    return NextResponse.json({
      ok: true,
      result: blocked ? 'blocked' : 'passed',
      ...(blocked && policyReason ? { reason: policyReason } : {}),
      githubStatusPosted: true,
    });
  } catch (err) {
    console.error('POST /api/teams/[teamId]/ci-check error:', err);
    return NextResponse.json({ error: 'CI check failed' }, { status: 500 });
  }
}
