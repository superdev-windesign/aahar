import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';

const db = await mysql.createConnection({
  host: process.env.DB_HOST, port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME,
  multipleStatements: true,
});
await db.query(await readFile(new URL('./schema.sql', import.meta.url), 'utf8'));
await db.end();
console.log('Tables ready');
