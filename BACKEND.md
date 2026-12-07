# Aahar backend

How the Aahar API is built and run. It covers the stack, the database, every endpoint, sign-in, deployment on Hostinger, testing and known gaps. The app side is in `FRONTEND.md`.

Status as of 5 December 2026:
- Live on Hostinger and tested against the real database.
- Google sign-in is built but switched off until a client ID is set.

---

## 1. Overview

| | |
|---|---|
| Live URL | https://obpwrerg1h3qt05q3qv7n1fy.189.72.183.155.sslip.io (Coolify on Hetzner, Let's Encrypt certificate; http redirects to https). The old Hostinger address is down. |
| Runtime | Node.js 22, Express 5, ES modules |
| Database | Postgres on Supabase (project `zmxerrgrhmyikfzgegfd`), via `pg`. Moved from Hostinger MySQL in December 2026, while the Hostinger account was disabled. |
| Libraries | `express`, `pg`, `dotenv`, `google-auth-library` |
| Code | `server/` in this repository, its own `package.json` |
| Hosting | Hostinger Node.js web hosting, account `u619480077`, deployed from an uploaded archive. The account is disabled; the API needs a host again before it is live. |

The API does three jobs:
1. It keeps each family's plan, so it isn't only on one phone.
2. It passes the menu from the family to the cook, and the cook's reports (seen, done, finished) back.
3. It logs pilot usage.

Planning, nutrition and ration maths all run in the app. The server stores and passes data, but it doesn't plan.

```
 Family app ──PUT week──►  API  ◄──GET today── Cook app
     ▲                      │                     │
     └──GET status──────────┘◄──POST report───────┘
                    Supabase Postgres
```

---

## 2. Files

| File | Purpose |
|---|---|
| `app.js` | `createApp(db, { corsOrigin, verifyGoogle, limits, adminKey, privacyContact })`. Every API route. It takes the database and the Google check as arguments, so tests can pass fakes. |
| `admin.js` | Pilot dashboard: `GET /admin` (page) and `GET /admin/stats` (numbers, behind the admin key). |
| `pages.js` | The HTML for `/admin` and `/privacy`. No outside scripts, fonts or trackers. |
| `db.js` | `connect(DATABASE_URL)`: a Postgres pool with the routes' call shape, `query(sql, params)` → `[rows]`. Turns `?` into `$1, $2…`; `DATE` columns come back as `YYYY-MM-DD` text, counts as numbers. |
| `index.js` | Starts the real server: the pool from `db.js`, sets up the Google check from `GOOGLE_CLIENT_IDS`, listens on `PORT`. |
| `schema.sql` | All tables, `CREATE TABLE IF NOT EXISTS`. Safe to run again. |
| `migrate.js` | Runs `schema.sql`. Safe to run again. |
| `backup.js` | Backup and restore (section 10). |
| `test/api.test.js` | Node test runner (section 9). |
| `.env.example` | Settings template. The real `.env` is gitignored. |

---

## 3. Settings

| Variable | Example | Notes |
|---|---|---|
| `PORT` | `3000` | Hostinger sets its own. |
| `DATABASE_URL` | `postgresql://postgres.<ref>:<password>@aws-…pooler.supabase.com:5432/postgres` | From the Supabase dashboard → Connect. It holds the database password: only in the gitignored `server/.env` and the host's environment variables. Never commit it. |
| `CORS_ORIGIN` | `*` | Tighten once the web app has a real address. |
| `GOOGLE_CLIENT_IDS` | `123-web.apps.googleusercontent.com,123-ios...` | Comma-separated. Empty means Google sign-in is off. |
| `ADMIN_KEY` | long random string | Unlocks `/admin/stats`. Empty means the dashboard is off (503). |
| `PRIVACY_CONTACT` | an email address | Shown on `/privacy` for data requests. Empty shows "ask the person who invited you". |

**On Hostinger,** the variables are set with `hosting_nodejs_replace-environment-variables`.
- This is a **full replace**: always send the whole set.
- Values can't be read back; they come back masked.
- Saving restarts the app.

---

## 4. Database

All times are stored in India time (the pool uses `+05:30`). "Today" is the India date.

### Tables

**`homes`**: one per family.
| Column | Type | Notes |
|---|---|---|
| `id` | INT PK | |
| `name` | VARCHAR(80) | "My home", or "Asha's home" from Google |
| `prefs` | JSON | The app's `Prefs` (diet, people counts and so on) |
| `week` | JSON | 7 × `{ breakfast, lunch, dinner }` dish-id lists |
| `week_start` | DATE | Monday of that week |
| `profile` | JSON | `{ lang, faiths, custom, links, cook, cookCardHidden }`, at most 100 KB |
| `created_at` | TIMESTAMP | |

