# Aahar frontend

How the Aahar app is built. It covers the stack, folders, screens, state, data, logic, the design system, server sync, sign-in, and how to run, test and build. The backend is described in `server/README.md`.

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
| `/week` | `week.tsx` | Seven days × three meals, swap any meal, "Remake week". Opened with `?add=<recipeId>` it becomes a picker for where to put a dish. |
| `/feed` | `feed.tsx` | "New this week" dish ideas, each opens its recipe or adds to the week. |
| `/ration` | `ration.tsx` | Shopping list from the plan, by aisle. Whole month or fresh this week. Tick what you have. Cook's finished items at the top. Share on WhatsApp. |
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
| No push notifications (cook morning reminder, finished alerts) | Phase 3 |
| No crash reporting | Phase 3: Sentry |
| Google provider deprecated | Move to native Google sign-in before store release |
| App ID `com.aahar.app` is a placeholder | Decide before the first store build |
| No dark mode | Not planned for the pilot |
| No phone OTP sign-in | Skipped for the pilot. Google sign-in instead. |
