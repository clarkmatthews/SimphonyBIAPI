import fs from 'fs';

// PGSSLMODE=require (or verify-full) enables TLS to Postgres, e.g. Amazon RDS.
// Set PGSSLROOTCERT to a CA bundle path (RDS global bundle) to verify the server.
export function pgSsl() {
  const mode = (process.env.PGSSLMODE || '').toLowerCase();
  if (!mode || mode === 'disable') return undefined;
  const caPath = process.env.PGSSLROOTCERT;
  if (caPath) return { ca: fs.readFileSync(caPath, 'utf8'), rejectUnauthorized: true };
  // 'require' without a CA encrypts but does not verify, matching libpq semantics.
  return { rejectUnauthorized: mode === 'verify-full' || mode === 'verify-ca' };
}
