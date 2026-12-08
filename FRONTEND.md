# Aahar frontend

How the Aahar app is built. It covers the stack, folders, screens, state, data, logic, the design system, server sync, sign-in, and how to run, test and build. Section 14 covers the app's design structure: layers, navigation map, screen wireframes, layout sizes, states and interaction patterns. The backend is described in `BACKEND.md`.

Status as of 5 December 2026:
- Checked in the web preview and against the live API. Not yet run on a real phone.
- Nutrition values are approximate samples, not IFCT data.

---

## 1. Stack

| Area | Choice |
|---|---|
| Framework | Expo SDK 58, React Native 0.88, React 19.3, TypeScript |
| Navigation | expo-router (file-based, typed routes), root folder `src/app` |
| State | zustand with `persist`, saved to AsyncStorage (localStorage on web) |
| Drawing | react-native-svg (dish plates, icons, QR) |
| Fonts | Anek Latin (headings), Inter (body), Anek Devanagari (Hindi) via `@expo-google-fonts` |
| Voice | expo-speech (`hi-IN` / `en-IN`) |
| Sign-in | expo-auth-session Google provider (ID token), expo-web-browser |
| QR | react-native-qrcode-svg |
| Builds | expo-dev-client + EAS (`eas.json`) |
| Compiler | React Compiler on (`experiments.reactCompiler`) |
| Tests | Node test runner with tsx (`tests/logic.test.ts`) |

There's no UI library. Every component is in `src/ui`.

**Platforms**
- **iOS and Android:** need a development build for Google sign-in. Expo Go can't do it.
- **Web:** single-page output (`web.output: "single"`). Used for the preview and for testing.

---

## 2. Folders

```
Ahar-Project/
  app.json            name Aahar, scheme aharproject, light only, ids com.aahar.app
  eas.json            build profiles: development, pilot, production
  .env                EXPO_PUBLIC_* settings (gitignored); template in .env.example
  src/
    app/              screens (one file = one route)
      cook/           the cook's side
      recipe/[id].tsx
    ui/               kit.tsx (all basic components), Dish.tsx, setup.tsx
    lib/              state, logic, server calls
    data/             ingredients, recipes, festivals (bundled, no network)
    theme.ts          colours (C) and fonts (F)
  tests/logic.test.ts
  server/             the API (separate package)
```

---

## 3. Settings (`.env`)

| Variable | Effect when empty |
|---|---|
| `EXPO_PUBLIC_API_URL` | The app works on this phone only. Nothing is sent anywhere, and cooks can't join from their own phone. |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | No Google button on web. |
| `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` | No Google button on iPhone. |
| `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` | No Google button on Android. |

- `EXPO_PUBLIC_*` values are built into the app. Never put secrets in them; client IDs are not secret.
- EAS builds set `EXPO_PUBLIC_API_URL` from `eas.json`. All three profiles point at the live Hostinger API: `https://ideal-mediumspringgreen-dog-70.hostingersite.com`.

---

## 4. Screens

Every screen uses `Screen` from `ui/kit.tsx`. It supplies the scrolling page, optional back arrow, title, small kicker line, a footer fixed above the bottom, and an optional tab bar.

### 4.1 Start and setup

| Route | File | What it does |
|---|---|---|
| `/` | `index.tsx` | Redirects to `/today` if setup is done, otherwise to `/welcome`. |
| `/welcome` | `welcome.tsx` | Name, language chip, three drawn plates, tagline. "Continue with Google" when set up, else a plain continue button. Link for cooks with an invite. |
| `/language` | `language.tsx` | English or हिन्दी for the family side. |
| `/diet` | `diet.tsx` | Step 1. Six diets, a non-veg days row (for egg, non-veg and mixed), no onion/garlic switch. |
| `/family` | `family.tsx` | Step 2. Adults, children and seniors (0–9 each, total at least 1), health focus chips, never-include chips. |
| `/taste` | `taste.tsx` | Step 3. Cuisines, favourites, cooking time (20, 30 or 45+ min). "Create my week" or "I will build it myself". |
| `/ready` | `ready.tsx` | 7-day strip, four stats, the rules the plan follows. |
| `/add-cook` | `add-cook.tsx` | Hindi menu sample with read-aloud. "Add my cook" or "Skip". Marks setup done. |

**Edit mode:** `/diet`, `/family` and `/taste` take `?edit=1`. They then hide the step count and show Done, which returns to My home.

### 4.2 Family tabs

The tab bar is on every screen that passes `tabs`. Its order is Today, Week, Feed, Ration, My home.

