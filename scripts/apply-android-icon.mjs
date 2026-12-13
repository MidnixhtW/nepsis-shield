import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const resDir = join(process.cwd(), "android", "app", "src", "main", "res");

function writeAndroidResource(relativePath, content) {
  const destination = join(resDir, relativePath);
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, content.trimStart(), "utf8");
}

function removeAndroidResource(relativePath) {
  const destination = join(resDir, relativePath);
  if (existsSync(destination)) {
    rmSync(destination, { force: true });
  }
}

function removeLauncherIconSet(directory) {
  for (const name of ["ic_launcher", "ic_launcher_round"]) {
    for (const extension of ["xml", "png", "webp"]) {
      removeAndroidResource(`${directory}/${name}.${extension}`);
    }
  }
}

// The Nepsis Shield mark (public/app-icon.svg): the brass shield, three-bar Byzantine cross and IC XC NI KA on flat olive.
const background = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path android:fillColor="#262A1D" android:pathData="M0,0h108v108h-108z" />
</vector>`;

// The mark scaled into the 66dp safe zone of the 108dp adaptive canvas. Also used as the themed (monochrome) icon.
const foreground = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <group android:translateX="22.8" android:translateY="22.8" android:scaleX="1.3" android:scaleY="1.3">
        <path android:strokeColor="#C7A560" android:strokeWidth="2" android:pathData="M24,1.6 a22.4,22.4 0 1,1 0,44.8 a22.4,22.4 0 1,1 0,-44.8" />
        <path android:strokeColor="#C7A560" android:strokeWidth="0.8" android:pathData="M24,3.7 a20.3,20.3 0 1,1 0,40.6 a20.3,20.3 0 1,1 0,-40.6" />
        <path android:fillColor="#C7A560" android:pathData="M21.6,7.5h4.8v14.1h14.1v4.8H26.4v14.1h-4.8V26.4H7.5v-4.8h14.1z" />
        <path android:strokeColor="#C7A560" android:strokeWidth="1.4" android:strokeMiterLimit="2" android:pathData="M10.4,12.5v6M17.1,13.2a2.4,3 0 1,0 0,4.6M29.3,12.5l3.8,6M33.1,12.5l-3.8,6M39.6,13.2a2.4,3 0 1,0 0,4.6M10,35.5v-6l4,6v-6M16.6,29.5v6M29.3,29.5v6M33.1,29.5l-3.8,3.7M30.6,31.9l2.4,3.6M35.4,35.5l1.8,-6 1.8,6M36,33.5h2.4" />
        <path android:strokeColor="#C7A560" android:strokeWidth="1" android:pathData="M10.4,10.7h6.7M30,10.7h8" />
    </group>
</vector>`;

// Launchers before Android 8 have no adaptive icons: the olive square with the mark on it.
const legacyIcon = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path android:fillColor="#262A1D" android:pathData="M0,0h108v108h-108z" />
    <group android:translateX="22.8" android:translateY="22.8" android:scaleX="1.3" android:scaleY="1.3">
        <path android:strokeColor="#C7A560" android:strokeWidth="2" android:pathData="M24,1.6 a22.4,22.4 0 1,1 0,44.8 a22.4,22.4 0 1,1 0,-44.8" />
        <path android:strokeColor="#C7A560" android:strokeWidth="0.8" android:pathData="M24,3.7 a20.3,20.3 0 1,1 0,40.6 a20.3,20.3 0 1,1 0,-40.6" />
        <path android:fillColor="#C7A560" android:pathData="M21.6,7.5h4.8v14.1h14.1v4.8H26.4v14.1h-4.8V26.4H7.5v-4.8h14.1z" />
        <path android:strokeColor="#C7A560" android:strokeWidth="1.4" android:strokeMiterLimit="2" android:pathData="M10.4,12.5v6M17.1,13.2a2.4,3 0 1,0 0,4.6M29.3,12.5l3.8,6M33.1,12.5l-3.8,6M39.6,13.2a2.4,3 0 1,0 0,4.6M10,35.5v-6l4,6v-6M16.6,29.5v6M29.3,29.5v6M33.1,29.5l-3.8,3.7M30.6,31.9l2.4,3.6M35.4,35.5l1.8,-6 1.8,6M36,33.5h2.4" />
        <path android:strokeColor="#C7A560" android:strokeWidth="1" android:pathData="M10.4,10.7h6.7M30,10.7h8" />
    </group>
</vector>`;

const adaptiveIcon = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
    <monochrome android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>`;

removeLauncherIconSet("mipmap-anydpi-v26");
for (const density of ["mipmap-mdpi", "mipmap-hdpi", "mipmap-xhdpi", "mipmap-xxhdpi", "mipmap-xxxhdpi"]) {
  removeLauncherIconSet(density);
}

writeAndroidResource("drawable/ic_launcher_background.xml", background);
writeAndroidResource("drawable/ic_launcher_foreground.xml", foreground);
writeAndroidResource("mipmap-anydpi-v26/ic_launcher.xml", adaptiveIcon);
writeAndroidResource("mipmap-anydpi-v26/ic_launcher_round.xml", adaptiveIcon);

for (const density of ["mipmap-mdpi", "mipmap-hdpi", "mipmap-xhdpi", "mipmap-xxhdpi", "mipmap-xxxhdpi"]) {
  writeAndroidResource(`${density}/ic_launcher.xml`, legacyIcon);
  writeAndroidResource(`${density}/ic_launcher_round.xml`, legacyIcon);
}

console.log("Applied the Nepsis Shield launcher icon (adaptive, themed and legacy) after removing the generated default icons.");
