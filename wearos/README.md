# Nepsis Shield watch faces (Wear OS)

Two watch faces for Pixel Watch and other Wear OS 4+ watches, written in Google's Watch Face Format (no app code runs on the watch). They are offered on the app's Download page (`src/components/app/WearOsFacesCard.tsx`).

| Face | Package | APK |
|---|---|---|
| St Michael: painted icon, Greek prayer hours, lamp, feasts and fasts | `com.nepsisshield.wear.stmichael` | `nepsis-st-michael.apk` |
| Orthodox Digital: true-black digital, English, tap the cross for the Prayer to St Michael | `com.nepsisshield.wear.orthodoxdigital` | `nepsis-orthodox-digital.apk` |

## Layout

```
wearos/
  build.mjs            builds and signs every face into dist/
  DESIGN.md            the shared design system (tokens, components, motion, always-on rules)
  shared/
    tokens.json        colors, type, geometry, motion; read by every face
    calendar.mjs       Pascha, feasts (English and Greek), fast days, as watch face expressions
    fonts/             GFS Didot (SIL Open Font License, see OFL.txt)
  faces/<face>/
    AndroidManifest.xml, res/values, res/xml   hand-written
    art/render.mjs     draws every image layer at 480x480
    art/build-xml.mjs  writes res/raw/watchface.xml
    art/*.png          St Michael's painted sources (dawn, day, vespers, night, contest)
```

Generated files (`res/drawable-nodpi`, `res/raw`, `res/font`, `build/`, `dist/`) are not committed.

## Build

Needs Node 22+, a JDK, and the Android SDK with build-tools and `platforms;android-34`.

```
cd wearos
npm ci
node build.mjs                    # both faces
node build.mjs orthodox-digital   # one face
```

APKs land in `wearos/dist/`. The SDK is found from `ANDROID_HOME` (or the usual per-user location).

## Signing

- Locally, `build.mjs` signs with a development key in `wearos/.keys/dev.keystore`, made on first use and never committed. Keep it: an update must be signed with the same key as the copy already on the watch.
- In CI, `.github/workflows/wear-os-faces.yml` signs with `WEAR_KEYSTORE_*` secrets if set, otherwise the app's `ANDROID_KEYSTORE_*` release secrets, and publishes both APKs to the rolling `wear-faces-latest` release.

## Install on a watch

```
adb pair <ip>:<pairing port>
adb connect <ip>:<port>
adb install dist/nepsis-st-michael.apk
```

Then long-press the watch face to choose it. The Download page explains the watch-side steps (Developer options, Wireless debugging) for people using the app.

## Check on a watch

```
adb shell am broadcast -a com.google.android.wearable.app.DEBUG_SURFACE --es operation set-watchface --es watchFaceId com.nepsisshield.wear.orthodoxdigital
adb logcat -d | grep DWF
```

A runtime crash in the watch face renderer shows in `adb logcat -b crash`. One known trap: tap-paged images must be `SequenceImages` with at least two frames; a single still `AnimatedImage` makes the renderer divide by zero when tapped.
