# Nepsis Shield

An Orthodox Christian prayer app: the daily prayers, Scripture readings, the saints, the fasts and a prayer rope, with
extra prayers and guides for military, first responders, medical teams, dispatchers and chaplains. It is a React and
Vite web app that installs as a PWA, packaged for Android with Capacitor. The site is https://www.nepsisshield.com.

## Running it

Node 22 or later and pnpm.

```sh
pnpm install
pnpm dev         # dev server
pnpm build       # build into dist/, then prerender the public pages
pnpm test        # Playwright; builds and serves the app on port 4173 first
pnpm typecheck
pnpm lint
```

## Layout

- `src/` is the app. Routes are in `src/App.tsx`, prayers and other texts in `src/content/`, logic in `src/lib/`.
- `api/` holds the Vercel functions: prayer groups, the fast count, web push and the Philokalia Guide. Shared code is
  in `api/_lib/`, which Vercel does not serve as routes.
- `public/sw.js` is the service worker. It caches the app shell and the main routes; `public/offline.html` is the
  fallback for a route that was never cached. Daily readings and saints still need a connection the first time.
- `scripts/prerender.mjs` runs after `vite build` and writes a static HTML file for each public page. Its page list
  must match the rewrites in `vercel.json`.

## Deploying

The web app is hosted on Vercel. `vercel.json` sets the rewrites and security headers (see
`SECURITY_HEADERS.md`).

Server settings, all set in the Vercel project:

- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (or the `KV_REST_API_*` pair the Upstash integration adds)
  for prayer groups, the fast count and push subscriptions. Without them those features are off.
- `ANTHROPIC_API_KEY` and `GUIDE_ACCESS_CODE` for the Philokalia Guide. `GUIDE_MODEL` overrides the model in
  `api/_lib/guide.ts`.

Build settings, all optional:

- `VITE_APK_CHANNEL=release` points the Download button at the signed APK instead of the beta.
- `VITE_GITHUB_REPOSITORY` (`owner/repo`) changes where APKs are downloaded from. The default is
  `MidnixhtW/nepsis-shield`.
- `VITE_APK_DOWNLOAD_URL` links straight to an APK file instead of a GitHub release.
- `VITE_APK_ARTIFACTS_URL` links to a build artifacts or releases page.
- `VITE_APK_VERSION` is the APK version shown on the Download page (default `1.0.0`).

The "Send prayer reminders" and "Announce new version" workflows call `/api/push-send`. They prove who they are with
a GitHub OIDC token, so no shared secret is needed.

## Android

Capacitor uses the package ID `com.nepsisshield.app` (the Play listing, so it cannot change) and packages `dist/`.

To work on the native app locally:

```sh
pnpm build
pnpm cap:add:android   # first time only
pnpm cap:sync
pnpm android:patch-build && pnpm android:apply-icon && pnpm android:apply-widget
pnpm cap:open          # Android Studio
```

The Android project is generated, not committed, so the last three scripts add the version, the launcher icon and the
home-screen widget each time.

### APK builds

`.github/workflows/android-debug-apk.yml` builds a debug APK on every push to `main` and publishes it to a rolling prerelease
tagged `android-debug-latest`, as:

- `nepsis-shield-beta.apk`, the file the app's Download button uses.
- `ortho-companion-latest-debug.apk`, the same file under its old name so old links keep working.
- `ortho-companion-debug-<run-number>.apk`, a copy for that run.

`.github/workflows/android-release.yml` ("Publish Android Release") is run by hand. It publishes a release numbered
by the run and keeps the newest signed APK at `android-release-latest`. It needs these secrets:

- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

Without them it publishes an unsigned APK. To set up signing:

1. Make a keystore once and keep it and its passwords safe. If it is lost, the app can never be updated under the
   same name.
   `keytool -genkeypair -v -keystore nepsis-release.keystore -alias nepsis -keyalg RSA -keysize 4096 -validity 10000`
2. Encode it: `base64 -w0 nepsis-release.keystore` (on macOS, `base64 -i nepsis-release.keystore`).
3. Add the four secrets under Settings > Secrets and variables > Actions.
4. Run "Publish Android Release".
5. Set `VITE_APK_CHANNEL=release` on Vercel and redeploy.

## Icons

The mark is a round shield with a three-bar, eight-pointed cross and IC XC NI KA. The sources are `public/brand-mark.svg`,
`public/app-icon.svg` and `public/favicon.svg`; `node scripts/generate-web-icons.mjs` renders the PNG icons,
`favicon.ico` and `og-image.png` from them. The Android adaptive icon sources are in `resources/android/`.

Store screenshots and the listing text are in `marketing/`.
