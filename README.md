# Nepsis Shield

An Orthodox Christian prayer app: the daily prayers, Scripture readings, the saints, the fasts and a prayer rope, for
everyday life, with added prayers and guides for military, first responders, medical teams, dispatchers, chaplains and
others who serve. It is a React and Vite progressive web app, packaged for Android with Capacitor.

## Local setup

Node 22 or later and pnpm.

```sh
pnpm install
pnpm dev     # Vite dev server
pnpm build   # production build into dist/, then prerendered pages
pnpm test    # Playwright tests; builds and serves the app on port 4173 first
```

## Life and Service Guide

`/field-manual` holds short prayers, checklists and pastoral and safety notes for duty, stress, travel, grief,
courage, the wounded and sick, the departed and thanksgiving after danger, with a brief for each role.

## Offline use

The app ships a service worker and a web app manifest:

- `public/sw.js` caches the app shell, the guide, the Download page, Release Notes, About, Privacy and the main routes.
- `public/offline.html` is the fallback page when a route has not been cached.
- `public/manifest.webmanifest` makes the app installable and adds shortcuts for morning and night prayers, the Jesus
  Prayer and the one-minute reset.

Daily readings, saints and links to other sites still need a connection.

## Android APK download

GitHub Actions workflows build and release the Android APK.

Workflow files:

- `.github/workflows/android-debug-apk.yml` builds a debug APK and publishes a rolling GitHub prerelease tagged `android-debug-latest`.
- `.github/workflows/android-release.yml` publishes versioned APK files to GitHub Releases and supports optional signed release APKs.

The debug workflow uploads an artifact named:

- `ortho-companion-debug-apk`

It also publishes these release assets:

- `nepsis-shield-beta.apk` - stable direct-download filename used by the app (labelled "Public beta").
- `ortho-companion-latest-debug.apk` - the same file under its old name, kept so older links still work.
- `ortho-companion-debug-<run-number>.apk` - run-specific debug APK copy.

Stable debug APK URL format:

- `https://github.com/<owner>/<repo>/releases/download/android-debug-latest/nepsis-shield-beta.apk`

The release workflow accepts a version number and can publish:

- debug APK for testing
- signed release APK when signing secrets are configured
- unsigned release APK only when signing secrets are missing

Signing secrets for release builds:

- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

To publish the first signed release:

1. Make a keystore once, on your own computer, and keep it and its passwords somewhere safe. Losing it means the app can never be updated under the same name.
   `keytool -genkeypair -v -keystore nepsis-release.keystore -alias nepsis -keyalg RSA -keysize 4096 -validity 10000`
2. Turn it into text for GitHub: `base64 -w0 nepsis-release.keystore` (macOS: `base64 -i nepsis-release.keystore`).
3. In GitHub, Settings > Secrets and variables > Actions, add the four secrets above.
4. Run the **Publish Android Release** workflow. It publishes a numbered release and keeps the newest signed APK at the fixed `android-release-latest` release.
5. On Vercel, set `VITE_APK_CHANNEL=release` and redeploy. The Download button then points to the signed APK and is labelled "Signed release" instead of "Public beta".

The app has a dedicated `/download` page and a visible **Download APK** button in the header, footer, About page, and Download page. By default, the app points to this repository's rolling APK release:

- `MidnixhtW/nepsis-shield`

Configure these optional deployment variables only when overriding the default APK source:

- `VITE_GITHUB_REPOSITORY` - GitHub repository in `owner/repo` format. This lets the app build a different stable GitHub Release APK URL.
- `VITE_APK_DOWNLOAD_URL` - optional direct link to a custom APK file. Overrides the GitHub Release URL.
- `VITE_APK_ARTIFACTS_URL` - optional link to the build artifacts or release page.
- `VITE_APK_VERSION` - displayed APK version, defaults to `1.0.0`.
- `VITE_APK_RELEASE_DATE` - displayed release date/status.

## Android APK packaging

Capacitor is configured with:

- App name: `Nepsis Shield`
- Android package ID: `com.nepsisshield.app` (the Google Play listing; it cannot change)
- Web build directory: `dist`

## App icon assets

The mark is a round shield with a Greek cross and IC XC NI KA. Its sources:

- `public/brand-mark.svg`, `public/app-icon.svg` and `public/favicon.svg` for the web, PWA and store icons.
  `node scripts/generate-web-icons.mjs` renders the PNG icons, `favicon.ico` and `og-image.png` from them.
- `resources/android/icon-foreground.svg` and `resources/android/icon-background.svg` for the Android adaptive icon.

The automated APK workflow:

1. Installs dependencies.
2. Builds the Vite web app.
3. Generates the native Android project with Capacitor.
4. Syncs the web build into Android.
5. Builds a debug APK.
6. Uploads the APK as a downloadable workflow artifact.

For local native development, the package scripts are still available:

- `build` creates the web bundle Capacitor packages.
- `cap:add:android` creates the Android native project the first time.
- `cap:sync` copies the latest web build into Android.
- `cap:open` opens the Android project in Android Studio, where you can build an APK or AAB.

For future app updates, rebuild the web app, sync Capacitor, then build again from Android Studio or rerun the automated APK workflow.
