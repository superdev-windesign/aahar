# Aahar API

Node.js (Express) + MySQL backend for the pilot. Built for Hostinger Node.js hosting with its MySQL database.

## Set up
1. Create a MySQL database and user in Hostinger.
2. Copy `.env.example` to `.env` and fill in the database details.
3. `npm install`, then `npm run migrate` (creates the tables), then `npm start`.

## Endpoints
Sign-in is by bearer token. Families get one from `POST /homes`; cooks get one by joining with an invite code.

| Who | Method and path | What |
| --- | --- | --- |
| Anyone | GET /health | Checks the database |
| Anyone | POST /homes `{name}` | New home, returns family token |
| Family | GET /homes/me | Home, plan, cooks, today's cook reports |
| Family | PUT /homes/me/week `{week, weekStart, prefs}` | Save the week |
| Family | POST /homes/me/invites `{cookName, lang, canReport}` | 6-letter code, valid 7 days |
| Family | DELETE /homes/me/cooks/:cookId | Remove a cook |
| Family | DELETE /homes/me/finished/:item | Clear a finished item after buying |
| Family | GET /homes/me/export, DELETE /homes/me | Download or erase data |
| Cook | POST /cook/join `{code}` | Join a home (send her token to add more homes) |
| Cook | GET /cook/today | All her homes with today's menu; marks them seen |
| Cook | POST /cook/homes/:homeId/report `{done, finished}` | Meals done, items finished |
| Both | POST /events, POST /cook/events `{name, data}` | Pilot usage log |

## Tests
`npm test` runs the checks that need no database. Set `TEST_DB_HOST`, `TEST_DB_USER`, `TEST_DB_PASSWORD`, `TEST_DB_NAME` (an empty test database) to run the full family and cook flow.
