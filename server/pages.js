// Plain HTML pages served by the API. No outside scripts, fonts or trackers.

const STYLE = `
  :root { --ground:#F4F6EF; --card:#FFFFFF; --text:#14281D; --sub:#4F5F55; --green:#1E6B45; --border:#E2E7DA; --tint:#E3F0E6; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--ground); color:var(--text); font:15px/1.6 system-ui, -apple-system, "Segoe UI", sans-serif; }
  main { max-width:760px; margin:0 auto; padding:32px 20px 64px; }
  h1 { font-size:28px; line-height:1.25; margin:0 0 4px; }
  h2 { font-size:19px; margin:28px 0 8px; }
  p, li { color:var(--text); }
  .sub { color:var(--sub); font-size:13px; }
  .card { background:var(--card); border:1px solid var(--border); border-radius:16px; padding:16px; margin:12px 0; }
  table { width:100%; border-collapse:collapse; font-variant-numeric:tabular-nums; }
  th, td { text-align:left; padding:8px 6px; border-bottom:1px solid var(--border); }
  th { color:var(--sub); font-weight:600; font-size:13px; }
  td.n, th.n { text-align:right; }
  .grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:12px; }
  .stat { background:var(--card); border:1px solid var(--border); border-radius:16px; padding:14px; }
  .stat b { display:block; font-size:28px; line-height:1.2; }
  input { font:inherit; min-height:48px; padding:0 14px; border:1px solid #D5DDCD; border-radius:12px; width:100%; max-width:360px; }
  button { font:inherit; font-weight:600; min-height:48px; padding:0 20px; border:0; border-radius:12px; background:var(--green); color:#fff; cursor:pointer; }
  .err { color:#A3401F; }
`;

export const ADMIN_PAGE = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>Aahar pilot</title><style>${STYLE}</style></head>
<body><main>
<h1>Aahar pilot</h1>
<p class="sub">Counts only. No names, numbers or emails are shown here.</p>
<form id="f" class="card">
  <label for="k">Admin key</label><br>
  <input id="k" type="password" autocomplete="current-password" required>
  <button>Show numbers</button>
  <p id="err" class="err" role="alert"></p>
