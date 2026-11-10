// Pings the Supabase Postgres DB so the project doesn't get paused for inactivity.
// Local:  node --env-file=.env scripts/keep-alive.mjs
// CI:     set DATABASE_URL as a secret (see .github/workflows/keep-alive.yml)
import pg from 'pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is not set');
  process.exit(1);
}

const client = new pg.Client({
  connectionString,
  // same SSL handling as lib/db.ts
  ssl: /supabase\.(co|com)/.test(connectionString) ? { rejectUnauthorized: false } : undefined,
  connectionTimeoutMillis: 15000,
});

try {
  await client.connect();
  const { rows } = await client.query('select now() as ts');
  console.log(`[keep-alive] DB OK at ${rows[0].ts.toISOString()}`);
} catch (err) {
  console.error('[keep-alive] DB ping failed:', err.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
