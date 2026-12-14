// The Philokalia guide used to be hidden behind a gesture in the header. It now shows for everyone, so the guide is
// always "unlocked". The functions stay so older callers and the stored key keep working; they no longer hide anything.
export const PHILOKALIA_UNLOCK_KEY = "nepsis-shield:philokalia-guide-unlocked";

export function isPhilokaliaUnlocked() {
  return true;
}

export function unlockPhilokaliaGuide() {
  try {
    window.localStorage.setItem(PHILOKALIA_UNLOCK_KEY, "true");
  } catch {
    // Storage may be off; the guide shows anyway.
  }
}

export function lockPhilokaliaGuide() {
  try {
    window.localStorage.removeItem(PHILOKALIA_UNLOCK_KEY);
  } catch {
    // Nothing to clear.
  }
}
