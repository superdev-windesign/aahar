// Daily housekeeping: removes data nobody can use any more.
//   node cleanup.js            delete, and print how many rows went
//   node cleanup.js --dry-run  only count
// Run it from a Coolify scheduled task (see BACKEND.md, section 8.1).
import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import { TOKEN_IDLE_DAYS } from './app.js';

/** Days a cook with no homes is kept, so a family that removed her by mistake can invite her back. */
export const ORPHAN_COOK_DAYS = 30;
/** Days an expired or used invite is kept (for the pilot numbers), then deleted. */
export const OLD_INVITE_DAYS = 30;
/** Days of usage events kept. */
export const EVENT_DAYS = 365;

// Each step: a name, the rows it would remove (WHERE), and the table.
export const STEPS = [
  // Tokens nobody can sign in with any more (app.js refuses them after TOKEN_IDLE_DAYS).
  { name: 'dead tokens', table: 'tokens', where: `last_used_at < now() - INTERVAL '${TOKEN_IDLE_DAYS} days'` },
  // Tokens whose family home or cook was erased.
  { name: 'orphan tokens', table: 'tokens', where: `(role = 'family' AND owner_id NOT IN (SELECT id FROM homes))
      OR (role = 'cook' AND owner_id NOT IN (SELECT id FROM cooks))` },
  { name: 'old invites', table: 'invites', where: `COALESCE(used_at, expires_at) < now() - INTERVAL '${OLD_INVITE_DAYS} days'` },
  // A cook in no home, not active for ORPHAN_COOK_DAYS. Her tokens and events go with the next steps.
  { name: 'cooks with no homes', table: 'cooks', where: `created_at < now() - INTERVAL '${ORPHAN_COOK_DAYS} days'
      AND id NOT IN (SELECT cook_id FROM home_cooks)
      AND id NOT IN (SELECT owner_id FROM tokens WHERE role = 'cook' AND last_used_at > now() - INTERVAL '${ORPHAN_COOK_DAYS} days')` },
  { name: 'tokens of removed cooks', table: 'tokens', where: `role = 'cook' AND owner_id NOT IN (SELECT id FROM cooks)` },
  { name: 'events of removed owners', table: 'events', where: `(role = 'family' AND owner_id NOT IN (SELECT id FROM homes))
      OR (role = 'cook' AND owner_id NOT IN (SELECT id FROM cooks))` },
  { name: 'old events', table: 'events', where: `at < now() - INTERVAL '${EVENT_DAYS} days'` },
];

/** Runs every step in order. Returns { name: rows }. */
export async function cleanup(db, { dryRun = false } = {}) {
  const out = {};
  for (const s of STEPS) {
    const sql = dryRun ? `SELECT COUNT(*) AS n FROM ${s.table} WHERE ${s.where}` : `DELETE FROM ${s.table} WHERE ${s.where}`;
    const [rows, r] = await db.query(sql);
    out[s.name] = dryRun ? Number(rows[0].n) : r.rowCount;
  }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { connect } = await import('./db.js');
  const db = connect();
  try {
    console.log(await cleanup(db, { dryRun: process.argv.includes('--dry-run') }));
  } catch (e) { console.error(e.message); process.exitCode = 1; } finally { await db.end(); }
}
