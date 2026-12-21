import { dbQuery } from './db';

// ─── Types ────────────────────────────────────────────────────────────────────

interface MergePolicyRow {
  id: string;
  team_id: string;
  repo_full_name: string;
  max_blast_radius: number;
  block_on_risk: string[];
  enabled: boolean;
  created_by: string;
  created_at: Date | string;
  updated_at: Date | string;
}

export interface MergePolicy {
  id: string;
  teamId: string;
  repoFullName: string;
  maxBlastRadius: number;
  blockOnRisk: string[];
  enabled: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

function mapPolicy(row: MergePolicyRow): MergePolicy {
  return {
    id: row.id,
    teamId: row.team_id,
    repoFullName: row.repo_full_name,
    maxBlastRadius: row.max_blast_radius,
    blockOnRisk: row.block_on_risk,
    enabled: row.enabled,
    createdBy: row.created_by,
    createdAt: row.created_at instanceof Date ? row.created_at : new Date(row.created_at),
    updatedAt: row.updated_at instanceof Date ? row.updated_at : new Date(row.updated_at),
  };
}

export async function ensureMergePolicyTable(): Promise<void> {
  await dbQuery(`
    create table if not exists merge_policies (
      id uuid primary key default gen_random_uuid(),
      team_id uuid not null references teams(id) on delete cascade,
      repo_full_name text not null,
      max_blast_radius int not null default 50,
      block_on_risk text[] not null default '{critical,high}',
      enabled boolean not null default true,
      created_by text not null,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now(),
      unique (team_id, repo_full_name)
    );
  `);
  await dbQuery(
    `create index if not exists merge_policies_team_idx on merge_policies (team_id);`,
  );
}


// ─── Queries ──────────────────────────────────────────────────────────────────

export async function upsertMergePolicy(input: {
  teamId: string;
  repoFullName: string;
  maxBlastRadius: number;
  blockOnRisk: string[];
  enabled: boolean;
  createdBy: string;
}): Promise<MergePolicy> {
  const result = await dbQuery<MergePolicyRow>(
    `insert into merge_policies
       (team_id, repo_full_name, max_blast_radius, block_on_risk, enabled, created_by)
     values ($1, $2, $3, $4::text[], $5, $6)
     on conflict (team_id, repo_full_name) do update
     set max_blast_radius = excluded.max_blast_radius,
         block_on_risk    = excluded.block_on_risk,
         enabled          = excluded.enabled,
         updated_at       = now()
     returning *`,
    [
      input.teamId,
      input.repoFullName,
      input.maxBlastRadius,
      `{${input.blockOnRisk.join(',')}}`,
      input.enabled,
      input.createdBy,
    ],
  );
  if (!result.rows[0]) throw new Error('Failed to upsert merge policy');
  return mapPolicy(result.rows[0]);
}

export async function getMergePolicy(
  teamId: string,
  repoFullName: string,
): Promise<MergePolicy | null> {
  const result = await dbQuery<MergePolicyRow>(
    `select * from merge_policies
     where team_id = $1 and repo_full_name = $2 and enabled = true
     limit 1`,
    [teamId, repoFullName],
  );
  return result.rows[0] ? mapPolicy(result.rows[0]) : null;
}

export async function listMergePolicies(teamId: string): Promise<MergePolicy[]> {
  const result = await dbQuery<MergePolicyRow>(
    `select * from merge_policies where team_id = $1 order by created_at desc`,
    [teamId],
  );
  return result.rows.map(mapPolicy);
}

export async function ensureInstallationsTable(): Promise<void> {
  await dbQuery(`
    create table if not exists github_installations (
      installation_id bigint primary key,
      team_id         uuid references teams(id) on delete set null,
      account_login   text not null,
      account_type    text not null,
      repo_full_names text[] not null default '{}',
      installed_at    timestamptz not null default now(),
      updated_at      timestamptz not null default now()
    );
  `);
}

export async function ensureGitHubInstallationStatesTable(): Promise<void> {
  await dbQuery(`
    create table if not exists github_installation_states (
      nonce text primary key,
      team_id uuid not null references teams(id) on delete cascade,
      account_id uuid not null references individual_accounts(id) on delete cascade,
      expires_at timestamptz not null,
      created_at timestamptz not null default now()
    );
  `);
  await dbQuery(
    `create index if not exists github_installation_states_expiry_idx on github_installation_states (expires_at);`,
  );
}

export async function createGitHubInstallationStateRecord(input: {
  nonce: string;
  teamId: string;
  accountId: string;
  expiresAt: Date;
}): Promise<void> {
  await dbQuery(`delete from github_installation_states where expires_at <= now()`);
  await dbQuery(
    `insert into github_installation_states (nonce, team_id, account_id, expires_at)
     values ($1, $2, $3, $4)`,
    [input.nonce, input.teamId, input.accountId, input.expiresAt],
  );
}

export async function consumeGitHubInstallationState(input: {
  nonce: string;
  teamId: string;
  accountId: string;
}): Promise<boolean> {
  const result = await dbQuery(
    `delete from github_installation_states
     where nonce = $1 and team_id = $2 and account_id = $3 and expires_at > now()
     returning nonce`,
    [input.nonce, input.teamId, input.accountId],
  );
  return result.rows.length === 1;
}

export async function upsertInstallation(input: {
  installationId: number;
  accountLogin: string;
  accountType: string;
  repoFullNames?: string[];
}): Promise<void> {
  await dbQuery(
    `insert into github_installations
       (installation_id, account_login, account_type, repo_full_names)
     values ($1, $2, $3, coalesce($4::text[], '{}'::text[]))
     on conflict (installation_id) do update
     set account_login   = excluded.account_login,
         repo_full_names = case
           when $4::text[] is null then github_installations.repo_full_names
           else excluded.repo_full_names
         end,
         updated_at      = now()`,
    [
      input.installationId,
      input.accountLogin,
      input.accountType,
      input.repoFullNames ? `{${input.repoFullNames.join(',')}}` : null,
    ],
  );
}

export async function linkInstallationToTeam(input: {
  installationId: number;
  teamId: string;
}): Promise<boolean> {
  const result = await dbQuery(
    `update github_installations
     set team_id = $1, updated_at = now()
     where installation_id = $2 and (team_id is null or team_id = $1)
     returning installation_id`,
    [input.teamId, input.installationId],
  );
  return result.rows.length === 1;
}

export async function getInstallationTeamId(installationId: number): Promise<string | null> {
  const result = await dbQuery<{ team_id: string | null }>(
    `select team_id from github_installations where installation_id = $1`,
    [installationId],
  );
  return result.rows[0]?.team_id ?? null;
}

export async function getInstallationByRepo(
  repoFullName: string,
  teamId?: string,
): Promise<{ installationId: number; teamId: string | null } | null> {
  const result = await dbQuery<{ installation_id: number; team_id: string | null }>(
    `select installation_id, team_id from github_installations
     where $1 = any(repo_full_names)
       and ($2::uuid is null or team_id = $2::uuid)
     limit 1`,
    [repoFullName, teamId ?? null],
  );
  const row = result.rows[0];
  return row ? { installationId: Number(row.installation_id), teamId: row.team_id } : null;
}