| Route | File | What it does |
|---|---|---|
| `/today` | `today.tsx` | Festival card, three meal cards (tap to open the recipe, swap button), cook status card, health card. Fetches news from the server each time it comes into view. |
| `/week` | `week.tsx` | Compact grid: seven days × three meals with dish pictures. Tap a meal to swap it; hold a dish and drag it onto another meal to trade them (`lib/drag.ts`: breakfast stays breakfast, food rules for the day apply; a blocked target shows orange). Swaps and "Remake week" can be undone. Opened with `?add=<recipeId>` it becomes a picker for where to put a dish. |
| `/feed` | `feed.tsx` | "New this week" dish ideas, each opens its recipe or adds to the week. |
| `/ration` | `ration.tsx` | Shopping list from the plan, by aisle. Whole month or fresh this week. Tick what you have. Cook's finished items at the top. Share on WhatsApp. Link to Cook from home. |
| `/pantry` | `pantry.tsx` | **Cook from home.** Dishes the family can make from what it ticked on Ration, for breakfast, lunch or dinner (starts on the next meal by the clock). "Ready to cook" (nothing missing) and "Buy one thing" (names it). Pick one → "Cook this for dinner" puts it in today's plan, keeping today's sides. Logic in `lib/pantry.ts`: only dishes the family's hard rules allow today; oil, ghee and the sweeteners-and-seeds shelf count as always at home; anything the cook reported finished counts as not at home; dishes using up vegetables and dairy rank first. Also linked from Today. |
| `/home` | `home.tsx` | Cook card, Google card (sign in or signed-in email), edit rows, festivals followed, next festival, download data, plan price note, erase. |

### 4.3 Other family screens

| Route | File | What it does |
|---|---|---|
| `/swap?day&slot` | `swap.tsx` | Swap choices for one meal, filtered by similar, quick or light, with "Show 4 more". "Use this", or add your own dish. |
| `/recipe/[id]` | `recipe/[id].tsx` | Plate, nutrition, ingredients, steps, read-aloud, video, "Send to cook" on WhatsApp, "Add to my week". |
| `/occasion?id` | `occasion.tsx` | Festival greeting and suggested dinner. "Use for dinner tonight" or keep the plan. |
| `/add-dish` | `add-dish.tsx` | A family's own dish: name, meal, optional video link. Saved in `custom`. |
| `/health` | `health.tsx` | The week compared with ICMR-NIN plate targets: on track, low or a little high per group. "Two small fixes" and "Fix my week". |
| `/invite-cook` | `invite-cook.tsx` | Cook's name, mobile, language, how she gets the menu (app or WhatsApp), can-report switch. Sends the invite on WhatsApp or shows the code and QR. Remove cook. |

### 4.4 Cook side

| Route | File | What it does |
|---|---|---|
| `/cook/join` | `cook/join.tsx` | Enter the 6-letter code (Hindi and English). Without a server it offers a preview instead. |
| `/cook` | `cook/index.tsx` | "नमस्ते, name", one card per home with each meal and its done state. "Add another home". "Erase my data" (tap twice) calls `DELETE /cook/me` and signs the phone out. |
| `/cook/day?homeId` | `cook/day.tsx` | One home's day. Dishes with quantities scaled by that family's portions (child 0.6, senior 0.8), Listen, Video, Mark done, "Is something finished?" chips, "All done". |

The cook side has two modes, chosen in `lib/cook.ts`:
- **Signed in:** server data. The phone has a cook token and the app has a server address.
- **Preview:** this phone's own family, shown as "Your home".

### 4.5 Navigation rules

- **Going back:** `goBack()` goes back when it can. Otherwise it replaces with `/`, which covers deep links.
- **After setup:** `add-cook` calls `router.dismissAll()` then `replace('/today')`, so Back can't return into setup.
- **Route names:** typed routes are on. Write route names as plain strings and the compiler checks them against `src/app`.

---

## 5. State (`lib/store.ts`)

There's one zustand store, persisted under the key `ahar`.

| Field | Meaning |
|---|---|
| `onboarded` | Setup finished. |
| `lang` | `'en'` or `'hi'` for the family side. |
| `prefs` | Diet, non-veg days, onion, people counts, focus, avoid, cuisines, favourites, max time. Defaults in `planner.ts`. |
| `week`, `weekStart` | 7 × `{ breakfast, lunch, dinner }` lists of dish ids, and the Monday they start on (YYYY-MM-DD). |
| `seed` | Planner randomness. Raised on each new week. |
| `cook` | `{ name, lang, phone, via, canReport, linked? }` or null. |
| `cookCardHidden`, `cookSeen` | Hide the "Add your cook" card. The date the cook last opened the menu. |
| `done` | `"YYYY-MM-DD:slot"` → true, for meals marked done on this phone (preview mode). |
| `finished`, `have` | Items the cook says are finished. Items ticked on the ration list. |
| `faiths` | Festivals followed (Hindu, Punjabi, Muslim, Christian). |
| `custom` | Families' own dishes, also registered into `BY_ID` when loaded. |
| `links` | Recipe id → the family's own video link. |
| `homeToken`, `cookToken` | Server sign-ins for the family and for a cook using this phone. |
| `googleEmail` | The Google account the family signed in with. |

**Actions**
- `set` and `setPrefs`.
- `generate(manual?)`: a new week, or an empty one when manual.
- `rollWeek()`: makes a new week when the stored one is from an earlier Monday.
- `setMeal`, `toggle('finished' | 'have', id)`, `addCustom`, `reset`.