**`accounts`**: Google sign-in. One Google account owns one home.
| Column | Notes |
|---|---|
| `google_sub` PK | Google's stable account id |
| `email` | For showing in the app |
| `home_id` UNIQUE | FK → homes, deleted with the home |

**`cooks`**: `id`, `name`, `lang` (`hi`/`en`).

**`home_cooks`**: which cook works in which home.
- Columns: `home_id`, `cook_id`, `can_report`. The primary key is the pair.
- Deleted along with either the home or the cook.

**`tokens`**: sign-ins.
- Columns: `hash` (SHA-256 of the token, primary key), `role` (`family`/`cook`), `owner_id` (the home id or cook id), `created_at`, `last_used_at`.
- The token itself is never stored.

**`invites`**
- Columns: `code` (6 characters, primary key), `home_id`, `cook_name`, `cook_lang`, `can_report`, `expires_at` (+7 days), `used_at`.
- Single use.

**`reports`**: what a cook did in a home on a day.
- The primary key is `(home_id, cook_id, day)`.
- `seen_at`: when she first opened the menu that day.
- `done`: `{ breakfast: true, ... }`.
- `finished`: a list of ingredient ids.

**`events`**: pilot usage log.
- Columns: `role`, `owner_id`, `name` (snake_case), `data` (JSON, at most 2 KB), `at`.
- Indexed on `(role, owner_id, at)`.

### What gets deleted with what
- Deleting a home removes its `home_cooks`, `invites`, `reports` and `accounts` rows (foreign keys).
- `DELETE /homes/me` also removes the family's `tokens` and `events` itself.
- The cook's own record and her links to other homes stay.

### Changing the schema
1. Add new tables to `schema.sql`.
2. Add new **columns** to the `added` list in `migrate.js` as well. `CREATE TABLE IF NOT EXISTS` doesn't change a table that already exists.
3. Run `npm run migrate` against the database before deploying code that needs the change.

---

## 5. Sign-in

All requests that need sign-in send `Authorization: Bearer <token>`.

**Tokens**
- **Making them:** 32 random bytes, base64url. The server keeps only the SHA-256 hash, so a database leak doesn't give working tokens.
- **Roles:** a token is either `family` (owner = home id) or `cook` (owner = cook id). `auth('family')` and `auth('cook')` check the role. A cook token can't call family routes, and the other way round.
- **Expiry:** a token unused for 180 days stops working (`TOKEN_IDLE_DAYS` in `app.js`).
  - Every use keeps it alive. `last_used_at` is updated at most once a day.
  - Erasing a home deletes its family tokens. A cook erasing herself deletes hers.
- **Sign out:** `DELETE /auth/token` ends the token it's sent with.

**How each person gets a token**

| Who | How |
|---|---|
| Family, no sign-in | `POST /homes`. The app does this the first time it needs the server. |
| Family, Google | `POST /auth/google` (below). |
| Cook | `POST /cook/join` with an invite code. |

### Google sign-in: `POST /auth/google`

Body: `{ idToken }`. It can also send the family's current token as Bearer.

1. **Check the token.** `verifyGoogle(idToken)` checks the signature, expiry and audience against `GOOGLE_CLIENT_IDS` with `google-auth-library`. It rejects unverified emails.
   - Without `GOOGLE_CLIENT_IDS` the endpoint returns **503**.
   - A bad token returns **401**.
2. **Known Google account:** issue a new family token for its home. `returning: true`.
3. **New Google account:**
   - If the request has a family token whose home has no Google account yet, link that home. The family keeps its plan.
   - Otherwise create a new home named after the person's given name.
   - In both cases, insert into `accounts` and return `returning: false`.
4. **Response:** `{ homeId, token, returning, email, prefs, week, weekStart, profile }`, so the app can restore everything in one step.

A second Google account can't take a home that's already linked, even with that home's token. It gets a new home instead. This is tested.

### Cook invite codes
- **Format:** 6 characters from `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`. There's no 0/O/1/I, so codes are easy to read out over the phone.
- **Lifetime:** valid 7 days, single use. The server retries up to 5 times if a new code clashes with an existing one.
- **Several homes:** a cook who joins another home sends her existing cook token, so all her homes stay on one account.

