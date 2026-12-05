# Pink Tax Checker 🍓

**Keep the pink. Lose the tax.** Snap a photo of a personal-care product, and Pink Tax Checker tells you if an equivalent, cheaper version exists, compared fairly by price per unit.

Built for the Draki Pink Hackathon (SF, Dec 4 2026).

## Run it

1. Install Node.js LTS (nodejs.org) and the **Expo Go** app on your phone.
2. In this folder:
   ```bash
   npm install
   cp .env.example .env      # Windows: copy .env.example .env
   ```
3. Put your key in `.env`: `EXPO_PUBLIC_OPENAI_API_KEY=sk-...`
4. Start:
   ```bash
   npx expo start
   ```
   Scan the QR code with Expo Go (Android) or the Camera app (iPhone). Phone and laptop must be on the same Wi-Fi. If the Wi-Fi blocks it, use `npx expo start --tunnel`.

## How it works

```
photo (expo-image-picker, quality 0.5, base64)
  → OpenAI Vision → strict JSON (brand, category, size, price…)
  → match against data/products.json (category + brand + fuzzy name)
  → price-per-unit comparison → savings
  → "I'll switch" → AsyncStorage (total + history) + confetti
```

- **AI only recognizes; it never invents prices.** Prices come from our own database.
- Comparison is **per oz / per count**, not per package.
- Approximate matches are labeled **"Similar product found"**. Unknown products get "Not on our pink list yet" instead of a guess.
- **TRY DEMO 🍓** works with no camera, no internet and no API key, as a backup for live judging.
- Reset savings before a demo in Settings → Reset savings & history.

## Screens

Home (savings dashboard) · Scan (pink scanner frame → camera / gallery) · Analyzing · Result (EXACT MATCH / SIMILAR ALTERNATIVE / NO PRICE DIFFERENCE / NO VERIFIED MATCH) · History (tap to reopen a result) · Settings (sound, animations, reset, about). Bottom navigation: Home / Scan / History / Settings.

Preview on a laptop: `npx expo start` then press `w`.

## Live web fallback (optional keys)

- **Context.dev** (`EXPO_PUBLIC_CONTEXT_DEV_API_KEY`): if a scanned product is not an exact match in `data/products.json`, the app asks Context.dev's Answers API (fast mode) for current US retail prices of the product and its closest men's/neutral (or women's) equivalent. Results are labeled **LIVE WEB ESTIMATE** with source links, never as verified.
- **Runware** (`EXPO_PUBLIC_RUNWARE_API_KEY`): generates product renders for the comparison cards when we have no product photo (marked "AI image"). Without a key, the app shows category icons.

## Project structure

```
App.js                    navigation (tabs + flow screens), fonts, providers
src/theme.js              Strawberry Candycore design system (colors, fonts, radii)
src/screens/              Home, Scan, Analyzing, Result, History, Settings, Error
src/components/           CandyButton, Pinky, CountUp, BottomNav, Layout helpers
src/services/settings.js  sound / animation preferences (persisted)
src/services/feedback.js  success chime + haptics
src/services/openai.js    Vision call + JSON sanitizing + friendly errors
src/services/camera.js    camera / gallery picker
src/services/storage.js   savings + history (AsyncStorage)
src/utils/match.js        matching + price-per-unit math
data/products.json        10 Target product pairs (exact + similar)
assets/pinky.png          our original mascot
```

## ⚠️ Demo limitations

- Prices in `data/products.json` were collected from target.com on Dec 4, 2026 and can change; re-check before demoing. Pairs are tagged `exact` (same brand/format/size) or `similar` (same purpose, different brand or formula).
- **API key:** `EXPO_PUBLIC_*` variables are bundled into the app. That's acceptable for a hackathon demo only. In production, photos must go through our own backend, which holds the OpenAI key.
- Next steps: live retailer price APIs, history screen and badges, share card for Instagram Stories.