**Start-up** (`_layout.tsx`):
1. Wait for the store to load from storage and for the fonts.
2. Call `rollWeek()`.
3. Start syncing.
4. Render the stack.

Nothing renders until then, so no screen ever sees an empty store.

---

## 6. Data (`src/data`)

| File | Contents |
|---|---|
| `ingredients.ts` | About 56 ingredients. Each has nutrition per 100 g, plate `group`, ration `aisle`, pack size, Hindi name and `tags` (gluten, dairy, egg, meat, onion, root and others) used by the diet rules. `PIECE_G` gives gram weights for items counted in pieces (egg, banana). |
| `recipes.ts` | 63 recipes, written as one compact line each: `id\|name\|hindi\|role\|minutes\|cuisine\|picture\|colour\|method\|ingredient:qty`. Roles are breakfast, main, side, staple and sweet. `METHODS` holds generic steps per cooking method. Quantities are per adult portion. |
| `occasions.ts` | Festivals with dates, faith, suggested dishes and a note. Also `FAITHS`. |

All data ships inside the app, so no network is needed to plan.

---

## 7. Logic (`src/lib`)

| File | What it does |
|---|---|
| `planner.ts` | **Hard rules** in `allowed()`: diet, non-veg days, onion and garlic, Jain no-root, vegan, avoid list. **Scoring** in `makeWeek(prefs, seed)`: favourites, cuisines, health focus, variety. Phulka, rice and jeera rice get +3 so they're chosen more often. When dishes run short, the planner relaxes the time limit first, then the no-repeat rule. Also `swapOptions()` (similar, quick, light) and `mealNonVeg` / `isNonVegDay`. |
| `nutrition.ts` | `recipeNutrition`, `dishesNutrition`, `PLATE` targets (ICMR-NIN groups), `plateTotals`, `status()`. |
| `ration.ts` | `portions(prefs)`: adults count 1, children 0.6, seniors 0.8. `ration(week, prefs, 'month' \| 'week')` adds up ingredients, rounds to pack sizes and groups by aisle. `formatQty`. |
| `dates.ts` | Local-date helpers, Monday-first week, Hindi day and month names, `longDate`. |
| `i18n.ts` | `useT()`: English text is the key, Hindi comes from a table, and anything missing falls back to English. `useDishName()`. |
| `actions.ts` | `speak(text, hi)`, `whatsapp(text, phone?)` (opens a wa.me link), `menuText(day, hi)`, slot names and times. |
| `api.ts` | `online` (is a server set), `api(method, path, body?, token?)`, `ApiError`. |
| `sync.ts` | Talks to the server for the family side (section 9). |
| `cook.ts` | `useCookData()` for the cook screens (section 4.4). |
| `google.ts` | Google sign-in (section 10). |

---

## 8. Design system

### Colours (`theme.ts`, `C`)

| Token | Hex | Use |
|---|---|---|
| `ground` | `#F4F6EF` | Page background |
| `card` | `#FFFFFF` | Cards |
| `text` | `#14281D` | Main text, dark health card |
| `sub` | `#4F5F55` | Secondary text |
| `green` / `greenDark` | `#1E6B45` / `#14502F` | Primary buttons, links, selected state |
| `tint` | `#E3F0E6` | Selected card, finished-home card |
| `turmeric` / `turmericTint` / `turmericText` | `#F4B63F` / `#FCEFD0` / `#6B4A00` | Festivals, cook's finished-items notice |
| `veg` / `nonveg` | `#1E7A3C` / `#A3401F` | Veg and non-veg marks. `nonveg` is also used for error text. |
| `border` / `chipBorder` | `#E2E7DA` / `#D5DDCD` | Card and chip outlines |
| `warnTint` | `#F6E3DC` | Never-include chips when on |

The app is light mode only (`userInterfaceStyle: "light"`).

### Type (`F`)
- **Headings:** Anek Latin 700 / 600.
- **Body:** Inter 400 / 500 / 600.
- **Hindi:** Anek Devanagari 500 / 700, with a taller line height (24–28) so the matras don't clip.

`T` has five styles: `v="h1" | "h2" | "body" | "sub" | "label"`.

### Components (`ui/kit.tsx`)

| Component | Notes |
|---|---|
| `Screen` | Page shell (section 4). |
| `T` | Text with the styles above. |
| `Card` | `onPress` makes it a button. `label` is its accessible name. `side` and `below` hold extra buttons outside the pressable area, so a button is never inside another button. |
| `Btn` | `primary` (filled green), `outline`, `link`. `disabled` makes it 40% opacity. At least 44 pt tall. |
| `Chip` | On/off pill. `warn` gives it the never-include look. |
| `IconBtn` | Icon-only button. It always takes a spoken `label`. |
| `Icon` | Drawn SVG icons: today, week, feed, ration, home, swap, plus, minus, close, check, speak, play, next and others. |
| `Mark` | The Indian veg (green) or non-veg (brown) square mark. |
| `Field` | Labelled text input. |
| `Row`, `Wrap` | Horizontal row, and wrapping row for chips. |
| `goBack` | Safe back (section 4.5). |

