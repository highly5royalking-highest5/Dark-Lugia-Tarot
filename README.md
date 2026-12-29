# Dark Lugia Tarot

An offline-capable tarot reading app with a browser UI, original Sanctuary-themed interpretations, optional sprite animation modules, and a Capacitor Android wrapper.

## Repository structure

```text
assets/
  data/diablo-sanctuary-tarot.json
  sprites/README.md
src/
  sanctuary.js
  spriteStore.js
  spriteAnimator.js
  spreads.js
  tarotEngine.js
android/
  app/src/main/assets/diablo-sanctuary-tarot.json
.github/workflows/build-apk.yml
index.html
```

The tarot JSON contains 78 original interpretations based on standard tarot archetypes; it does not reproduce guidebook text. Sprite PNGs are not included yet. `assets/sprites/README.md` documents the expected transparent sheets and frame configuration; exact frame dimensions must come from the supplied art.

## Run

Install dependencies and create the web bundle:

```sh
npm ci
npm run build:web
```

Serve `dist/` with a static server for browser testing. The `index.html` app also works directly in a modern browser; the engine uses the bundled data fallback when local fetch is unavailable.

## Test

Run syntax and behavior tests:

```sh
npm test
```

## Android APK

The Capacitor Android project is checked in. Build locally with an installed Android SDK:

```sh
npm ci
npm run apk:prep
cd android
./gradlew assembleDebug
```

The APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`. The `Build Android APK` GitHub Actions workflow validates the deck and modules, builds the debug APK, verifies both bundled JSON asset locations, and uploads the APK artifact. Dispatching the workflow or pushing a `v*` tag also publishes/updates a GitHub Release with the APK.

`webDir` is `dist`, because Capacitor rejects `.` as an invalid web directory and copying the repository root would package `node_modules` and source-control files. `npm run apk:prep` builds `dist`, copies the JSON to the native assets root, and syncs Capacitor.

Android JSON packaging verification:

```sh
unzip -l android/app/build/outputs/apk/debug/app-debug.apk \
  | grep -E 'assets/(diablo-sanctuary-tarot\.json|public/assets/data/diablo-sanctuary-tarot\.json)$'
```

The Gradle `copyTarotDeckAsset` task copies the source JSON into `android/app/src/main/assets/` before every build.
