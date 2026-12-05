import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';

const db = await mysql.createConnection({
  host: process.env.DB_HOST, port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME,
  multipleStatements: true,
});
await db.query(await readFile(new URL('./schema.sql', import.meta.url), 'utf8'));

// Columns added after tables already existed. CREATE TABLE IF NOT EXISTS does not add them.
const added = [
  ['homes', 'profile', 'JSON NULL AFTER week_start'],
  ['tokens', 'last_used_at', 'TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP'],
];
for (const [table, column, type] of added) {
  const [rows] = await db.query('SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?', [table, column]);
  if (!rows.length) await db.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${type}`);
}
await db.end();
console.log('Tables ready');