**Other UI files**
- `ui/Dish.tsx`: draws a dish as a plate from the recipe's picture type (curry, dry, grain, flat, pieces) and colour. This avoids photos and keeps the app small.
- `ui/setup.tsx`: `SetupStep` (title, step dots, Next), `Steps`, and `flip(list, value)` for chips.

### Rules the UI follows
- **Touch targets:** at least 44 × 44.
- **Accessibility:** every icon-only control has an `accessibilityLabel`, and checkboxes use `accessibilityRole="checkbox"` and `accessibilityState`.
- **No nested buttons:** use `Card`'s `side` and `below` props.
- **Wording:**
  - Sentence case.
  - Plain words: "finished", "ration", "cook".
  - The cook side always speaks to her in her language first.
- **No emoji in the interface.** Icons are drawn.

---

## 9. Server sync (`lib/sync.ts`)

All calls go through `api()`. When `online` is false, every function here does nothing.

| Function | When | Server call |
|---|---|---|
| `homeToken()` (inside) | The first time the family needs the server | `POST /homes` → saves `homeToken` |
| `pushWeek()` | 1.5 s after any change to week, prefs, setup or profile (`startSync`) | `PUT /homes/me/week` with `{ week, weekStart, prefs, profile }` |
| `refreshHome()` | Today comes into view | `GET /homes/me` → `finished`, `cookSeen`, `cook.linked` |
| `createInvite(cook)` | Invite screen | pushes the week, then `POST /homes/me/invites` → 6-letter code |
| `clearFinished(item)` | Ration: "Got it" on a finished item | `DELETE /homes/me/finished/:item` |
| `eraseHome()` | My home: erase | `DELETE /homes/me` |
| `logEvent(name)` | `open_today`, `cook_open`, `week_changed` | `POST /events` or `/cook/events`. Never blocks and never shows an error. |

**Profile:** the family's other settings, sent with every week save so a new phone can get them back. It holds `lang`, `faiths`, `custom`, `links`, `cook` and `cookCardHidden`.

**Cook side** (`lib/cook.ts`)
- `GET /cook/today` loads her homes and menus, and tells the server she has seen today's menu.
- `POST /cook/homes/:id/report` sends `{ done, finished }`, then reloads.
- Dish ids this phone doesn't know, such as another family's own dishes, are dropped so nothing crashes.

**Errors**
- Family-side sync fails quietly. The phone keeps working offline, and the next change tries again.
- The cook side shows "Check the internet" with a Try again button. It's her main screen, so she should know.

---

## 10. Sign-in

### Family: Google (`lib/google.ts`)
1. `googleReady` is true when there's a server and a client ID for this platform. Otherwise the button is hidden.
2. `useGoogleSignIn(onDone).signIn()`:
   1. Opens Google and gets an **ID token**.
   2. Sends `POST /auth/google { idToken }`, with the current `homeToken` if there is one. The server checks the token with Google.
   3. Saves the returned `homeToken` and `googleEmail`.
   4. **Returning account:** loads its prefs, week and profile onto the phone, sets `onboarded`, then `rollWeek()`.
   5. Calls `onDone(returning)`. Welcome sends returning users to Today and new ones to setup.
3. **Families who started without signing in:** they sign in later from My home, and the server links their existing home to the Google account, so nothing is lost.
4. `WebBrowser.maybeCompleteAuthSession()` runs in `_layout.tsx` so the web pop-up closes whichever page it returns to.

**Limits**
- Expo marks this Google provider as deprecated. Before the store release, move to `@react-native-google-signin/google-signin`.
- It doesn't work in Expo Go. Use a development build.

### Cook: invite code
1. The family gets a single-use 6-letter code, valid for 7 days, made without 0/O/1/I.
2. The family sends it on WhatsApp or shows it as a QR code.
3. The cook enters it at `/cook/join` and gets a `cookToken`.
4. One cook can join several homes.

---

## 11. Language

- **Family side:** follows `lang`. English is the key, and `useT()` translates. To add Hindi for new text, put it in the `HI` table in `i18n.ts`. Missing entries show English, so nothing breaks.
- **Cook side:** follows the cook's language, from the server when she's signed in. Hindi by default. Its text is written inline in Hindi and English, because there are few strings and they change rarely.
- **Dish and ingredient names:** both are stored in English and Hindi in the data files.
- **Read-aloud:** `speak()` uses `hi-IN` or `en-IN`.

---

## 12. Running, testing, building

```powershell
npm install
npm run web                # web preview on http://localhost:8123 (.claude/launch.json "aahar-web")
npx expo start             # Expo Go / dev build
npx tsc --noEmit           # types
npx expo lint              # lint (React Compiler rules on)
npm test                   # planner, nutrition, ration logic (8 tests)
npx expo-doctor            # dependency check
```

