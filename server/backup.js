// Database backup: every Aahar table to one gzipped JSON file, keeping the newest KEEP files.
//   node backup.js                 write backups/aahar-<time>.json.gz
//   node backup.js restore <file>  load a backup into an EMPTY database (refuses otherwise);
//                                  run `npm run migrate` first so the tables exist
import 'dotenv/config';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';

// Parents before children, so a restore satisfies the foreign keys.
export const TABLES = ['homes', 'cooks', 'home_cooks', 'tokens', 'invites', 'reports', 'events', 'accounts'];
export const KEEP = 14;

export async function dump(db) {
  const out = { app: 'aahar', at: new Date().toISOString(), tables: {} };
  for (const t of TABLES) out.tables[t] = (await db.query(`SELECT * FROM ${t}`))[0];
  return out;
}

export async function writeBackup(db, dir) {
  await mkdir(dir, { recursive: true });
  const data = await dump(db);
  const file = join(dir, `aahar-${data.at.replace(/[:.]/g, '-')}.json.gz`);
  await writeFile(file, gzipSync(JSON.stringify(data)));
  const old = (await readdir(dir)).filter((f) => /^aahar-.*\.json\.gz$/.test(f)).sort().reverse().slice(KEEP);
  for (const f of old) await rm(join(dir, f));
  return { file, rows: Object.fromEntries(TABLES.map((t) => [t, data.tables[t].length])), removed: old.length };
}

export async function restore(db, buf) {
  const data = JSON.parse(gunzipSync(buf).toString('utf8'));
  if (data.app !== 'aahar') throw new Error('not an Aahar backup');
  for (const t of TABLES) {
    const [[{ n }]] = await db.query(`SELECT COUNT(*) n FROM ${t}`);
    if (n) throw new Error(`table ${t} is not empty; restore only into an empty database`);
  }
  for (const t of TABLES) {
    for (const row of data.tables[t] ?? []) {
      // JSON columns come back as objects; store them as JSON text again.
      const vals = Object.values(row).map((v) => (v && typeof v === 'object' ? JSON.stringify(v) : v));
      const cols = Object.keys(row).map((c) => `"${c}"`).join(',');
      await db.query(`INSERT INTO ${t} (${cols}) VALUES (${vals.map(() => '?').join(',')})`, vals);
    }
  }
  // Rows came in with their own ids; move each id counter past them so new rows don't collide.
  for (const t of ['homes', 'cooks', 'events']) {
    await db.query(`SELECT setval(pg_get_serial_sequence('${t}', 'id'), COALESCE((SELECT MAX(id) FROM ${t}), 0) + 1, false)`);
  }
  return Object.fromEntries(TABLES.map((t) => [t, (data.tables[t] ?? []).length]));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { connect } = await import('./db.js');
  const db = connect();
  try {
    if (process.argv[2] === 'restore') console.log('restored', await restore(db, await readFile(process.argv[3])));
    else console.log(await writeBackup(db, process.env.BACKUP_DIR ?? new URL('./backups', import.meta.url).pathname.replace(/^\/(\w:)/, '$1')));
  } catch (e) { console.error(e.message); process.exitCode = 1; } finally { await db.end(); }
}
