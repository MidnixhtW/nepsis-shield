// Builds the Nepsis watch faces into installable, signed APKs in wearos/dist/.
// Usage (from wearos/):  node build.mjs [st-michael|orthodox-digital ...]   (no names = all faces)
//
// Needs: Node 22+, a JDK (java), and the Android SDK build-tools + a platform (android-33 or newer).
// The SDK is found from ANDROID_HOME / ANDROID_SDK_ROOT, else the usual per-user install location.
//
// Signing, in order of preference:
//   WEAR_KEYSTORE_BASE64 (CI secret) or WEAR_KEYSTORE (path), with WEAR_KEYSTORE_PASSWORD,
//   WEAR_KEY_ALIAS and WEAR_KEY_PASSWORD;
//   otherwise a local development key at wearos/.keys/dev.keystore (made on first use, never committed).
// Version: WEAR_VERSION_CODE (an integer, default 1).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, copyFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir, tmpdir } from 'node:os';

const ROOT = dirname(fileURLToPath(import.meta.url));
const FACES = {
  'st-michael': 'nepsis-st-michael.apk',
  'orthodox-digital': 'nepsis-orthodox-digital.apk',
  'michael-traditions': 'nepsis-michael-ages.apk',
};
const exe = (name) => (process.platform === 'win32' ? `${name}.exe` : name);
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { stdio: 'inherit', ...opts });

// ---- Find the Android SDK, build-tools and a platform ----
function findSdk() {
  const candidates = [process.env.ANDROID_HOME, process.env.ANDROID_SDK_ROOT];
  if (process.platform === 'win32' && process.env.LOCALAPPDATA) {
    candidates.push(join(process.env.LOCALAPPDATA, 'Android', 'Sdk'));
    // An SDK installed by a packaged (MSIX) app can land in that app's private copy of AppData.
    const packages = join(process.env.LOCALAPPDATA, 'Packages');
    if (existsSync(packages)) for (const p of readdirSync(packages)) candidates.push(join(packages, p, 'LocalCache', 'Local', 'Android', 'Sdk'));
  } else {
    candidates.push(join(homedir(), 'Android', 'Sdk'), join(homedir(), 'Library', 'Android', 'sdk'));
  }
  const sdk = candidates.find((c) => c && existsSync(join(c, 'build-tools')));
  if (!sdk) throw new Error('Android SDK not found. Set ANDROID_HOME to an SDK with build-tools and a platform (android-33+).');
  return sdk;
}
const newest = (dirs) => dirs.sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))[0];
const SDK = findSdk();
const BT = join(SDK, 'build-tools', newest(readdirSync(join(SDK, 'build-tools')).filter((v) => existsSync(join(SDK, 'build-tools', v, exe('aapt2'))))));
const PLATFORM = newest(readdirSync(join(SDK, 'platforms')).filter((p) => Number(p.replace('android-', '')) >= 33));
if (!PLATFORM) throw new Error('No Android platform 33 or newer in the SDK (install "platforms;android-34").');
const ANDROID_JAR = join(SDK, 'platforms', PLATFORM, 'android.jar');

// ---- Find Java (for keytool and apksigner) ----
function findJavaBin() {
  if (process.env.JAVA_HOME && existsSync(join(process.env.JAVA_HOME, 'bin', exe('java')))) return join(process.env.JAVA_HOME, 'bin');
  if (process.platform === 'win32') {
    for (const base of ['C:\\Program Files\\Microsoft', 'C:\\Program Files\\Eclipse Adoptium', 'C:\\Program Files\\Java']) {
      if (!existsSync(base)) continue;
      const jdk = newest(readdirSync(base).filter((d) => /^(jdk|temurin)/i.test(d)));
      if (jdk && existsSync(join(base, jdk, 'bin', 'java.exe'))) return join(base, jdk, 'bin');
    }
  }
  return ''; // rely on PATH
}
const JAVA_BIN = findJavaBin();
const java = JAVA_BIN ? join(JAVA_BIN, exe('java')) : 'java';
const keytool = JAVA_BIN ? join(JAVA_BIN, exe('keytool')) : 'keytool';

