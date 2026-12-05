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