| Build | Command | Needs |
|---|---|---|
| iPhone dev build | `eas build -p ios --profile development` | Expo login, Apple Developer account, phone registered with `eas device:create` |
| Android dev build | `eas build -p android --profile development` | Expo login |
| Pilot | `--profile pilot` | as above |
| Store | `--profile production`, then `eas submit` | store accounts, final app IDs |

---

## 13. Known gaps

| Gap | Plan |
|---|---|
| Never run on a real phone | Phase 2: iPhone dev build |
| Nutrition values are samples | Phase 3: IFCT 2017 |
| Hindi text not reviewed by a native speaker | Phase 3 |
| Cook morning reminder is a local notification (6, 7 or 8 AM, set on the cook screen; `lib/remind.ts`). Not in Expo Go on Android; needs the dev build. | Done |
| No push alerts to the family when items run out | Needs a push server; later |
| No crash reporting | Phase 3: Sentry |
| Google provider deprecated | Move to native Google sign-in before store release |
| App ID `com.aahar.app` is a placeholder | Decide before the first store build |
| No dark mode | Not planned for the pilot |
| No phone OTP sign-in | Skipped for the pilot. Google sign-in instead. |

---

## 14. Application design structure

How the app is put together, from the code layers down to the size of a button.

### 14.1 Layers

Each layer may only use the layers below it.

```
┌──────────────────────────────────────────────────────────────┐
│ Screens         src/app/**        what the person sees       │
│   use: ui, lib, data                                         │
├──────────────────────────────────────────────────────────────┤
│ UI kit          src/ui/*          Screen, Card, Btn, Chip,   │
│   use: theme, lib/i18n            Dish, SetupStep …          │
├──────────────────────────────────────────────────────────────┤
│ Logic & state   src/lib/*         store, planner, nutrition, │
│   use: data, api                  ration, sync, cook, google │
├──────────────────────────────────────────────────────────────┤
│ Data            src/data/*        ingredients, recipes,      │
│   use: nothing                    festivals (bundled)        │
├──────────────────────────────────────────────────────────────┤
│ Server          lib/api.ts →      API + Supabase Postgres    │
│                 BACKEND.md        (optional: offline works)  │
└──────────────────────────────────────────────────────────────┘
```

**Rules**
- **Screens:**
  - They hold no maths. Planning, nutrition and ration totals come from `lib`.
  - They hold almost no styling. Sizes and colours come from the kit and `theme.ts`.
  - They call `useStore` for state. For the server, the family side goes through `lib/sync` and the cook side through `lib/cook`. The exceptions are `cook/join` and the cook erase button, which call `api()` directly.
- **`lib`:** has no React Native UI imports. That's why `tests/logic.test.ts` can run the planner in plain Node.
- **`data`:** plain constants. Changing a recipe never needs a code change anywhere else.

### 14.2 Navigation map

```mermaid
flowchart TD
  index["/ (index)"] -->|not set up| welcome
  index -->|set up| today

  subgraph Setup
    welcome["/welcome"] -->|Google or continue| diet["/diet · step 1"]
    welcome -->|returning Google account| today
    welcome -->|I am a cook| cookjoin
    welcome -. chip .-> language["/language"]
    diet --> family["/family · step 2"] --> taste["/taste · step 3"]
    diet -. Skip .-> ready
    family -. Skip .-> ready
    taste -->|Create my week| ready["/ready"]
    taste -->|Build it myself| week
    ready --> addcook["/add-cook"]
    addcook -->|Add my cook| invite
    addcook -->|Skip| today
  end

  subgraph Tabs["Family tabs (bottom bar)"]
    today["/today"]
    week["/week"]
    feed["/feed"]
    ration["/ration"]
    home["/home"]
  end

  today --> recipe["/recipe/[id]"]
  today --> swap["/swap?day&slot"]
  today --> occasion["/occasion?id"]
  today --> health["/health"]
  today --> invite["/invite-cook"]
  today --> cook
  week --> swap
  swap --> adddish["/add-dish"]
  feed --> recipe
  recipe -->|Add to my week| weekadd["/week?add=id (picker)"]
  feed -->|Add to my week| weekadd
  health -->|Fix my week| week
  home -->|edit=1| diet
  home --> invite
  home --> occasion
  home --> cook

  subgraph Cook["Cook side"]
    cookjoin["/cook/join"] --> cook["/cook"]
    cook --> cookday["/cook/day?homeId"]
    cook -->|Add another home| cookjoin
  end
```

**How each kind of link moves**
| Move | Method | Effect |
|---|---|---|
| Tab bar | `router.replace` | Tabs don't pile up in history. Back from a tab leaves the app section rather than walking through tabs. |
| Into a detail (recipe, swap, invite) | `router.push` | Back returns to where you were. |
| Finishing setup | `dismissAll` + `replace('/today')` | Setup can't be reached with Back. |
| Back arrow | `goBack()` | Back if possible, else `/` (safe for deep links and web reloads). |
| Picker mode | `router.setParams({ add: '' })` | `/week?add=id` turns the week into "where should this dish go?". Cancel clears the parameter without leaving. |