---

## 6. Endpoints

All bodies are JSON (at most 200 KB). Every error looks like `{ "error": "..." }`.

### Open

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/health` | | `{ ok: true }`. Runs `SELECT 1`, so it checks the database too. |
| POST | `/homes` | `{ name }` (1–80 characters) | 201 `{ homeId, token }` |
| POST | `/auth/google` | `{ idToken }` (+ optional family Bearer) | section 5 |
| POST | `/cook/join` | `{ code }` (+ optional cook Bearer) | 201 `{ cookId, homeId, token }`. 404 if the code is wrong, used or expired. |

### Family (family token)

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/homes/me` | | `{ id, name, prefs, week, weekStart, cooks: [{ id, name, lang, canReport }], today: [{ cookId, seenAt, done, finished }] }` |
| PUT | `/homes/me/week` | `{ week (7 days), weekStart (YYYY-MM-DD), prefs, profile? }` | `{ ok }`. 400 if the week is malformed, 413 if the profile is over 100 KB. Leaving out `profile` keeps the saved one. |
| POST | `/homes/me/invites` | `{ cookName, lang: 'hi'\|'en', canReport }` | 201 `{ code, expiresInDays: 7 }` |
| DELETE | `/homes/me/cooks/:cookId` | | Removes that cook from this home. |
| DELETE | `/homes/me/finished/:item` | | Removes the item from the cook's finished lists for the last 30 days. |
| GET | `/homes/me/export` | | `{ home, reports, events }`: everything stored about the family |
| DELETE | `/homes/me` | | Erases the home and everything linked to it (section 4) |
| POST | `/events` | `{ name, data? }` | 201. `name` must be snake_case, 1–40 characters. `data` at most 2 KB. |

