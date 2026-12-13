import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";

// One switch for a quiet phone: in church, on a stakeout, beside someone asleep. When it is on, the app makes no
// vibration and none of its own clicks or chimes. Read-aloud and the ison still play when started by hand.
export const SILENT_KEY = "nepsis:silent";

export function silentOn() {
  return getStoredItem<boolean>(SILENT_KEY) === true;
}

export function setSilent(on: boolean) {
  setStoredItem(SILENT_KEY, on);
}