### 14.3 Screen anatomy

Every screen is a `Screen`. It has five slots, top to bottom. The page is at most **520 px wide** and centred, so it reads like a phone on tablets and on web.

```
┌───────────────────────────────┐  ← safe area (top)
│ ‹                             │  back      IconBtn 44×44, only with `back`
│ Friday, 5 December            │  kicker    T label 13/19, sub colour
│ Today's menu                  │  title     T h1 30/38, Anek Latin 700
│                               │
│ ┌───────────────────────────┐ │  children  scroll area, padding 20,
│ │ card                      │ │            12 between items
│ └───────────────────────────┘ │
│ ┌───────────────────────────┐ │
│ │ card                      │ │
│ └───────────────────────────┘ │
│            …                  │
├───────────────────────────────┤
│ [      Primary action       ] │  footer    fixed, padding 20 × 8, gap 6
│        secondary link         │            (not scrolled)
├───────────────────────────────┤
│ Today Week Feed Ration My home│  tabs      58 high, only with `tabs`
└───────────────────────────────┘  ← safe area (bottom)
```

**What the slots are for**
- **Footer:** the screen's main action, which is always in reach: Next, Create my week, Share list, All done.
- **Tabs:** only on the five family tab screens. Setup, detail screens and the cook side have none, so each of those screens has one clear way out.

### 14.4 Layout sizes

All values come from `ui/kit.tsx` (`styles`).

**Spacing**
| Token | Value | Where |
|---|---|---|
| Page padding | 20 | Scroll content, footer sides |
| Stack gap | 12 | Between items on a page |
| Card padding / inner gap | 14 / 6 | Inside every card |
| Row gap | 10 | `Row` |
| Chip gap | 8 | `Wrap` |
| Field label gap | 6 | Label above input |
| Footer gap | 6 | Between footer buttons |

**Corner radius**
| Element | Radius |
|---|---|
| Card, button | 16 |
| Text input | 12 |
| Chip | 22 (pill) |
| Step bar | 3 |
| Veg mark | 3 |

**Heights (touch targets)**
| Element | Height |
|---|---|
| Primary / outline button | 54 |
| Link button | 44 |
| Chip | at least 44 |
| Icon button | 44 × 44 |
| Text input | at least 48 |
| Tab | at least 58 |
| Setup step bar | 5 |

**Type scale**
| Style | Font | Size / line height | Colour |
|---|---|---|---|
| `h1` | Anek Latin 700 | 30 / 38 | text |
| `h2` | Anek Latin 600 | 19 / 26, 4 above | text |
| `body` | Inter 400 | 15 / 22 | text |
| `sub` | Inter 400 | 13 / 19 | sub |
| `label` | Inter 600 | 13 / 19 | sub |
| Button | Inter 600 | 16 | white or green |
| Chip | Inter 500 | 14 | text |
| Tab label | Inter 500 | 11 | green when active, else sub |
| Hindi headings in cards | Anek Devanagari 700 | 19 / 28 | text |
| Hindi body | Anek Devanagari 500 | 15 / 24–26 | text |

**Element states**
| Element | Normal | Pressed | On / selected | Disabled |
|---|---|---|---|---|
| Primary button | green fill, white text | greenDark | | 40% opacity |
| Outline button | white, chipBorder outline, green text | | | 40% opacity |
| Card (pressable) | white, border | 70% opacity | `tint` fill + green border (diet choice, finished home) | |
| Chip | white, chipBorder | | `tint` + green border | |
| Chip `warn` | white | | `warnTint` + nonveg border | |
| Tab | sub colour | | green icon and label, `selected` state | |

### 14.5 Screen wireframes

These are the main screens as they're actually laid out. Names in `code` are the components used.

**Welcome** (`welcome.tsx`)
```
 Aahar                       [English]   Row: T h2 · Chip
     (rajma) ( POHA ) (phulka)           Dish 96 · 120 · 96
 Aaj kya banau? Sorted for the week.     T h1
 Your family sets its food choices…      T sub
 [     Continue with Google      ]       Btn primary (when set up)
 [  Continue without signing in  ]       Btn outline
 Sign in with Google to keep…            T sub
 ─ footer ─
        I am a cook and I have an invite Btn link
```

**Setup step** (`SetupStep` → diet / family / taste)
```
 ‹
 What does your family eat?              title
 ▬▬▬▬▬▬▬ ▬▬▬▬▬▬▬ ───────                 Steps (1 of 3)
 ┌──────────┐ ┌──────────┐               Cards 48% wide, 2 columns
 │Vegetarian│ │Eggetarian│               selected = tint + green border
 │No egg…   │ │Veg plus… │
 └──────────┘ └──────────┘
 Which days are non-veg?                 T h2
 (Mo)(Tu)(We)(Th)(Fr)(Sa)(Su)            44-wide circles, red = non-veg
 ┌ No onion, no garlic        (●) ┐      Card + Switch
 ─ footer ─
 [            Next              ]        Btn primary
              Skip                       Btn link (makes a week, → ready)
```
With `?edit=1`: no step bar, the note "Changes apply the next time you remake the week", and a single **Done** button.