### Cook (cook token)

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/cook/today` | | `{ name, lang, day, homes: [{ homeId, name, canReport, people, portions, menu, done, finished }] }` |
| POST | `/cook/homes/:homeId/report` | `{ done?, finished? }` | `{ ok }` |
| POST | `/cook/events` | `{ name, data? }` | 201 |
| DELETE | `/cook/me` | | Erases the cook: her links to every home, her reports, sign-ins and usage log. The families keep their own data. |

### Any signed-in user

| Method | Path | Returns |
|---|---|---|
| DELETE | `/auth/token` | `{ ok }`. The token sent stops working (sign out this phone). |

### Pages and pilot dashboard

| Method | Path | Who | Returns |
|---|---|---|---|
| GET | `/privacy` | Anyone | Privacy policy page. It describes exactly what the app stores. Google's sign-in consent screen and the app stores need this link. |
| GET | `/admin` | Anyone (page only) | Dashboard page. You type the admin key into it. The key is kept for the browser tab only (`sessionStorage`), never in the URL. |
| GET | `/admin/stats` | Header `X-Admin-Key` | JSON numbers, described below. 401 for a wrong key, 503 when no key is set. Rate-limited to 30 per 15 minutes. |

**What `/admin/stats` returns.** Counts only: no names, phone numbers or emails.
- **Totals:** families, families with Google sign-in, families with a cook, cooks, cooks in 2+ homes, open invites.
- **Last 7 days:** meals marked done, items reported finished.
- **Cook open days:** families grouped by how many of the last 7 days their cook opened the menu. This is the pilot's main signal; the target is 5+ days.
- **Daily, last 14 days:** active families, active cooks, menus seen, week changes, new families.

The key is compared in constant time.

### Rate limits

Counted per IP, in memory, over a fixed window. Too many requests get **429** with `Retry-After`.

| Endpoint | Limit |
|---|---|
| `POST /homes` | 20 per hour |
| `POST /auth/google` | 30 per 15 minutes |
| `POST /cook/join` | 10 per 15 minutes. At that rate, guessing a 6-letter code is impractical. |

- **Finding the caller's IP:** the app trusts exactly one proxy hop (`trust proxy = 1`), because Hostinger has one proxy in front of it.
  - Checked on the live server: a faked `X-Forwarded-For` header doesn't get around the limit.
- **Restarts:** limits reset when the app restarts.
- **Tests:** `createApp(db, { limits: false })` turns them off.

**`GET /cook/today` details**
- **Menu:** today's slot from each home's week, found from `week_start`. `menu: null` if the family's week doesn't cover today.
- **People and portions:** `people` is the head count, shown to the cook. `portions` uses the app's formula (adult 1, child 0.6, senior 0.8) and is what quantities are scaled by.
- **Seen:** it **marks the menu seen**, setting `seen_at` the first time each day for each home. That's how the family's Today screen shows "has seen today's menu".

**`POST /cook/homes/:homeId/report` details**
- **Wrong home:** 404 if the cook doesn't work in that home.
- **`done`:** merged into today's record. Send only the meals that changed.
- **`finished`:** the **whole** list, which replaces today's. At most 100 ids of 40 characters each.
  - 403 if the family switched reporting off.

### Errors

| Status | When |
|---|---|
| 400 | Bad input, or the body isn't JSON |
| 401 | Missing or wrong token, or a failed Google check |
| 403 | Cook reporting switched off for that home |
| 404 | Unknown route, invite or home |
| 413 | Profile too large |
| 503 | Google sign-in not set up |
| 500 | Anything else. Logged with `console.error`, and the details are never sent to the client. |

---

## 7. Security

- **Database queries:** all use placeholders (`?`), with no string-built SQL. The only names put into SQL text are the fixed ones in `migrate.js`.
- **Tokens:** only their hashes are stored (section 5).
- **Google:** every ID token is verified with Google before it's trusted. The app's word is never taken.
- **Size limits:** JSON body 200 KB, profile 100 KB, event data 2 KB, finished list 100 items.
- **Response headers:** `x-powered-by` is off.
- **CORS:** `CORS_ORIGIN` (`*` for now). Allowed headers are Authorization and Content-Type. Allowed methods are GET, POST, PUT and DELETE.
- **Secrets:** they're only in the gitignored `.env` and the Hostinger environment variables.
- **Supabase REST API closed:** every table has row-level security on with no policies, so the publishable key can't read or write them. Only the API server, connecting as the database owner, can.
- **Time zone:** timestamps are stored in UTC (`TIMESTAMPTZ`). India dates are worked out explicitly (`AT TIME ZONE 'Asia/Kolkata'`, or `today()` in Node), so no query depends on the connection's settings.

- **Rate limits** on the open endpoints, and **token expiry** after 180 idle days (sections 5 and 6).

Not done yet (section 10): HTTPS-only checks in the code (Hostinger provides HTTPS), an audit log.

---

## 8. Deploying on Hostinger

Site: `ideal-mediumspringgreen-dog-70.hostingersite.com` (Node.js, Express, entry `index.js`, Node 22, npm, no build step).

1. **Migrate first** if the schema changed: `cd server; npm run migrate`. The `.env` points at Supabase.
2. **Zip** the source only, without `node_modules` or `.env`:
   ```powershell
   Compress-Archive -Path app.js,admin.js,pages.js,db.js,index.js,migrate.js,backup.js,schema.sql,package.json,package-lock.json -DestinationPath app.zip -Force
   ```
3. **Upload** `app.zip` to `public_html`. Get an upload URL with `hosting_files_generate-upload-url`, then do a TUS upload with curl.
4. **Build:** `hosting_nodejs_start-build` with `source_type: archive`, `archive_path: app.zip`, `app_type: express`, `entry_file: index.js`, `node_version: 22`.
   - This **replaces** the site's files.
5. **Wait:** poll `hosting_get-deployment` until the state is `completed`. On `failed`, read the logs.
6. **Check:** `GET /health`, then a real round trip: create a home, save a week, then erase it.

**Environment variables:** change them with the full-replace call (section 3).

**Later:** connecting the GitHub repository with `hosting_deploy` would rebuild automatically on every push. It needs GitHub connected in hPanel.

### 8.1 Deploying on Coolify (Hetzner)

The API also runs as a Docker container: `server/Dockerfile` (Node 22 Alpine, production dependencies only, runs as the unprivileged `node` user). `server/.dockerignore` keeps `.env`, `node_modules`, backups and tests out of the image.

**First setup in Coolify**
1. **New resource → Application**, from the Git repository. Coolify needs the repository on GitHub (or another Git host) first.
2. **Build pack:** Dockerfile. **Base directory:** `/server`. **Port:** `3000`.
3. **Environment variables**, entered in Coolify only, never committed:
   - `DATABASE_URL`: the Supabase session-pooler string.
   - `GOOGLE_CLIENT_IDS`: the web and iOS client IDs, comma-separated.
   - `ADMIN_KEY`: a long random string.
   - `PRIVACY_CONTACT`: the email shown on `/privacy`.
   - `CORS_ORIGIN`: `*` for now.
4. **Domain:** for example `https://api.yourdomain.com`. Coolify gets the HTTPS certificate. Point the domain's DNS `A` record at the Hetzner server first.
5. **Health check:** the image has one, calling `/health`. That endpoint also checks the database, so a wrong `DATABASE_URL` shows the container as unhealthy.