</form>
<div id="out"></div>
</main>
<script>
const $ = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
async function load(key) {
  const err = document.getElementById('err');
  err.textContent = '';
  const r = await fetch('/admin/stats', { headers: { 'x-admin-key': key } }).catch(() => null);
  if (!r || !r.ok) { err.textContent = r && r.status === 401 ? 'Wrong key.' : 'Could not load. Try again.'; return; }
  sessionStorage.setItem('aaharAdmin', key);
  const s = await r.json();
  const out = document.getElementById('out');
  out.replaceChildren();

  const grid = $('div', undefined, 'grid');
  const tiles = [
    ['Families', s.totals.families], ['With Google sign-in', s.totals.familiesWithGoogle],
    ['With a cook', s.totals.familiesWithCook], ['Cooks', s.totals.cooks],
    ['Cooks in 2+ homes', s.totals.cooksInSeveralHomes], ['Open invites', s.totals.openInvites],
    ['Meals done, 7 days', s.last7Days.mealsDone], ['Items reported finished, 7 days', s.last7Days.finishedReports],
  ];
  for (const [label, n] of tiles) { const t = $('div', undefined, 'stat'); t.append($('b', String(n)), $('span', label, 'sub')); grid.append(t); }
  out.append($('h2', 'Totals'), grid);

  out.append($('h2', 'Cook opened the menu, last 7 days'));
  out.append($('p', 'Families with a cook, by how many of the last 7 days she opened the menu. 5+ days is the pilot target.', 'sub'));
  const t1 = $('table'); const h1 = $('tr'); h1.append($('th', 'Days opened'), $('th', 'Families', 'n')); t1.append(h1);
  for (const row of s.cookOpenDays) { const tr = $('tr'); tr.append($('td', row.days + ' of 7'), $('td', String(row.families), 'n')); t1.append(tr); }
  out.append(Object.assign($('div', undefined, 'card'), {}).appendChild(t1).parentNode);

  out.append($('h2', 'Last 14 days'));
  const t2 = $('table'); const h2 = $('tr');
  for (const [c, n] of [['Day'], ['Active families', 1], ['Active cooks', 1], ['Menus seen', 1], ['Week changes', 1], ['New families', 1]]) h2.append($('th', c, n ? 'n' : ''));
  t2.append(h2);
  for (const d of s.daily) {
    const tr = $('tr'); tr.append($('td', d.day));
    for (const k of ['activeFamilies', 'activeCooks', 'menusSeen', 'weekChanges', 'newFamilies']) tr.append($('td', String(d[k]), 'n'));
    t2.append(tr);
  }
  const c2 = $('div', undefined, 'card'); c2.append(t2); out.append(c2);
  out.append($('p', 'Updated ' + new Date(s.generatedAt).toLocaleString(), 'sub'));
}
document.getElementById('f').addEventListener('submit', (e) => { e.preventDefault(); load(document.getElementById('k').value); });
const saved = sessionStorage.getItem('aaharAdmin');
if (saved) load(saved);
</script>
</body></html>`;

/** Privacy policy. CONTACT is filled in from the PRIVACY_CONTACT setting. */
export const privacyPage = (contact) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Aahar privacy policy</title><style>${STYLE}</style></head>
<body><main>
<h1>Aahar privacy policy</h1>
<p class="sub">Last updated 6 December 2026. This covers the Aahar pilot.</p>

<h2>What Aahar is</h2>
<p>Aahar plans a family's weekly meals and shares each day's menu with the family's cook in her language.</p>

<h2>What we keep, and why</h2>
<div class="card">
<p><b>For a family</b></p>
<ul>
  <li>Food choices you enter: diet, non-veg days, how many adults, children and seniors, health focus, foods to avoid, cuisines, favourites and cooking time. These are used to plan your meals.</li>
  <li>Your week's menu, your own dishes and video links, the festivals you follow and the app language.</li>
  <li>Your cook's name, language and how she gets the menu. Her mobile number stays on your phone and is used only to open WhatsApp when you send her the invite; it is not sent to our server.</li>
  <li>If you sign in with Google: your Google account ID and email address, so your plan comes back on a new phone. We do not get your Google password, contacts or anything else from Google.</li>
</ul>
<p><b>For a cook</b></p>
<ul>
  <li>The name and language the family gave when inviting you, and which homes you cook in.</li>
  <li>Each day: when you opened the menu, which meals you marked done, and which items you said were finished. The family you cook for sees these.</li>
</ul>
<p><b>For everyone</b></p>
<ul>
  <li>A simple usage log (for example "opened today's menu") with the time, so we can see whether the pilot is helping. It does not include what you typed.</li>
</ul>
</div>
<p>A "health focus" choice only changes which dishes are suggested. Aahar does not ask for medical records, and its nutrition numbers are estimates, not medical advice.</p>

<h2>What we don't do</h2>
<ul>
  <li>We don't sell your data or share it with advertisers.</li>
  <li>There are no ads and no tracking tools in the app.</li>
  <li>We don't read your WhatsApp. When you share a list or an invite, Aahar only opens WhatsApp with the text filled in; you choose whether to send it.</li>
</ul>

<h2>Where it is stored</h2>
<p>On your phone, and on our server at Hostinger (a hosting company) in a MySQL database. Sign-in keys are stored only in a scrambled form (a hash). Connections to the server use HTTPS.</p>

<h2>How long we keep it</h2>
<ul>
  <li>Until you erase it. A sign-in that is not used for 180 days stops working, and is then deleted.</li>
  <li>Invite codes expire after 7 days, and are deleted 30 days after they expire or are used.</li>
  <li>A cook who is in no home and has not opened the app for 30 days is deleted, with her usage log.</li>
  <li>The usage log is deleted after one year.</li>
</ul>

<h2>Your choices</h2>
<ul>
  <li><b>See your data:</b> My home → Download my data.</li>
  <li><b>Erase it (family):</b> My home → Erase my data and start over. This deletes your home, plan, cook links, reports and usage log from the server.</li>
  <li><b>Erase it (cook):</b> your homes screen → Erase my data. This removes you from every home and deletes your reports and usage log.</li>
  <li><b>Use it without an account:</b> you can use Aahar without signing in. Your plan is still saved on our server so your cook can see it.</li>
</ul>

<h2>Children</h2>
<p>Aahar is for adults running a home. Families enter how many children they cook for, but no child's name or details.</p>

<h2>Changes</h2>
<p>If this policy changes, the date at the top changes, and we will tell pilot families directly about any important change.</p>

<h2>Contact</h2>
<p>${contact}</p>
</main></body></html>`;

/**
 * The cook's page, opened from the invite link /c/CODE. Works in any phone browser, no app needed.
 * First visit: joins with the code and keeps the sign-in in this browser. Later visits: shows today's menu.
 */
