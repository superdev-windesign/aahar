import 'dotenv/config';
import { OAuth2Client } from 'google-auth-library';
import { createApp } from './app.js';
import { connect } from './db.js';

const db = connect();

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
  appLinks: {
    appleTeamId: process.env.APPLE_TEAM_ID ?? '', iosBundleId: process.env.IOS_BUNDLE_ID ?? '',
    androidPackage: process.env.ANDROID_PACKAGE ?? '', androidSha256: process.env.ANDROID_SHA256 ?? '',
    appStoreUrl: process.env.APP_STORE_URL ?? '', playStoreUrl: process.env.PLAY_STORE_URL ?? '',
  },
})
  .listen(port, () => console.log(`Aahar API on ${port}${verifyGoogle ? ', Google sign-in on' : ''}`));
