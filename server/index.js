import 'dotenv/config';
import { OAuth2Client } from 'google-auth-library';
import mysql from 'mysql2/promise';
import { createApp } from './app.js';

const db = mysql.createPool({
  host: process.env.DB_HOST, port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME,
  connectionLimit: 5, timezone: '+05:30', dateStrings: ['DATE'],
});

// Comma-separated OAuth client IDs (web, iOS, Android) whose Google ID tokens are accepted.
const googleIds = (process.env.GOOGLE_CLIENT_IDS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
const google = new OAuth2Client();
const verifyGoogle = googleIds.length ? async (idToken) => {
  const p = (await google.verifyIdToken({ idToken, audience: googleIds })).getPayload();
  if (!p?.sub || p.email_verified === false) throw new Error('bad token');
  return { sub: p.sub, email: p.email, givenName: p.given_name };
} : undefined;

const port = Number(process.env.PORT ?? 3000);
createApp(db, {
  corsOrigin: process.env.CORS_ORIGIN ?? '*', verifyGoogle,
  adminKey: process.env.ADMIN_KEY ?? '', privacyContact: process.env.PRIVACY_CONTACT ?? '',
})
  .listen(port, () => console.log(`Aahar API on ${port}${verifyGoogle ? ', Google sign-in on' : ''}`));
