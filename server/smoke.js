// Checks a running server end to end: a family makes a plan and an invite, a cook joins, sees today's
// menu and marks it cooked, and the family sees that. Makes one test family and cook, then erases both.
// Usage: node smoke.js https://your-server
const base = (process.argv[2] ?? '').replace(/\/$/, '');
if (!/^https?:\/\//.test(base)) { console.error('Usage: node smoke.js https://your-server'); process.exit(1); }

const call = async (method, path, body, token) => {
  const r = await fetch(base + path, {
    method, signal: AbortSignal.timeout(20_000),
    headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const text = await r.text();
  let data = text;
  try { data = JSON.parse(text); } catch { /* a page, not JSON */ }
  return { status: r.status, data };
};
let failed = 0;
const check = (what, ok, got) => {
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : `  got ${JSON.stringify(got)?.slice(0, 160)}`}`);
};

const menu = { breakfast: ['poha'], lunch: ['masoor', 'phulka'], dinner: ['daltadka', 'phulka'] };
// Same day as the server (India): a week that started on this Monday.
const now = new Date(Date.now() + 5.5 * 36e5);
const weekStart = new Date(now - ((now.getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10);
let family, cook, second;
try {
  let r = await call('GET', '/health');
  check('server and database are up', r.data.ok === true, r);

  r = await call('POST', '/homes', { name: 'Smoke test' });
  family = r.data.token;
  check('a family starts', r.status === 201 && !!family, r.status);
  r = await call('PUT', '/homes/me/week', { week: Array(7).fill(menu), weekStart, prefs: { adults: 2, kids: 1, seniors: 0 }, profile: { lang: 'en' } }, family);
  check('its week is saved', r.status === 200, r);
  r = await call('GET', '/families', null, family);
  check('its families are listed', r.data.families?.length === 1, r);
  r = await call('POST', '/families', { name: 'Smoke test 2' }, family);
  second = r.data.token;
  check('a second family can be added', r.status === 201, r.status);

  r = await call('POST', '/homes/me/invites', { cookName: 'Cook', lang: 'hi', canReport: true }, family);
  const code = r.data.code;
  check('an invite code is made', r.status === 201 && code?.length === 6, r);
  r = await call('GET', `/c/${code}`);
  check('the invite link opens a page', r.status === 200 && String(r.data).includes('<html'), r.status);

  r = await call('POST', '/cook/join', { code });
  cook = r.data.token;
  const homeId = r.data.homeId;
  check('the cook joins with the code', r.status === 201 && !!cook, r.status);
  r = await call('POST', '/cook/join', { code });
  check('a used code does not work again', r.status === 404, r.status);
  r = await call('GET', '/cook/today', null, cook);
  check("she sees today's menu", r.data.homes?.[0]?.menu?.lunch?.[0] === 'masoor', r);
  r = await call('POST', `/cook/homes/${homeId}/report`, { done: { lunch: true }, finished: ['atta'] }, cook);
  check('she marks lunch cooked and atta finished', r.status === 200, r);

  r = await call('GET', '/homes/me', null, family);
  const t = r.data.today?.[0];
  check('the family sees she joined', r.data.cooks?.length === 1, r);
  check('the family sees lunch is cooked', !!t?.seenAt && t.done.lunch === true, t);
  check('the family sees atta is finished', t?.finished?.includes('atta'), t);
  r = await call('DELETE', '/homes/me/finished/atta', null, family);
  r = await call('GET', '/homes/me', null, family);
  check('the family clears it after buying', r.data.today?.[0]?.finished?.length === 0, r.data.today);
} catch (e) {
  check('the run finished', false, String(e));
} finally {
  for (const [what, path, token] of [['cook', '/cook/me', cook], ['second family', '/homes/me', second], ['family', '/homes/me', family]]) {
    if (!token) continue;
    const r = await call('DELETE', path, null, token).catch((e) => ({ status: String(e) }));
    check(`the test ${what} is erased`, r.status === 200, r.status);
  }
}
for (const [what, path] of [['iPhone app links', '/.well-known/apple-app-site-association'], ['Android app links', '/.well-known/assetlinks.json']]) {
  const r = await call('GET', path).catch(() => ({ status: 0 }));
  console.log(`info ${what}: ${r.status === 200 ? 'on' : 'off (not set up yet)'}`);
}
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exitCode = failed ? 1 : 0;
