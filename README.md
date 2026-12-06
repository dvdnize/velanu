# Velanu

A phone-first app for learning **Velanu**, the language made for David Nizeyimana. It is a Progressive Web App and an Android app built from the same screens. Dictionary, phrases, the story *Teva na Lumo*, grammar, flashcards, and quizzes all play the bundled recordings, so the app keeps working with the network off.

The word list is the supplied dictionary (508 entries) and phrase list (64 lines). The app does not add vocabulary.

## Run the web app

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. `npm run dev` rebuilds `src/data/content.json` from `content/dictionary.csv`, `content/phrases.csv`, and `content/grammar.md`.

## Build and install the PWA

```bash
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```

`dist/` is a static site. A service worker precaches the app shell and all 572 MP3s. Chrome on a normal (not private) window at `http://127.0.0.1:4173` or `http://localhost:4173` shows an install prompt: install Velanu from the address-bar icon, or the browser menu → **Install app** / **Add to Home screen**. After that, the icon opens fullscreen and the recordings play with the network off.

Android Chrome will only offer that install over HTTPS, or on localhost. This project is not deployed anywhere public. On David’s Infinix phone, install the APK below instead of hosting the site.

## Build the Android app

Requirements: JDK 21, Android SDK platforms 36 and build-tools 37 (Capacitor 9), and `ANDROID_HOME` pointing at the SDK.

```bash
npm run build
npx cap sync android
cd android
printf 'sdk.dir=%s\n' "$ANDROID_HOME" > local.properties
./gradlew assembleDebug
```

The debug APK is `android/app/build/outputs/apk/debug/app-debug.apk`. It is signed with the Android debug certificate. Package name `com.velanu.learn`, app name **Velanu**, `minSdk` 24 (Android 7.0). The 572 recordings, the service worker, and the web manifest are inside the APK.

## Install the APK on an Infinix (or any Android phone)

1. Copy `velanu-debug.apk` onto the phone. A USB cable, Bluetooth, or Nearby Share is enough. You do not need a store account.
2. On Android 8 and newer, “unknown sources” is a per-app switch. Open **Settings → Apps → Special app access → Install unknown apps**.
3. Choose the app that will open the file (Files, or My Files on Infinix). Turn on **Allow from this source**.
4. Open the APK from that file manager and tap **Install**. Android will say the app is from an unknown developer. That is expected for this debug-signed build. Continue.
5. Open **Velanu** from the app list. No account and no network are required after install. The recordings are already in the app.
6. On Android 7, the switch is the older global one: **Settings → Security → Unknown sources**.
7. A later APK signed with a different key will not install over this one. Uninstall Velanu first, then install the new file. Saved flashcards and quiz scores live in the app’s storage and are removed with the uninstall.

## What is inside

- **Home.** A daily word (same word for the whole local day), with respelling, IPA, and a play button.
- **Dictionary.** Search Velanu or English. Filter by category and part of speech. Each entry shows the respelling and IPA and plays its clip.
- **Phrases.** Sayings, numbers, and the story, line by line. **Play the whole story** reads *Teva na Lumo* in order.
- **Grammar.** Sounds, particles, the ba-/ma- noun classes, tense prefixes, numbers, and word-building, taken from the grammar notes.
- **Flashcards.** Velanu → English and English → Velanu, with audio. **I know this** / **Still learning** is stored on the device.
- **Quiz.** Multiple choice for meaning, listen-and-pick, and putting a real phrase back in order. Scores stay on the device.

Progress is in `localStorage` (`velanu.cards.v1`, `velanu.quizzes.v1`). Nothing is sent to a server.

## Checks that already passed

- `npm test` covers tokenization, the daily word, and that quizzes only rearrange supplied words and phrases.
- The production service worker lists all 572 MP3s. In Chrome, after install, the cache holds 572 clips. With the network switched off, the home screen still loads and `mi.mp3`, `lumo.mp3`, and the first story line return real ID3 audio.
- In a normal Chrome profile, `Page.getInstallabilityErrors` is empty and `beforeinstallprompt` fires. A private window hides the install prompt; that is the browser, not the manifest.
- `aapt dump badging` on the debug APK reports `com.velanu.learn`, label `Velanu`, and a launchable `MainActivity`. `apksigner` shows the Android debug certificate. The APK contains 572 MP3s.
- The same APK installed on an Android emulator (`adb install`) and opened to the home screen, including after the app data was cleared.