**Today** (`today.tsx`)
```
 Friday, 5 December                      kicker (longDate)
 Today's menu                            title
 ┌ Today is Diwali ───────────────┐      Card turmeric (only on the day)
 │ See the suggested menu         │
 └────────────────────────────────┘
 ┌────────────────────────────────┐      Card ×3 (breakfast, lunch, dinner)
 │ (plate) ■ Breakfast, 8:00   ⇄  │      Dish 72 · Mark · label · IconBtn swap
 │  72     Vegetable poha         │      T 17 semibold
 │         Phulka, Raita          │      T sub (sides)
 │         310 kcal · 9 g · 20 min│      T sub
 └────────────────────────────────┘
 ┌ Sunita has seen today's menu ──┐      cook card (or "Add your cook" ✕)
 │ She says atta is finished      │
 │ Add to list · Open cook's view │
 └────────────────────────────────┘
 ┌ Per adult today (dark) ────────┐      Card text colour fill
 │ 1850 kcal · 62 g protein · …   │
 └────────────────────────────────┘
 Nutrition figures are approximate…      T sub
 ─ tabs ─
```

**Ration** (`ration.tsx`)
```
 From your plan · 2 adults, 2 children   kicker
 Ration: December                        title
 (Whole month) (Fresh this week)         Chips (one on)
 ┌ Cook says finished: Atta. … ───┐      turmericTint card + "Got Atta" chips
 Grains and flour                        T h2 per aisle
 ┌────────────────────────────────┐
 │ ☐ Atta                  5 kg   │      checkbox rows ≥44 high
 │ ☑ Rice                  2 kg   │      ticked = sub colour
 └────────────────────────────────┘
 Tick what you already have at home.     T sub
 [ What can I cook from home? ]          Btn outline → /pantry
 ─ footer ─
 [     Share list on WhatsApp     ]
 ─ tabs ─
```

**Cook: homes** (`cook/index.tsx`)
```
 ‹  शुक्रवार, 5 दिसंबर                     kicker (Hindi date)
 नमस्ते, Sunita                           h1 in Anek Devanagari
 आज 2 घरों में खाना बनाना है                T sub
 ┌ Sharma ji              बाकी ───┐      Card per home, "हो गया" when all done
 │ (plate) नाश्ता · 8:00            │      Dish 44 + slot + dishes
 │ (plate) दोपहर · 1:30 · हो गया     │
 └────────────────────────────────┘
 मेरा डेटा मिटाएँ                           Btn link (tap twice)
 ─ footer ─
        एक और घर जोड़ें                     Btn link
```

**Cook: one home's day** (`cook/day.tsx`)
```
 ‹
 For 4 people                            kicker
 Sharma ji                               title
 नाश्ता                       (बन गया)    h2 + Chip done toggle
 ┌────────────────────────────────┐
 │ (plate) पोहा                     │      Dish 72 · Hindi 19/28
 │  72    पोहा 192 g, प्याज़ 96 g…   │      quantities × portions
 │        [speak] [play]          │      IconBtns: Listen, Video (drawn icons)
 └────────────────────────────────┘
 … lunch, dinner …
 [   कोई सामान खत्म है?   ]              Btn outline → warn chips
 (Atta) (Curd) (Onion) …
 ─ footer ─
 [           सब बन गया           ]        Btn primary
```

### 14.6 Screen states

Every screen that loads or depends on data has an answer for each state.

| State | How it looks | Where |
|---|---|---|
| **Empty plan** | "No plan yet." + **Create my week** | Today |
| **Empty meal** | Card says "Add a dish", the swap button becomes **+** | Today, Week |
| **Empty list** | "Add dishes to your week to see the list." The share button is disabled. | Ration |
| **No cook** | "Add your cook" card with ✕ to hide it for good | Today |
| **Cook not joined** | "Sunita has not joined yet" | Today |
| **Loading** | "Loading…" / "लोड हो रहा है…" text. No spinners. | Cook screens |
| **Server error, cook side** | Red text "Check the internet" + **Try again** | Cook homes, cook day |
| **Server error, family side** | Nothing shown. The phone keeps working and the next change tries again. | All sync |
| **Offline build** (`online` false) | Cook join offers "Preview the cook's view". The Google button is hidden. | Welcome, cook join |
| **Busy** | Button text becomes "…" and it's disabled | Google, invite, join |
| **Destructive** | First tap changes the label ("Tap again to erase everything" / "पक्का?"), second tap acts | My home erase, cook erase |
| **No menu for a home** | "आज का मेनू नहीं है" | Cook homes |
| **Unknown recipe** | "Recipe not found" screen with Back | Recipe |

### 14.7 Interaction patterns

