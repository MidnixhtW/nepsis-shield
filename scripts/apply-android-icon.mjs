import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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

// The Nepsis Shield mark, the same traced path as public/app-icon.svg: the brass shield, three-bar cross and
// IC XC NI KA on flat olive. The path is on a 1024 grid; strokeWidth thickens its lines as on the web icon.
const drawings = readFileSync(join(process.cwd(), "src", "components", "app", "drawings.ts"), "utf8");
const markPath = drawings.match(/"full": "([^"]+)"/)[1];
const mark = (translate, scale) => `
    <group android:translateX="${translate}" android:translateY="${translate}" android:scaleX="${scale}" android:scaleY="${scale}">
        <path android:fillColor="#C7A560" android:fillType="evenOdd" android:strokeColor="#C7A560" android:strokeWidth="10" android:strokeLineJoin="round" android:pathData="${markPath}" />
    </group>`;

const background = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path android:fillColor="#262A1D" android:pathData="M0,0h108v108h-108z" />
</vector>`;

// The mark at 64dp, inside the 66dp safe circle of the 108dp adaptive canvas. Also used as the themed (monochrome)
// icon, which the launcher recolours.
const foreground = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">${mark(22, 0.0625)}
</vector>`;

// Launchers before Android 8 have no adaptive icons and show the whole square: the olive square with the mark at
// about 77% of it, as on the web icon.
const legacyIcon = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path android:fillColor="#262A1D" android:pathData="M0,0h108v108h-108z" />${mark(10.8, 0.084375)}
</vector>`;

const adaptiveIcon = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
    <monochrome android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>`;

// The Capacitor template ships its own foreground (the Android robot) in drawable-v24, which overrides drawable/ on
// every device that has adaptive icons, and PNG foregrounds in each mipmap folder. Remove them so only the mark is left.
removeAndroidResource("drawable-v24/ic_launcher_foreground.xml");
for (const density of ["mipmap-mdpi", "mipmap-hdpi", "mipmap-xhdpi", "mipmap-xxhdpi", "mipmap-xxxhdpi"]) {
  for (const extension of ["png", "webp"]) removeAndroidResource(`${density}/ic_launcher_foreground.${extension}`);
}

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