// ---- Signing key ----
function signingArgs() {
  if (process.env.WEAR_KEYSTORE_BASE64 || process.env.WEAR_KEYSTORE) {
    let ks = process.env.WEAR_KEYSTORE;
    if (process.env.WEAR_KEYSTORE_BASE64) {
      ks = join(tmpdir(), 'nepsis-wear.keystore');
      writeFileSync(ks, Buffer.from(process.env.WEAR_KEYSTORE_BASE64, 'base64'));
    }
    for (const v of ['WEAR_KEYSTORE_PASSWORD', 'WEAR_KEY_ALIAS', 'WEAR_KEY_PASSWORD']) if (!process.env[v]) throw new Error(`${v} is required with a release keystore.`);
    console.log('Signing with the release key.');
    return ['--ks', ks, '--ks-key-alias', process.env.WEAR_KEY_ALIAS, '--ks-pass', 'env:WEAR_KEYSTORE_PASSWORD', '--key-pass', 'env:WEAR_KEY_PASSWORD'];
  }
  const ks = join(ROOT, '.keys', 'dev.keystore');
  if (!existsSync(ks)) {
    mkdirSync(dirname(ks), { recursive: true });
    run(keytool, ['-genkeypair', '-keystore', ks, '-storepass', 'android', '-keypass', 'android', '-alias', 'watchface',
      '-keyalg', 'RSA', '-keysize', '2048', '-validity', '10000', '-dname', 'CN=Nepsis Watch Face (development)'], { stdio: 'ignore' });
  }
  console.log('Signing with the local development key (fine for your own watch; use a release key to publish).');
  return ['--ks', ks, '--ks-key-alias', 'watchface', '--ks-pass', 'pass:android', '--key-pass', 'pass:android'];
}

// ---- Build one face ----
const VERSION_CODE = String(parseInt(process.env.WEAR_VERSION_CODE || '1', 10));
const DIST = join(ROOT, 'dist');
mkdirSync(DIST, { recursive: true });
const SIGN = signingArgs();

function build(face) {
  const dir = join(ROOT, 'faces', face), out = join(dir, 'build');
  console.log(`\n=== ${face} ===`);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  mkdirSync(join(dir, 'res', 'font'), { recursive: true });
  mkdirSync(join(dir, 'res', 'raw'), { recursive: true });
  copyFileSync(join(ROOT, 'shared', 'fonts', 'gfs_didot.ttf'), join(dir, 'res', 'font', 'gfs_didot.ttf'));
  run(process.execPath, ['art/render.mjs'], { cwd: dir, stdio: ['ignore', 'ignore', 'inherit'] });
  run(process.execPath, ['art/build-xml.mjs'], { cwd: dir });
  run(join(BT, exe('aapt2')), ['compile', '--dir', 'res', '-o', join(out, 'res.zip')], { cwd: dir });
  run(join(BT, exe('aapt2')), ['link', '-o', join(out, 'unsigned.apk'), '-I', ANDROID_JAR, '--manifest', 'AndroidManifest.xml',
    '--version-code', VERSION_CODE, '--version-name', `1.${VERSION_CODE}`, join(out, 'res.zip')], { cwd: dir });
  run(join(BT, exe('zipalign')), ['-f', '4', join(out, 'unsigned.apk'), join(out, 'aligned.apk')]);
  const apk = join(DIST, FACES[face]);
  run(java, ['-jar', join(BT, 'lib', 'apksigner.jar'), 'sign', ...SIGN, '--out', apk, join(out, 'aligned.apk')]);
  run(java, ['-jar', join(BT, 'lib', 'apksigner.jar'), 'verify', apk]);
  console.log(`Built ${apk}`);
}

const wanted = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(FACES);
for (const face of wanted) {
  if (!FACES[face]) throw new Error(`Unknown face "${face}". Choose from: ${Object.keys(FACES).join(', ')}`);
  build(face);
}
console.log(`\nSDK ${SDK}\nbuild-tools ${BT}\nplatform ${PLATFORM}\nversion code ${VERSION_CODE}`);