| Pattern | Rule | Examples |
|---|---|---|
| **Whole card is the tap target** | The card opens the main thing. A secondary action sits in `side` or `below`, never inside it. | Meal card → recipe. Swap icon on the side. |
| **Chips for choices** | Single choice: one chip on. Multiple choice: toggle with `flip()`. | Diet focus, avoid, cuisines, ration view |
| **Footer holds the next step** | One primary button, at most one link under it | Every setup screen, Ration, cook day |
| **Two taps to destroy** | No dialog. The button asks again in its own label. | Erase data (family and cook) |
| **Hand off, don't rebuild** | WhatsApp, video and Google open the real app or site | Share list, send to cook, video, sign-in |
| **Read aloud** | Every cook-facing dish has Listen. The family recipe has it too. | Recipe, cook day, add-cook sample |
| **Instant, then sync** | Changes apply on the phone at once, and the server gets them 1.5 s later | Week, prefs, profile |
| **Undo by toggling** | Done, finished and ticked can all be tapped again to undo | Cook done chip, ration ticks |

### 14.8 What happens on each main action

| Person does | Screen | Store change | Server |
|---|---|---|---|
| Finishes setup | taste → ready | `generate()` → `week`, `weekStart` | (after `onboarded`) `PUT /homes/me/week` |
| Swaps a meal | swap | `setMeal(day, slot, ids)` | `PUT /homes/me/week` after 1.5 s |
| Opens Today | today | `finished`, `cookSeen`, `cook.linked` updated | `GET /homes/me`, `POST /events` |
| Invites cook | invite-cook | `cook` set | `PUT week` → `POST /homes/me/invites` |
| Ticks "Got Atta" | ration | `finished` −, `have` toggled | `DELETE /homes/me/finished/atta` |
| Signs in with Google | welcome / home | `homeToken`, `googleEmail` (+ plan if returning) | `POST /auth/google` |
| Erases data | home | `reset()` | `DELETE /homes/me` |
| Cook joins | cook/join | `cookToken` | `POST /cook/join` |
| Cook opens homes | cook | — (screen state) | `GET /cook/today` (marks seen) |
| Cook marks done / finished | cook/day | — | `POST /cook/homes/:id/report` |
| Cook erases data | cook | `cookToken` cleared | `DELETE /cook/me` |

### 14.9 Two languages

- **Family side:** the layout doesn't change between languages. Only the text does, through `useT()`.
- **Hindi font:** Hindi text uses Anek Devanagari with a taller line height (24–28 instead of 22), so matras and conjuncts aren't cut off.
- **Cook side:**
  - Hindi first.
  - Where a cook might be confused (join screen, errors), Hindi and English appear together, with Hindi on top.
- **Numbers:** quantities and times stay in Western digits (192 g, 8:00) in both languages, as they appear on packets and clocks.
- **Dish names:** the dish's own Hindi name from `recipes.ts`, not a translation of the English.

### 14.10 Dish pictures

The app draws a plate for every dish instead of using photos.
- It stays small.
- Families' own dishes look like the rest.
- Nothing has to be downloaded.

**How a plate is drawn** (`ui/Dish.tsx`, 100 × 100 grid scaled to `size`)
- **Rim:** two circles, outer `#C9D1CE` and inner `#F1F3F1`.
- **Food:** drawn in the recipe's `base` colour, by `kind`:

| `kind` | Drawing | Examples |
|---|---|---|
| `curry` | Full bowl of colour, a light swirl, two cubes, green leaves | Dal, rajma, paneer curry |
| `grain` | Filled circle with scattered grains, two leaves | Poha, upma, rice |
| `flat` | Round flatbread with brown spots | Phulka, paratha, dosa |
| `dry` | Scattered rounded pieces | Bhindi, aloo sabzi |
| `pieces` | Three round pieces | Idli, laddoo |

**Sizes used:** 120 (welcome centre), 96 (welcome sides), 72 (meal and cook cards), 44 (cook homes list), 42 (ready strip).

With no recipe (an empty meal), it draws an empty plate.

### 14.11 Accessibility checklist

- [x] All tap targets at least 44 × 44. Main buttons are 54.
- [x] Every icon-only button has an `accessibilityLabel`. Tabs use `role="tab"` and `selected`. Ration rows use `role="checkbox"` and `checked`. Chips report `selected`.
- [x] The veg mark has a spoken label ("Veg" / "Non-veg"), so it doesn't rely on colour alone. Its shape also differs: a circle for veg, a triangle for non-veg.
- [x] The setup step bar announces "Step n of 3".
- [x] Text contrast: `text` on `ground` and `card`, and white on `green`, all pass WCAG AA. The `sub` colour is only used at 13 px and above.
- [x] No nested buttons (`Card` `side` / `below`).
- [x] Read-aloud on every cook-facing dish.
- [ ] Not yet tested with VoiceOver or TalkBack on a real phone (Phase 2).
- [ ] Doesn't yet respond to the phone's text-size setting (`allowFontScaling` is on by default, but layouts haven't been checked at large sizes).
