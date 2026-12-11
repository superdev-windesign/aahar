import crypto from 'node:crypto';
import express from 'express';
import { mountAdmin } from './admin.js';
import { readFileSync } from 'node:fs';
import { cookPage, privacyPage } from './pages.js';

const DISHES = JSON.parse(readFileSync(new URL('./dishes.json', import.meta.url), 'utf8'));

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const newToken = () => crypto.randomBytes(32).toString('base64url');
// No 0/O/1/I, so codes are easy to read out over the phone.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from(crypto.randomBytes(6), (b) => ALPHABET[b % ALPHABET.length]).join('');
const today = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10); // India date
const json = (v) => (v == null ? null : typeof v === 'string' ? JSON.parse(v) : v);
const name = (v) => typeof v === 'string' && v.trim().length > 0 && v.trim().length <= 80;

/** A token unused for this many days stops working. Each use keeps it alive. */
export const TOKEN_IDLE_DAYS = 180;
const FRESH = `last_used_at > now() - INTERVAL '${TOKEN_IDLE_DAYS} days'`;

/**
 * Per-IP fixed-window limiter, kept in memory (the API runs as one Node process).
 * Answers 429 once `max` requests arrive within `windowMs`.
 */
export function limiter(max, windowMs) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    if (hits.size > 10_000) for (const [k, v] of hits) if (v.until <= now) hits.delete(k);
    const key = req.ip ?? 'unknown';
    let h = hits.get(key);
    if (!h || h.until <= now) { h = { n: 0, until: now + windowMs }; hits.set(key, h); }
    if (++h.n > max) {
      res.set('Retry-After', String(Math.ceil((h.until - now) / 1000)));
      return res.status(429).json({ error: 'too many tries, wait a little' });
    }
    next();
  };
}

/**
 * `db` is the Postgres pool from db.js (or anything with the same `query`: `?` placeholders, returns [rows]).
 * `verifyGoogle(idToken)` resolves to { sub, email, givenName } or throws; without it Google sign-in is off.
 * `limits: false` turns rate limits off (tests).
 */
