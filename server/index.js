import 'dotenv/config';
import mysql from 'mysql2/promise';
import { createApp } from './app.js';

const db = mysql.createPool({
  host: process.env.DB_HOST, port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME,
  connectionLimit: 5, timezone: '+05:30', dateStrings: ['DATE'],
});
const port = Number(process.env.PORT ?? 3000);
createApp(db, { corsOrigin: process.env.CORS_ORIGIN ?? '*' }).listen(port, () => console.log(`Aahar API on ${port}`));
