// Runs against a real Postgres (e.g. a Supabase test project) when TEST_DATABASE_URL is set; otherwise only the checks that need no database.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createApp } from '../app.js';
import { connect } from '../db.js';

const noDb = { query: async () => { throw new Error('no db in this test'); } };
async function call(app, method, path, body, token) {
  const server = app.listen(0);
  const { port } = server.address();
  try {
    const r = await fetch(`http://127.0.0.1:${port}${path}`, {
      method, headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: r.status, body: await r.json().catch(() => null) };
  } finally { server.close(); }
}

test('rejects missing token and bad input without touching the database', async () => {
  const app = createApp(noDb);
  assert.equal((await call(app, 'GET', '/homes/me')).status, 401);
  assert.equal((await call(app, 'GET', '/cook/today')).status, 401);
  assert.equal((await call(app, 'POST', '/homes', { name: '' })).status, 400);
  assert.equal((await call(app, 'GET', '/nope')).status, 404);
});

const env = process.env;
test('full family and cook flow', { skip: !env.TEST_DATABASE_URL && 'set TEST_DATABASE_URL to run against Postgres' }, async () => {
  const { readFile } = await import('node:fs/promises');
  const db = connect(env.TEST_DATABASE_URL);
  await db.query(await readFile(new URL('../schema.sql', import.meta.url), 'utf8'));
  const app = createApp(db);
  const home = (await call(app, 'POST', '/homes', { name: 'Sharma' })).body;
  const day = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
  const meal = { breakfast: ['poha'], lunch: ['rajma', 'rice'], dinner: ['dalfry', 'phulka'] };
  assert.equal((await call(app, 'PUT', '/homes/me/week', { week: Array(7).fill(meal), weekStart: day, prefs: { adults: 2, kids: 2 } }, home.token)).status, 200);
  const { code } = (await call(app, 'POST', '/homes/me/invites', { cookName: 'Sunita' }, home.token)).body;
  const cook = (await call(app, 'POST', '/cook/join', { code }, null)).body;
  assert.equal((await call(app, 'POST', '/cook/join', { code })).status, 404, 'code is single-use');
  const menu = (await call(app, 'GET', '/cook/today', null, cook.token)).body;
  assert.deepEqual(menu.homes[0].menu, meal);
  assert.equal(menu.homes[0].people, 4);
  assert.equal(menu.homes[0].portions, 3.2, 'children count 0.6 of an adult');
  await call(app, 'POST', `/cook/homes/${home.homeId}/report`, { done: { breakfast: true }, finished: ['curd'] }, cook.token);
  const status = (await call(app, 'GET', '/homes/me', null, home.token)).body;
  assert.ok(status.today[0].seenAt);
  assert.deepEqual(status.today[0].finished, ['curd']);
  assert.equal((await call(app, 'POST', '/cook/homes/999999/report', { done: {} }, cook.token)).status, 404);

  // A token unused for too long stops working.
  const spare = (await call(app, 'POST', '/homes', { name: 'Spare' })).body;
  await db.query("UPDATE tokens SET last_used_at = now() - INTERVAL '200 days' WHERE owner_id = ? AND role = 'family'", [spare.homeId]);
  assert.equal((await call(app, 'GET', '/homes/me', null, spare.token)).status, 401, 'idle token expires');
  await db.query("DELETE FROM tokens WHERE owner_id = ? AND role = 'family'", [spare.homeId]);
  await db.query('DELETE FROM homes WHERE id = ?', [spare.homeId]);

  // The cook erases herself.
  assert.equal((await call(app, 'DELETE', '/cook/me', null, cook.token)).status, 200);
  assert.equal((await call(app, 'GET', '/cook/today', null, cook.token)).status, 401);
  assert.equal((await db.query('SELECT COUNT(*) n FROM cooks WHERE id = ?', [cook.cookId]))[0][0].n, 0);

  // Signing out ends that token; then erase the home so this test leaves nothing behind.
  const again = (await call(app, 'POST', '/homes', { name: 'Second phone' })).body;
  assert.equal((await call(app, 'DELETE', '/auth/token', null, again.token)).status, 200);
  assert.equal((await call(app, 'GET', '/homes/me', null, again.token)).status, 401, 'signed out');
  await db.query('DELETE FROM homes WHERE id = ?', [again.homeId]);
  await call(app, 'DELETE', '/homes/me', null, home.token);
  await db.end();
});

test('rate limit answers 429 after too many tries', async () => {
  const app = createApp(noDb);
  const codes = [];
  for (let i = 0; i < 11; i++) codes.push((await call(app, 'POST', '/cook/join', { code: 'AAAAAA' })).status);
  assert.ok(codes.slice(0, 10).every((c) => c !== 429), 'first 10 pass the limiter');
  assert.equal(codes[10], 429);
  const off = createApp(noDb, { limits: false });
  for (let i = 0; i < 11; i++) assert.notEqual((await call(off, 'POST', '/cook/join', { code: 'AAAAAA' })).status, 429);
});

test('Google sign-in is off without a verifier and rejects bad tokens', async () => {
  assert.equal((await call(createApp(noDb), 'POST', '/auth/google', { idToken: 'x' })).status, 503);
  const app = createApp(noDb, { verifyGoogle: async () => { throw new Error('bad'); } });
  assert.equal((await call(app, 'POST', '/auth/google', { idToken: 'x' })).status, 401);
});

test('Google sign-in keeps and restores the home', { skip: !env.TEST_DATABASE_URL && 'set TEST_DATABASE_URL to run against Postgres' }, async () => {
  const { readFile } = await import('node:fs/promises');
  const db = connect(env.TEST_DATABASE_URL);
  await db.query(await readFile(new URL('../schema.sql', import.meta.url), 'utf8'));
  const run = `t${Date.now()}`;
  // The fake verifier treats the token text as the Google account id.
  const app = createApp(db, { verifyGoogle: async (t) => ({ sub: `${run}-${t}`, email: `${t}@example.com`, givenName: 'Asha' }) });
  try {
    // A family that started without signing in keeps its home and week.
    const home = (await call(app, 'POST', '/homes', { name: 'Sharma' })).body;
    const day = new Date().toISOString().slice(0, 10);
    const meal = { breakfast: ['poha'], lunch: ['rajma'], dinner: ['phulka'] };
    const profile = { lang: 'hi', faiths: ['Jain'], cook: { name: 'Sunita' } };
    await call(app, 'PUT', '/homes/me/week', { week: Array(7).fill(meal), weekStart: day, prefs: { adults: 2 }, profile }, home.token);
    const first = (await call(app, 'POST', '/auth/google', { idToken: 'a' }, home.token)).body;
    assert.equal(first.homeId, home.homeId);
    assert.equal(first.returning, false);
    // Signing in again on a fresh phone gives the same home back, with its week.
    const again = (await call(app, 'POST', '/auth/google', { idToken: 'a' })).body;
    assert.equal(again.homeId, home.homeId);
    assert.equal(again.returning, true);
    assert.deepEqual(again.week[0], meal);
    assert.deepEqual(again.profile, profile);
    // Another Google account cannot take that home, even with its token.
    const other = (await call(app, 'POST', '/auth/google', { idToken: 'b' }, home.token)).body;
    assert.notEqual(other.homeId, home.homeId);
    assert.equal(other.week, null);
    for (const t of [first.token, other.token]) await call(app, 'DELETE', '/homes/me', null, t);
    assert.equal((await db.query('SELECT COUNT(*) n FROM accounts WHERE google_sub LIKE ?', [`${run}-%`]))[0][0].n, 0, 'erase removes the account');
  } finally { await db.end(); }
});

test('admin stats need the key; privacy page is public', async () => {
  assert.equal((await call(createApp(noDb), 'GET', '/admin/stats')).status, 503, 'off without a key');
  const app = createApp(noDb, { adminKey: 'right-key' });
  assert.equal((await call(app, 'GET', '/admin/stats')).status, 401);
  const r = await fetchText(app, '/privacy');
  assert.equal(r.status, 200);
  assert.match(r.text, /Aahar privacy policy/);
  assert.match((await fetchText(app, '/admin')).text, /Admin key/);
});

test('admin stats add up against the database', { skip: !env.TEST_DATABASE_URL && 'set TEST_DATABASE_URL to run against Postgres' }, async () => {
  const db = connect(env.TEST_DATABASE_URL);
  const app = createApp(db, { adminKey: 'k' });
  try {
    const before = (await callKey(app, '/admin/stats', 'k')).body;
    const home = (await call(app, 'POST', '/homes', { name: 'Stats check' })).body;
    const after = (await callKey(app, '/admin/stats', 'k')).body;
    assert.equal(after.totals.families, before.totals.families + 1);
    assert.equal(after.daily.length, 14);
    assert.ok(after.daily[0].newFamilies >= 1, 'today counts the new family');
    await call(app, 'DELETE', '/homes/me', null, home.token);
  } finally { await db.end(); }
});

async function fetchText(app, path) {
  const server = app.listen(0);
  try {
    const r = await fetch(`http://127.0.0.1:${server.address().port}${path}`);
    return { status: r.status, text: await r.text() };
  } finally { server.close(); }
}
async function callKey(app, path, key) {
  const server = app.listen(0);
  try {
    const r = await fetch(`http://127.0.0.1:${server.address().port}${path}`, { headers: { 'x-admin-key': key } });
    return { status: r.status, body: await r.json() };
  } finally { server.close(); }
}

test('cook invite link serves the cook page with dish names', async () => {
  const r = await fetchText(createApp(noDb), '/c/AB12CD');
  assert.equal(r.status, 200);
  assert.match(r.text, /Aahar · कुक/);
  assert.match(r.text, /"poha":\["Vegetable poha"/);
});

test('app-link files stay off until their IDs are set', async () => {
  const off = createApp(noDb);
  assert.equal((await call(off, 'GET', '/.well-known/apple-app-site-association')).status, 404);
  assert.equal((await call(off, 'GET', '/.well-known/assetlinks.json')).status, 404);
  const on = createApp(noDb, { appLinks: { appleTeamId: 'ABCDE12345', androidSha256: 'AA:BB', playStoreUrl: 'https://play.google.com/store/apps/details?id=com.aahar.app' } });
  const ios = await call(on, 'GET', '/.well-known/apple-app-site-association');
  assert.deepEqual(ios.body.applinks.details[0].appIDs, ['ABCDE12345.com.aahar.app']);
  const android = await call(on, 'GET', '/.well-known/assetlinks.json');
  assert.equal(android.body[0].target.package_name, 'com.aahar.app');
  assert.deepEqual(android.body[0].target.sha256_cert_fingerprints, ['AA:BB']);
  assert.match((await fetchText(on, '/c/AB12CD')).text, /play\.google\.com/);
});

test('cook page script parses, with and without store pages', async () => {
  const { cookPage } = await import('../pages.js');
  for (const stores of [{ appStore: '', playStore: '' }, { appStore: 'https://apps.apple.com/x', playStore: 'https://play.google.com/x' }]) {
    const html = cookPage({ poha: ['Poha', 'पोहा', 15] }, stores);
    assert.doesNotThrow(() => new Function(html.split('<script>')[1].split('</script>')[0]));
  }
});

test('family routes need a family sign-in', async () => {
  const app = createApp(noDb);
  for (const [m, p] of [['GET', '/families'], ['POST', '/families'], ['POST', '/families/1/open'], ['PUT', '/homes/me/name']]) {
    assert.equal((await call(app, m, p, m === 'GET' ? null : { name: 'x' })).status, 401, `${m} ${p}`);
  }
});

test('a cook saving her name and number needs her sign-in', async () => {
  assert.equal((await call(createApp(noDb), 'PUT', '/cook/me', { name: 'Sunita', phone: '9876543210' })).status, 401);
});
