import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { silentOn } from "@/lib/silent";

// A soft wooden click for each knot, for phones that cannot vibrate from a web page (iPhone). Made on the phone with
// the Web Audio API, so there is no sound file to download. Off unless chosen on the Jesus Prayer page, or in the dark on a phone that cannot vibrate.
export const ROPE_CLICK_KEY = "jesus_prayer_click";

export function ropeClickOn() {
  return getStoredItem<boolean>(ROPE_CLICK_KEY) === true;
}

export function setRopeClick(on: boolean) {
  setStoredItem(ROPE_CLICK_KEY, on);
}

// Praying in the dark has its own sound switch. A phone that cannot vibrate from a web page (iPhone) would otherwise
// give no sign at all at the end of a decade, so there the taps are on unless the person turns them off.
export const DARK_CLICK_KEY = "dark_prayer_click";

/** `vibrates` comes from haptics' canVibrate(). */
export function darkClickOn(vibrates: boolean) {
  const saved = getStoredItem<boolean>(DARK_CLICK_KEY);
  if (typeof saved === "boolean") return saved;
  return !vibrates;
}

export function setDarkClick(on: boolean) {
  setStoredItem(DARK_CLICK_KEY, on);
}

// Set while a dark prayer screen is open, so its taps follow the dark switch rather than the knot click switch.
let inTheDark = false;
let darkSound = false;

export function enterDarkSound(on: boolean) {
  inTheDark = true;
  darkSound = on;
}

export function leaveDarkSound() {
  inTheDark = false;
}

function clicking() {
  return inTheDark ? darkSound || ropeClickOn() : ropeClickOn();
}

let ctx: AudioContext | null = null;

function audio() {
  if (silentOn()) return null;
  if (typeof window === "undefined" || !("AudioContext" in window)) return null;
  ctx ??= new window.AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

// One short tap of wood: a burst of noise through a narrow band, gone in a few hundredths of a second.
function tick(at: number, frequency: number, level: number) {
  const ac = audio();
  if (!ac) return;
  const length = Math.floor(ac.sampleRate * 0.04);
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3);
  const source = ac.createBufferSource();
  source.buffer = buffer;
  const band = ac.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = frequency;
  band.Q.value = 6;
  const gain = ac.createGain();
  gain.gain.value = level;
  source.connect(band).connect(gain).connect(ac.destination);
  source.start(ac.currentTime + at);
}

export function knotClick() {
  if (clicking()) tick(0, 2200, 0.9);
}

export function markerClick() {
  if (!clicking()) return;
  tick(0, 900, 1.1);
  tick(0.12, 900, 1.1);
}

export function ruleDoneClick() {
  if (!ropeClickOn()) return;
  [0, 0.14, 0.28].forEach((at) => tick(at, 700, 1.1));
}

// The end of a timed silence. iPhone Safari cannot vibrate, so this sounds even when knot clicks are off: two low taps,
// then a third a little later. The Silent switch in Settings turns it off with everything else.
export function timerDoneSound() {
  [0, 0.22, 0.7].forEach((at) => tick(at, 640, 1.2));
}

// iPhone only lets a page make sound after a tap has woken the audio. Call this from the tap that starts a timer, so
// the chime can play when the time is up.
export function primeSound() {
  audio();
}