export function createApp(db, { corsOrigin = '*', verifyGoogle, limits = true, adminKey = '', privacyContact = '', appLinks: links = {} } = {}) {
  const app = express();
  app.disable('x-powered-by');
  // Hostinger runs the app behind one proxy: trust exactly that hop, so req.ip is the caller.
  app.set('trust proxy', 1);
  const limit = (max, minutes) => (limits ? limiter(max, minutes * 60_000) : (req, res, next) => next());
  app.use(express.json({ limit: '200kb' }));
  app.use((req, res, next) => {
    res.set('Access-Control-Allow-Origin', corsOrigin);
    res.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });
  const q = async (sql, params) => (await db.query(sql, params))[0];
  const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);

  async function issue(role, ownerId) {
    const token = newToken();
    await q('INSERT INTO tokens (hash, role, owner_id) VALUES (?, ?, ?)', [sha(token), role, ownerId]);
    return token;
  }
  const auth = (role) => (req, res, next) => {
    (async () => {
      const token = (req.get('authorization') ?? '').replace(/^Bearer /, '');
      const hash = token ? sha(token) : '';
      const [row] = token ? await q(`SELECT owner_id, last_used_at < now() - INTERVAL '1 day' AS stale FROM tokens
        WHERE hash = ? AND role = ? AND ${FRESH}`, [hash, role]) : [];
      if (!row) return res.status(401).json({ error: 'not signed in' });
      // Touch at most once a day, so most requests stay read-only.
      if (row.stale) await q('UPDATE tokens SET last_used_at = now() WHERE hash = ?', [hash]);
      req.owner = row.owner_id;
      next();
    })().catch(next);
  };

  const cookHome = async (cookId, homeId) =>
    (await q('SELECT can_report FROM home_cooks WHERE cook_id = ? AND home_id = ?', [cookId, homeId]))[0];

  app.get('/health', wrap(async (req, res) => { await q('SELECT 1'); res.json({ ok: true }); }));

  // ---- Family ----
  app.post('/homes', limit(20, 60), wrap(async (req, res) => {
    if (!name(req.body?.name)) return res.status(400).json({ error: 'name required' });
    const [r] = await q('INSERT INTO homes (name) VALUES (?) RETURNING id', [req.body.name.trim()]);
    res.status(201).json({ homeId: r.id, token: await issue('family', r.id) });
  }));

  // Google sign-in. A returning account gets its home back. A new account gets the home of the
  // family token it sends (so a family that started without signing in keeps its plan), or a new home.
  app.post('/auth/google', limit(30, 15), wrap(async (req, res) => {
    if (!verifyGoogle) return res.status(503).json({ error: 'Google sign-in is not set up' });
    let g;
    try { g = await verifyGoogle(String(req.body?.idToken ?? '')); } catch { return res.status(401).json({ error: 'Google sign-in failed' }); }
    let [acc] = await q('SELECT home_id FROM accounts WHERE google_sub = ?', [g.sub]);
    let returning = !!acc;
    if (!acc) {
      const bearer = (req.get('authorization') ?? '').replace(/^Bearer /, '');
      const [tok] = bearer ? await q(`SELECT owner_id FROM tokens WHERE hash = ? AND role = 'family' AND ${FRESH}`, [sha(bearer)]) : [];
      const [taken] = tok ? await q('SELECT 1 FROM accounts WHERE home_id = ?', [tok.owner_id]) : [];
      let homeId = tok && !taken ? tok.owner_id : null;
      if (!homeId) {
        const homeName = g.givenName ? `${g.givenName.slice(0, 70)}'s home` : 'My home';
        homeId = (await q('INSERT INTO homes (name) VALUES (?) RETURNING id', [homeName]))[0].id;
      }
      await q('INSERT INTO accounts (google_sub, email, home_id) VALUES (?, ?, ?)', [g.sub, g.email ?? null, homeId]);
      acc = { home_id: homeId };
      returning = false;
    }
    const [h] = await q('SELECT prefs, week, week_start, profile FROM homes WHERE id = ?', [acc.home_id]);
    res.json({
      homeId: acc.home_id, token: await issue('family', acc.home_id), returning, email: g.email ?? null,
      prefs: json(h.prefs), week: json(h.week), weekStart: h.week_start, profile: json(h.profile),
    });
  }));

  app.get('/homes/me', auth('family'), wrap(async (req, res) => {
    const [h] = await q('SELECT id, name, prefs, week, week_start FROM homes WHERE id = ?', [req.owner]);
    const cooks = await q('SELECT c.id, c.name, c.lang, c.phone, hc.can_report FROM cooks c JOIN home_cooks hc ON hc.cook_id = c.id WHERE hc.home_id = ?', [req.owner]);
    const reports = await q('SELECT cook_id, seen_at, done, finished FROM reports WHERE home_id = ? AND day = ?', [req.owner, today()]);
    res.json({
      id: h.id, name: h.name, prefs: json(h.prefs), week: json(h.week), weekStart: h.week_start,
      cooks: cooks.map((c) => ({ id: c.id, name: c.name, lang: c.lang, phone: c.phone ?? '', canReport: !!c.can_report })),
      today: reports.map((r) => ({ cookId: r.cook_id, seenAt: r.seen_at, done: json(r.done) ?? {}, finished: json(r.finished) ?? [] })),
    });
  }));

  app.put('/homes/me/week', auth('family'), wrap(async (req, res) => {
    const { week, weekStart, prefs, profile } = req.body ?? {};
    if (!Array.isArray(week) || week.length !== 7 || !/^\d{4}-\d{2}-\d{2}$/.test(weekStart ?? '')) {
      return res.status(400).json({ error: 'week (7 days) and weekStart (YYYY-MM-DD) required' });
    }
    // profile: the family's other settings (language, festivals, own dishes, cook), kept so a new phone gets them back.
    const p = profile && typeof profile === 'object' && !Array.isArray(profile) ? JSON.stringify(profile) : null;
    if (p && p.length > 100_000) return res.status(413).json({ error: 'profile too large' });
    await q('UPDATE homes SET week = ?, week_start = ?, prefs = ?, profile = COALESCE(?, profile) WHERE id = ?', [JSON.stringify(week), weekStart, JSON.stringify(prefs ?? null), p, req.owner]);
    res.json({ ok: true });
  }));

  /** Family clears an item after buying it. */
  app.delete('/homes/me/finished/:item', auth('family'), wrap(async (req, res) => {
    const rows = await q('SELECT cook_id, day, finished FROM reports WHERE home_id = ? AND day >= ?::date - 30', [req.owner, today()]);
    for (const r of rows) {
      const list = json(r.finished) ?? [];
      if (list.includes(req.params.item)) {
        await q('UPDATE reports SET finished = ? WHERE home_id = ? AND cook_id = ? AND day = ?', [JSON.stringify(list.filter((x) => x !== req.params.item)), req.owner, r.cook_id, r.day]);
      }
    }
    res.json({ ok: true });
  }));

  app.post('/homes/me/invites', auth('family'), wrap(async (req, res) => {
    const { cookName, lang = 'hi', canReport = true } = req.body ?? {};
    if (!name(cookName) || !['hi', 'en'].includes(lang)) return res.status(400).json({ error: 'cookName and lang (hi or en) required' });
    for (let i = 0; i < 5; i++) {
      const code = newCode();
      try {
        await q("INSERT INTO invites (code, home_id, cook_name, cook_lang, can_report, expires_at) VALUES (?, ?, ?, ?, ?, now() + INTERVAL '7 days')",
          [code, req.owner, cookName.trim(), lang, !!canReport]);
        return res.status(201).json({ code, expiresInDays: 7 });
      } catch (e) { if (e.code !== '23505') throw e; } // 23505 = unique violation: code taken, try another
    }
    throw new Error('could not make a unique code');
  }));

  app.delete('/homes/me/cooks/:cookId', auth('family'), wrap(async (req, res) => {
    await q('DELETE FROM home_cooks WHERE home_id = ? AND cook_id = ?', [req.owner, Number(req.params.cookId)]);
    res.json({ ok: true });
  }));

  /** Download my data, and erase it. */
  app.get('/homes/me/export', auth('family'), wrap(async (req, res) => {
    const [home] = await q('SELECT * FROM homes WHERE id = ?', [req.owner]);
    const reports = await q('SELECT * FROM reports WHERE home_id = ?', [req.owner]);
    const events = await q("SELECT name, data, at FROM events WHERE role = 'family' AND owner_id = ?", [req.owner]);
    res.json({ home, reports, events });
  }));
  // ---- More than one family ----
  // A signed-in account can run several families (its own home, parents' home…). A family that has
  // not signed in is a group of one. The family token of any of them lists, adds and opens the others.
  const accountOf = async (homeId) => {
    const [a] = await q('SELECT google_sub FROM accounts WHERE home_id = ? UNION SELECT google_sub FROM account_homes WHERE home_id = ?', [homeId, homeId]);
    return a?.google_sub ?? null;
  };
  const familiesOf = async (homeId) => {
    const sub = await accountOf(homeId);
    if (!sub) return q('SELECT id, name FROM homes WHERE id = ?', [homeId]);
    return q(`SELECT h.id, h.name FROM homes h WHERE h.id IN (SELECT home_id FROM accounts WHERE google_sub = ?
      UNION SELECT home_id FROM account_homes WHERE google_sub = ?) ORDER BY h.id`, [sub, sub]);
  };
  app.get('/families', auth('family'), wrap(async (req, res) => {
    res.json({ families: (await familiesOf(req.owner)).map((h) => ({ homeId: h.id, name: h.name, current: h.id === req.owner })) });
  }));
  app.post('/families', auth('family'), limit(20, 60), wrap(async (req, res) => {
    if (!name(req.body?.name)) return res.status(400).json({ error: 'name required' });
    const sub = await accountOf(req.owner);
    if (sub && (await familiesOf(req.owner)).length >= 10) return res.status(409).json({ error: 'up to 10 families' });
    const [h] = await q('INSERT INTO homes (name) VALUES (?) RETURNING id', [req.body.name.trim()]);
    if (sub) await q('INSERT INTO account_homes (google_sub, home_id) VALUES (?, ?)', [sub, h.id]);
    res.status(201).json({ homeId: h.id, token: await issue('family', h.id), linked: !!sub });
  }));
  app.post('/families/:homeId/open', auth('family'), wrap(async (req, res) => {
    const id = Number(req.params.homeId);
    if (!(await familiesOf(req.owner)).some((h) => h.id === id)) return res.status(404).json({ error: 'not your family' });
    const [h] = await q('SELECT name, prefs, week, week_start, profile FROM homes WHERE id = ?', [id]);
    res.json({ homeId: id, name: h.name, token: await issue('family', id), prefs: json(h.prefs), week: json(h.week), weekStart: h.week_start, profile: json(h.profile) });
  }));
  app.put('/homes/me/name', auth('family'), wrap(async (req, res) => {
    if (!name(req.body?.name)) return res.status(400).json({ error: 'name required' });
    await q('UPDATE homes SET name = ? WHERE id = ?', [req.body.name.trim(), req.owner]);
    res.json({ ok: true });
  }));

  app.delete('/homes/me', auth('family'), wrap(async (req, res) => {
    // Erasing an account's first family erases the account, so its other families go with it.
    const [primary] = await q('SELECT google_sub FROM accounts WHERE home_id = ?', [req.owner]);
    const extra = primary ? (await q('SELECT home_id FROM account_homes WHERE google_sub = ?', [primary.google_sub])).map((r) => r.home_id) : [];
    for (const id of extra) {
      await q("DELETE FROM events WHERE role = 'family' AND owner_id = ?", [id]);
      await q("DELETE FROM tokens WHERE role = 'family' AND owner_id = ?", [id]);
      await q('DELETE FROM homes WHERE id = ?', [id]);
    }
    await q("DELETE FROM events WHERE role = 'family' AND owner_id = ?", [req.owner]);
    await q("DELETE FROM tokens WHERE role = 'family' AND owner_id = ?", [req.owner]);
    await q('DELETE FROM homes WHERE id = ?', [req.owner]);
    res.json({ ok: true });
  }));

  // ---- Cook ----
  /** A cook joins with a code. Send her existing token to add another home to the same account. */
  // 10 tries per 15 minutes per IP makes guessing a 6-letter code impractical.
  app.post('/cook/join', limit(10, 15), wrap(async (req, res) => {
    const code = String(req.body?.code ?? '').toUpperCase().replace(/\s/g, '');
    const [inv] = await q('SELECT * FROM invites WHERE code = ? AND used_at IS NULL AND expires_at > now()', [code]);
    if (!inv) return res.status(404).json({ error: 'code not found or expired' });
    const token = (req.get('authorization') ?? '').replace(/^Bearer /, '');
    const [existing] = token ? await q(`SELECT owner_id FROM tokens WHERE hash = ? AND role = 'cook' AND ${FRESH}`, [sha(token)]) : [];
    let cookId = existing?.owner_id;
    if (!cookId) cookId = (await q('INSERT INTO cooks (name, lang) VALUES (?, ?) RETURNING id', [inv.cook_name, inv.cook_lang]))[0].id;
    await q('INSERT INTO home_cooks (home_id, cook_id, can_report) VALUES (?, ?, ?) ON CONFLICT (home_id, cook_id) DO UPDATE SET can_report = EXCLUDED.can_report', [inv.home_id, cookId, inv.can_report]);
    await q('UPDATE invites SET used_at = now() WHERE code = ?', [code]);
    res.status(201).json({ cookId, homeId: inv.home_id, token: existing ? token : await issue('cook', cookId) });
  }));

  /** Every home the cook works in, with today's menu. Opening it marks the menu as seen. */
  app.get('/cook/today', auth('cook'), wrap(async (req, res) => {
    const [cook] = await q('SELECT name, lang FROM cooks WHERE id = ?', [req.owner]);
    const homes = await q('SELECT h.id, h.name, h.week, h.week_start, h.prefs, hc.can_report FROM homes h JOIN home_cooks hc ON hc.home_id = h.id WHERE hc.cook_id = ?', [req.owner]);
    const day = today();
    const out = [];
    for (const h of homes) {
      const week = json(h.week);
      const start = h.week_start ? new Date(h.week_start).toISOString().slice(0, 10) : null;
      const offset = start ? Math.round((Date.parse(day) - Date.parse(start)) / 864e5) : -1;
      await q('INSERT INTO reports (home_id, cook_id, day, seen_at) VALUES (?, ?, ?, now()) ON CONFLICT (home_id, cook_id, day) DO UPDATE SET seen_at = COALESCE(reports.seen_at, now())', [h.id, req.owner, day]);
      const [r] = await q('SELECT done, finished FROM reports WHERE home_id = ? AND cook_id = ? AND day = ?', [h.id, req.owner, day]);
      const prefs = json(h.prefs);
      out.push({
        homeId: h.id, name: h.name, canReport: !!h.can_report,
        // people = head count for display; portions scales quantities, same formula as the app (child 0.6, senior 0.8).
        people: prefs ? (prefs.adults ?? 0) + (prefs.kids ?? 0) + (prefs.seniors ?? 0) : null,
        portions: prefs ? Math.round(((prefs.adults ?? 0) + (prefs.kids ?? 0) * 0.6 + (prefs.seniors ?? 0) * 0.8) * 10) / 10 : null,
        menu: week && offset >= 0 && offset < 7 ? week[offset] : null,
        done: json(r?.done) ?? {}, finished: json(r?.finished) ?? [],
      });
    }
    res.json({ name: cook.name, lang: cook.lang, day, homes: out });
  }));

  /** Partial update: done = { breakfast: true }, finished = full list of finished item ids. */
  app.post('/cook/homes/:homeId/report', auth('cook'), wrap(async (req, res) => {
    const homeId = Number(req.params.homeId);
    const link = await cookHome(req.owner, homeId);
    if (!link) return res.status(404).json({ error: 'not your home' });
    const { done, finished } = req.body ?? {};
    if (finished !== undefined && !link.can_report) return res.status(403).json({ error: 'this home has reporting switched off' });
    if (finished !== undefined && (!Array.isArray(finished) || finished.length > 100 || !finished.every((x) => typeof x === 'string' && x.length <= 40))) {
      return res.status(400).json({ error: 'finished must be a list of item ids' });
    }
    const day = today();
    const [r] = await q('SELECT done FROM reports WHERE home_id = ? AND cook_id = ? AND day = ?', [homeId, req.owner, day]);
    const mergedDone = { ...(json(r?.done) ?? {}), ...(done && typeof done === 'object' ? done : {}) };
    await q(`INSERT INTO reports (home_id, cook_id, day, done, finished) VALUES (?, ?, ?, ?, ?)
             ON CONFLICT (home_id, cook_id, day) DO UPDATE SET done = EXCLUDED.done, finished = COALESCE(EXCLUDED.finished, reports.finished)`,
      [homeId, req.owner, day, JSON.stringify(mergedDone), finished === undefined ? null : JSON.stringify(finished)]);
    res.json({ ok: true });
  }));

  /** Cook erases herself: links to every home, reports, sign-ins and usage log. */
  /** The cook's own name and mobile number, from her lobby. */
  app.put('/cook/me', auth('cook'), wrap(async (req, res) => {
    const { name: n, phone } = req.body ?? {};
    const digits = String(phone ?? '').replace(/\D/g, '');
    if (!name(n) || digits.length < 10 || digits.length > 13) return res.status(400).json({ error: 'name and a 10-digit mobile number required' });
    await q('UPDATE cooks SET name = ?, phone = ? WHERE id = ?', [n.trim(), digits, req.owner]);
    res.json({ ok: true });
  }));

  app.delete('/cook/me', auth('cook'), wrap(async (req, res) => {
    await q("DELETE FROM events WHERE role = 'cook' AND owner_id = ?", [req.owner]);
    await q("DELETE FROM tokens WHERE role = 'cook' AND owner_id = ?", [req.owner]);
    await q('DELETE FROM cooks WHERE id = ?', [req.owner]);
    res.json({ ok: true });
  }));

  /** Sign out this phone: the token sent stops working. */
  app.delete('/auth/token', wrap(async (req, res) => {
    const token = (req.get('authorization') ?? '').replace(/^Bearer /, '');
    if (token) await q('DELETE FROM tokens WHERE hash = ?', [sha(token)]);
    res.json({ ok: true });
  }));

  // ---- Pilot usage log ----
  const logEvent = (role) => wrap(async (req, res) => {
    const evName = req.body?.name;
    if (typeof evName !== 'string' || !/^[a-z_]{1,40}$/.test(evName)) return res.status(400).json({ error: 'name must be snake_case' });
    const data = req.body.data === undefined ? null : JSON.stringify(req.body.data);
    if (data && data.length > 2000) return res.status(400).json({ error: 'data too large' });
    await q('INSERT INTO events (role, owner_id, name, data) VALUES (?, ?, ?, ?)', [role, req.owner, evName, data]);
    res.status(201).json({ ok: true });
  });
  app.post('/events', auth('family'), logEvent('family'));
  app.post('/cook/events', auth('cook'), logEvent('cook'));

  // ---- Pages ----
  const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const contact = privacyContact
    ? `Questions, or a request about your data: <a href="mailto:${esc(privacyContact)}">${esc(privacyContact)}</a>.`
    : 'Questions, or a request about your data: ask the person who invited you to the pilot.';
  // Invite link for a cook: opens her page in any browser. The code in the address joins her on first visit.
  const appLinks = links;
  const COOK_PAGE = cookPage(DISHES, { appStore: appLinks.appStoreUrl ?? '', playStore: appLinks.playStoreUrl ?? '' });
  app.get(['/c', '/c/:code'], (req, res) => res.type('html').set('Cache-Control', 'no-store').send(COOK_PAGE));

  // Files that let iPhone and Android open the installed app for /c/… links instead of the browser.
  // Each stays off (404) until its IDs are set, so a half-set-up app never claims the links.
  app.get('/.well-known/apple-app-site-association', (req, res) => {
    if (!appLinks.appleTeamId) return res.status(404).end();
    const appID = `${appLinks.appleTeamId}.${appLinks.iosBundleId || 'com.aahar.app'}`;
    res.type('application/json').json({ applinks: { details: [{ appIDs: [appID], components: [{ '/': '/c/*' }] }] } });
  });
  app.get('/.well-known/assetlinks.json', (req, res) => {
    const prints = (appLinks.androidSha256 ?? '').split(',').map((s) => s.trim()).filter(Boolean);
    if (!prints.length) return res.status(404).end();
    res.json([{ relation: ['delegate_permission/common.handle_all_urls'],
      target: { namespace: 'android_app', package_name: appLinks.androidPackage || 'com.aahar.app', sha256_cert_fingerprints: prints } }]);
  });

  app.get('/privacy', (req, res) => res.type('html').send(privacyPage(contact)));
  mountAdmin(app, { q, wrap, limit, adminKey });

  app.use((req, res) => res.status(404).json({ error: 'not found' }));
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'bad JSON' });
    console.error(err);
    res.status(500).json({ error: 'server error' });
  });
  return app;
}