export function cookPage(dishes, stores = { appStore: '', playStore: '' }) {
  return `<!DOCTYPE html>
<html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex"><meta name="theme-color" content="#14281D"><title>Aahar · कुक</title>
<style>
  :root { --ground:#F4F6EF; --card:#FFFFFF; --text:#14281D; --sub:#4F5F55; --green:#1E6B45; --tint:#E3F0E6; --gold:#E9B82E; --border:#E2E7DA; }
  * { box-sizing:border-box; -webkit-tap-highlight-color:transparent; }
  body { margin:0; background:var(--ground); color:var(--text); font:16px/1.6 system-ui, -apple-system, "Noto Sans Devanagari", sans-serif; }
  main { max-width:520px; margin:0 auto; padding:20px 16px 48px; }
  .hero { background:var(--text); color:#fff; border-radius:22px; padding:20px; margin-bottom:16px; }
  .hero h1 { margin:0; font-size:26px; line-height:1.4; }
  .hero p { margin:4px 0 0; color:#C9DDCB; font-size:14px; }
  .bar { height:8px; background:#33503D; border-radius:4px; margin-top:14px; overflow:hidden; }
  .bar i { display:block; height:100%; background:var(--gold); border-radius:4px; transition:width .4s; }
  .home { font-weight:700; font-size:18px; margin:18px 4px 8px; }
  .meal { background:var(--card); border:1px solid var(--border); border-radius:18px; padding:16px; margin:10px 0; }
  .meal.done { background:var(--tint); border:2px solid var(--green); }
  .slot { color:var(--sub); font-size:13px; font-weight:600; }
  .dish { font-size:20px; font-weight:700; line-height:1.45; margin:2px 0; }
  .sides { color:var(--sub); font-size:14px; }
  button { font:inherit; font-weight:700; width:100%; min-height:54px; margin-top:12px; border:0; border-radius:14px; background:var(--green); color:#fff; cursor:pointer; }
  button.undo { background:#fff; color:var(--green); border:1px solid var(--green); }
  .ok { display:flex; align-items:center; gap:10px; margin-top:12px; color:var(--green); font-weight:700; }
  .ok b { width:30px; height:30px; border-radius:15px; background:var(--green); color:#fff; display:grid; place-items:center; }
  .msg { background:var(--card); border-radius:18px; padding:20px; text-align:center; }
  .err { color:#A3401F; }
  .get { display:flex; gap:12px; align-items:center; background:#fff; border:1px solid var(--border); border-radius:18px; padding:14px 16px; margin-bottom:14px; }
  .get div { flex:1; font-size:14px; color:var(--sub); line-height:1.45; }
  .get b { color:var(--text); font-size:16px; display:block; }
  .get button { width:auto; min-height:44px; margin:0; padding:0 18px; }
  .lang { float:right; background:#2B4535; color:#fff; border-radius:12px; padding:4px 10px; font-size:13px; border:0; width:auto; min-height:32px; margin:0; }
</style></head>
<body><main id="app"><div class="msg">लोड हो रहा है… Loading…</div></main>
<script>
const DISHES = ${JSON.stringify(dishes)};
const STORES = ${JSON.stringify(stores)};
const ua = navigator.userAgent;
const OS = /android/i.test(ua) ? 'android' : /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : '';
const STORE = OS === 'android' ? STORES.playStore : OS === 'ios' ? STORES.appStore : '';
const SLOTS = [['breakfast','नाश्ता','Breakfast','8:00'],['lunch','दोपहर का खाना','Lunch','13:00'],['dinner','रात का खाना','Dinner','20:00']];
const code = (location.pathname.split('/c/')[1] || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const app = document.getElementById('app');
let token = localStorage.getItem('aahar_cook') || '';
let hi = localStorage.getItem('aahar_lang') !== 'en';
let data = null;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const dish = (id) => (DISHES[id] ? (hi ? DISHES[id][1] : DISHES[id][0]) : id);
const call = async (method, path, body) => {
  const r = await fetch(path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw Object.assign(new Error('http'), { status: r.status });
  return r.json();
};
const show = (html) => { app.innerHTML = html; };
// With a store page set, a new code is not used up here until the cook picks the browser:
// the code joins only once, and the app needs it after installing.
function choose() {
  show('<div class="hero"><h1>' + (hi ? 'Aahar में आपका स्वागत है' : 'Welcome to Aahar') + '</h1><p>' + (hi ? 'परिवार ने आपको आज का मेनू देखने के लिए बुलाया है।' : 'The family invited you to see today\\'s menu.') + '</p></div>'
    + '<div class="msg"><button onclick="getApp()">' + (hi ? 'Aahar ऐप लें' : 'Get the Aahar app') + '</button>'
    + '<button class="undo" onclick="start(true)">' + (hi ? 'ब्राउज़र में खोलें' : 'Open in the browser instead') + '</button></div>');
}
async function start(inBrowser) {
  try {
    if (code && localStorage.getItem('aahar_code') !== code && STORE && !inBrowser) return choose();
    if (code && localStorage.getItem('aahar_code') !== code) {
      try {
        const r = await call('POST', '/cook/join', { code });
        token = r.token; localStorage.setItem('aahar_cook', token); localStorage.setItem('aahar_code', code);
      } catch (e) {
        if (!token) return show('<div class="msg"><h2>🔗</h2><p class="err">यह लिंक पुराना हो गया या पहले इस्तेमाल हो चुका है।<br>This link has expired or was already used.</p><p>परिवार से नया लिंक माँगें। Ask the family for a new link.</p></div>');
      }
    }
    if (!token) return show('<div class="msg"><p>परिवार से Aahar का लिंक माँगें।<br>Ask the family for the Aahar link.</p></div>');
    data = await call('GET', '/cook/today');
    if (localStorage.getItem('aahar_lang') === null) hi = data.lang !== 'en';
    render();
  } catch (e) {
    if (e.status === 401) { localStorage.removeItem('aahar_cook'); token = ''; return show('<div class="msg"><p class="err">फिर से जुड़ने के लिए परिवार से नया लिंक माँगें।<br>Please ask the family for a new link.</p></div>'); }
    show('<div class="msg"><p class="err">इंटरनेट देखें। Check the internet.</p><button onclick="start()">फिर कोशिश करें · Try again</button></div>');
  }
}
function render() {
  let all = 0, done = 0;
  const homes = data.homes.map((h) => {
    const meals = SLOTS.filter(([s]) => h.menu && h.menu[s] && h.menu[s].length).map(([s, sh, se, time]) => {
      const ids = h.menu[s]; const isDone = !!h.done[s]; all++; if (isDone) done++;
      return '<div class="meal' + (isDone ? ' done' : '') + '"><div class="slot">' + (hi ? sh : se) + ' · ' + time + '</div>'
        + '<div class="dish">' + esc(dish(ids[0])) + '</div>'
        + (ids.length > 1 ? '<div class="sides">+ ' + ids.slice(1).map((x) => esc(dish(x))).join(', ') + '</div>' : '')
        + (isDone
          ? '<div class="ok"><b>✓</b>' + (hi ? 'बन गया' : 'Cooked') + '</div><button class="undo" onclick="mark(' + h.homeId + ',\\'' + s + '\\',false)">' + (hi ? 'वापस करें' : 'Undo') + '</button>'
          : '<button onclick="mark(' + h.homeId + ',\\'' + s + '\\',true)">' + (hi ? '✓ बन गया' : '✓ Mark as cooked') + '</button>')
        + '</div>';
    }).join('');
    return '<div class="home">🏠 ' + esc(h.name) + (h.people ? ' · ' + h.people + (hi ? ' लोग' : ' people') : '') + '</div>'
      + (meals || '<div class="meal">' + (hi ? 'आज का मेनू नहीं है' : 'No menu for today') + '</div>');
  }).join('');
  show('<div class="hero"><button class="lang" onclick="flip()">' + (hi ? 'English' : 'हिन्दी') + '</button>'
    + '<h1>' + (hi ? 'नमस्ते' : 'Hello') + (data.name ? ', ' + esc(data.name) : '') + '</h1>'
    + '<p>' + (hi ? 'आज का मेनू' : "Today's menu") + ' · ' + done + '/' + all + (hi ? ' बना' : ' cooked') + '</p>'
    + '<div class="bar"><i style="width:' + (all ? Math.round(done / all * 100) : 0) + '%"></i></div></div>' + getBanner() + homes);
}
async function mark(homeId, slot, value) {
  const h = data.homes.find((x) => x.homeId === homeId);
  h.done[slot] = value; render();
  try { await call('POST', '/cook/homes/' + homeId + '/report', { done: { [slot]: value } }); }
  catch (e) { h.done[slot] = !value; render(); alert(hi ? 'सेव नहीं हुआ, इंटरनेट देखें।' : 'Not saved. Check the internet.'); }
}
// Sends the cook to the store, keeping the code so the app can join her after it is installed:
// Android passes it through the Play Store's install referrer, iPhone through the clipboard.
async function getApp() {
  let url = STORE;
  if (OS === 'android' && code) url += (url.includes('?') ? '&' : '?') + 'referrer=' + encodeURIComponent('code=' + code);
  if (OS === 'ios' && code) { try { await navigator.clipboard.writeText('AAHAR-' + code); } catch (e) { /* the app also asks for the code */ } }
  location.href = url;
}
const getBanner = () => (STORE
  ? '<div class="get"><div><b>' + (hi ? 'Aahar ऐप लें' : 'Get the Aahar app') + '</b>' + (hi ? 'रोज़ का मेनू और याद दिलाना, ऐप में।' : 'Daily menu and reminders, in the app.') + '</div><button onclick="getApp()">' + (hi ? 'ऐप लें' : 'Get app') + '</button></div>'
  : '');
function flip() { hi = !hi; localStorage.setItem('aahar_lang', hi ? 'hi' : 'en'); render(); }
start();
</script></body></html>`;
}
