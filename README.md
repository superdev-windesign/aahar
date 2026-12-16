# Aahar

Weekly Indian meal planner for a family and its cook. Expo (React Native, TypeScript).
Built from the plan in `../Aahar-Project`.

## Run

    npx expo start        # scan the QR code with Expo Go
    npm test
    npx tsc --noEmit
    npx expo lint

## Layout

- `src/app` screens (Expo Router)
- `src/data` ingredients, recipes, occasions
- `src/lib` planner, nutrition, ration, saved state
- `src/ui` shared components

## Not real yet

- Sign-in buttons go straight to setup.
- The week is built by fixed rules, not AI.
- The cook's view runs on the same phone; two phones need a server.
- WhatsApp opens with the message filled in; the user presses send.
- Nutrition values are approximate sample data, not IFCT 2017.
- Hindi covers menus, dish names, the cook's view and main headings only.
- Dish pictures are drawings. Recipe steps are generic. Festival dates need checking.

## Google sign-in

Families can sign in with Google so their plan comes back on a new phone. A family that started
without signing in keeps its plan when it signs in later (My home → Keep your plan safe).
The button is hidden until both of these are set:

1. In Google Cloud Console → APIs & Services → Credentials, create OAuth client IDs:
   - **Web application**: add `http://localhost:8123` (and the web app's real address) under
     *Authorized JavaScript origins* and *Authorized redirect URIs*.
   - **iOS**: bundle ID from `app.json`. **Android**: package name and the SHA-1 of the signing key.
   iOS and Android sign-in need a development build (`npx expo run:ios` / EAS); Expo Go cannot do it.
2. App `.env`: `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`, `..._IOS_CLIENT_ID`, `..._ANDROID_CLIENT_ID`.
   Server: `GOOGLE_CLIENT_IDS` with the same IDs, comma-separated (on Hostinger, in the site's
   Node.js environment variables), then restart the API.

The server checks every Google ID token with Google before trusting it (`POST /auth/google`).

## Going live

1. **Server** (Coolify, base directory `/server`): deploy `main`, then run `npm run migrate` in the
   container after any change to `server/schema.sql`.
2. **Check it**: `node server/smoke.js https://your-server` runs the whole family and cook flow on the
   live server with a test family and cook, and erases them afterwards.
3. **Expo project**: `npx eas-cli init` once, to create the project and save its ID in the app config.
4. **Phone builds**: `npx eas-cli build -p android --profile pilot` gives an installable Android app.
   `-p ios` needs a paid Apple Developer account, and the phone added with `npx eas-cli device:create`.
5. **Invite links that open the app**: set `APPLE_TEAM_ID` and `ANDROID_SHA256` on the server (see
   `server/.env.example`). Use a real domain before store release: the address is built into the app.
6. **Stores**: `--profile production`, then `npx eas-cli submit`. Set `APP_STORE_URL` and
   `PLAY_STORE_URL` on the server so the invite page can send new cooks there.