**Proxies and rate limits.** The rate limits use the caller's address, and `app.set('trust proxy', 1)` trusts exactly one proxy in front. Coolify's Traefik is that one. If Cloudflare's orange-cloud proxy is also put in front, there are two, and the setting must change to `2`. Otherwise every visitor shares one limit.

**Backups.** Add a Coolify **Scheduled task** on the app: command `node backup.js`, daily. The container's disk is wiped on each deploy, so set `BACKUP_DIR` to a mounted volume (Coolify → Storages) and copy files off the server now and then.

**Cleanup.** Add a second daily **Scheduled task**: command `node cleanup.js`, run after the backup. It deletes, in this order:

| What | When |
|---|---|
| Sign-in tokens | unused for 180 days (they already stopped working), or whose home or cook is gone |
| Invites | 30 days after they expired or were used |
| Cooks in no home | joined over 30 days ago and haven't used the app for 30 days, with their tokens and usage log |
| Usage log | entries of erased homes or cooks, and anything over a year old |

`node cleanup.js --dry-run` only counts. The privacy page states these same limits. The SQL was checked on Supabase in a rolled-back transaction, one example of each case.

**After the first deploy:**
1. Check `https://<domain>/health` gives `{"ok":true}`.
2. Put the new address in the app: `EXPO_PUBLIC_API_URL` in `.env` and in each `eas.json` profile.
3. Run a real round trip: create a home, save a week, then erase it.

---

## 9. Tests

```powershell
cd server
npm test
```

| Test | Needs a database |
|---|---|
| Missing token and bad input return 401/400/404 without touching the database | No |
| Google sign-in off (503), bad token (401) | No |
| Rate limit: 10 joins pass, the 11th gets 429; `limits: false` turns it off | No |
| Full family and cook flow: home, week, invite, join, code is single-use, cook menu, head count and portions, report, family sees it, idle token expires, cook erases herself, sign-out ends a token. It deletes everything it made. | Yes |
| Google: links an existing home, restores week and profile on a fresh phone, a second account can't take the home, erase removes the account | Yes |

**Database tests** need `TEST_DATABASE_URL` pointing at a Postgres database (best a separate Supabase project or branch, not the pilot's):

```powershell
# from server/
$env:TEST_DATABASE_URL = '<connection string>'; npm test
```

The Google tests use a stand-in for the Google check. Real tokens are tested by hand once a client ID exists.

---

## 10. Known gaps

| Gap | Effect | Plan |
|---|---|---|
| Tests run against the live database | They clean up after themselves now, but a mistake in a test could still touch real pilot data | Separate test database before families join |
| Rate limits are per process and in memory | They reset on restart | Fine for one process. Use the database or Redis if the API ever runs as several. |
| No "sign out everywhere" | Only the current phone can sign out | Add when a family asks |
| Cleanup script written, not yet scheduled | `cleanup.js` removes cooks with no homes, dead tokens, old invites and old usage log (section 8.1) | Add the daily Coolify scheduled task |
| `CORS_ORIGIN=*` | Any website can call the API (it still needs a token) | Set the real web address |
| Backup script written, not yet scheduled | `npm run backup` writes `backups/aahar-<time>.json.gz` (all tables, newest 14 kept); `node backup.js restore <file>` loads one into an empty database only. Copies stay on the same server. | Run it daily from wherever the API is hosted, and copy files off that server now and then. Supabase also keeps its own daily backups on paid plans. |
| No error tracking | Errors only show in Hostinger logs | Sentry (Phase 3) |
| API tests not yet run against Supabase | Tables are created (migration `aahar_initial_schema`, 6 Dec 2026). The upserts, token expiry, India-date and dashboard queries were checked by hand in a rolled-back transaction, and the public REST API refuses the publishable key (401). The Node test suite hasn't run against it. | Put `DATABASE_URL` in `server/.env`, then run the database tests |
| The API has no host | Hostinger is disabled; Supabase holds only the data | Re-enable Hostinger, or move the API to another Node host |
| Deploys are manual archive uploads | | Git auto-deploy |
| Shared hosting | Fine for a pilot of 20–30 families | Move to a VPS if it grows |
