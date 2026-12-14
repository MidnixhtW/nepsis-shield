# App icon source assets

These SVG files are the sources for the Android launcher icon:

- `android/icon-background.svg`: flat olive (#262A1D).
- `android/icon-foreground.svg`: the Nepsis Shield mark in brass (#C7A560), the same traced path as
  `public/app-icon.svg`, scaled into the 66dp safe zone of the 108dp adaptive canvas.

The mark is the round shield of the soldier-saints with a three-bar cross and IC XC NI KA. Its sources for the web are
`public/brand-mark.svg` (the mark in ink), `public/app-icon.svg` (brass on olive, for the PWA and store icons) and
`public/favicon.svg` (the solid seal, for 16 to 23 px). Never render the cross red on a light ground: that is the
protected Red Cross emblem.

`node scripts/generate-web-icons.mjs` renders the PNG icons in `public/icons/`, `public/favicon.ico` and
`public/og-image.png` from those SVGs.

The APK workflows run `npm run android:apply-icon` (`scripts/apply-android-icon.mjs`), which writes the matching
adaptive, themed (monochrome) and legacy icon XML into the generated Android project before Gradle builds the APK.
