import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { connect } from './db.js';

// schema.sql only uses IF NOT EXISTS, so running it again is safe.
const db = connect();
await db.query(await readFile(new URL('./schema.sql', import.meta.url), 'utf8'));
await db.end();
console.log('Tables ready');
