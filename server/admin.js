import crypto from 'node:crypto';
import { ADMIN_PAGE } from './pages.js';

/** Compares in constant time, so the key can't be found by timing guesses. */
function sameKey(given, key) {
  const a = crypto.createHash('sha256').update(String(given)).digest();
  const b = crypto.createHash('sha256').update(String(key)).digest();
  return crypto.timingSafeEqual(a, b);
}

/**
 * Pilot dashboard: GET /admin (page) and GET /admin/stats (numbers, needs X-Admin-Key).
 * Without an admin key the stats endpoint answers 503, so it is never open by accident.
 * Shows counts only: no names, phone numbers or emails.
 */
export function mountAdmin(app, { q, wrap, limit, adminKey }) {
  app.get('/admin', (req, res) => res.type('html').set('Cache-Control', 'no-store').send(ADMIN_PAGE));

  app.get('/admin/stats', limit(30, 15), wrap(async (req, res) => {
    if (!adminKey) return res.status(503).json({ error: 'admin is not set up' });
    if (!sameKey(req.get('x-admin-key') ?? '', adminKey)) return res.status(401).json({ error: 'wrong key' });
    res.set('Cache-Control', 'no-store');

    const one = async (sql, params) => Number((await q(sql, params))[0]?.n ?? 0);
    const totals = {
      families: await one('SELECT COUNT(*) n FROM homes'),
      familiesWithGoogle: await one('SELECT COUNT(*) n FROM accounts'),
      familiesWithCook: await one('SELECT COUNT(DISTINCT home_id) n FROM home_cooks'),
      cooks: await one('SELECT COUNT(*) n FROM cooks'),
      cooksInSeveralHomes: await one('SELECT COUNT(*) n FROM (SELECT cook_id FROM home_cooks GROUP BY cook_id HAVING COUNT(*) > 1) x'),
      openInvites: await one('SELECT COUNT(*) n FROM invites WHERE used_at IS NULL AND expires_at > NOW()'),
    };

    // Last 14 days, India dates (the pool runs in +05:30).
    const daily = await q(`
      SELECT d.day,
        (SELECT COUNT(DISTINCT owner_id) FROM events e WHERE e.role = 'family' AND DATE(e.at) = d.day) AS activeFamilies,
        (SELECT COUNT(DISTINCT owner_id) FROM events e WHERE e.role = 'cook' AND DATE(e.at) = d.day) AS activeCooks,
        (SELECT COUNT(*) FROM reports r WHERE r.day = d.day AND r.seen_at IS NOT NULL) AS menusSeen,
        (SELECT COUNT(*) FROM events e WHERE e.name = 'week_changed' AND DATE(e.at) = d.day) AS weekChanges,
        (SELECT COUNT(*) FROM homes h WHERE DATE(h.created_at) = d.day) AS newFamilies
      FROM (SELECT CURDATE() - INTERVAL n DAY AS day FROM
        (SELECT 0 n UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6
         UNION SELECT 7 UNION SELECT 8 UNION SELECT 9 UNION SELECT 10 UNION SELECT 11 UNION SELECT 12 UNION SELECT 13) nums) d
      ORDER BY d.day DESC`);

    // Meals marked done in the last 7 days, counted in Node (done is JSON).
    const reports = await q('SELECT done, finished FROM reports WHERE day >= CURDATE() - INTERVAL 6 DAY');
    let mealsDone = 0;
    let finishedReports = 0;
    for (const r of reports) {
      const done = typeof r.done === 'string' ? JSON.parse(r.done) : r.done;
      const fin = typeof r.finished === 'string' ? JSON.parse(r.finished) : r.finished;
      mealsDone += Object.values(done ?? {}).filter(Boolean).length;
      finishedReports += (fin ?? []).length;
    }

    // How many of the last 7 days each family's cook opened the menu: the pilot's main signal.
    const cookDays = await q(`
      SELECT days, COUNT(*) AS families FROM (
        SELECT h.id, COUNT(DISTINCT r.day) AS days FROM homes h
        JOIN home_cooks hc ON hc.home_id = h.id
        LEFT JOIN reports r ON r.home_id = h.id AND r.seen_at IS NOT NULL AND r.day >= CURDATE() - INTERVAL 6 DAY
        GROUP BY h.id) x
      GROUP BY days ORDER BY days`);

    res.json({
      generatedAt: new Date().toISOString(),
      totals,
      last7Days: { mealsDone, finishedReports },
      cookOpenDays: cookDays.map((r) => ({ days: Number(r.days), families: Number(r.families) })),
      daily: daily.map((d) => ({
        day: typeof d.day === 'string' ? d.day : new Date(d.day).toISOString().slice(0, 10),
        activeFamilies: Number(d.activeFamilies), activeCooks: Number(d.activeCooks), menusSeen: Number(d.menusSeen),
        weekChanges: Number(d.weekChanges), newFamilies: Number(d.newFamilies),
      })),
    });
  }));
}
