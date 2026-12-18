import { useEffect, useState } from "react";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";

// "Keep a media fast": a switch on each fast's page. While it is on the app goes quieter: Today leaves out its
// optional invitations, and the only reminders that come are the ones for the person's rule of prayer. Off by default,
// kept on this device, and turned off again by the same switch.
export const MEDIA_FAST_KEY = "media-fast:v1";
const CHANGE_EVENT = "nepsis:media-fast-change";

export function isMediaFastOn() {
  return getStoredItem<boolean>(MEDIA_FAST_KEY) === true;
}

// The one-off reminders the person turned on elsewhere (each fast, memorial days, the name day), by their group in
// systemPrayerReminders and the key that says they are on.
const ONE_OFF_GROUPS = [
  { group: "fasts", key: "fasting-journeys:native-reminders" },
  { group: "memorials", key: "memorials:native-reminders" },
  { group: "nameday", key: "nameday:native-reminders" },
] as const;

export function setMediaFast(on: boolean) {
  setStoredItem(MEDIA_FAST_KEY, on);
  window.dispatchEvent(new Event(CHANGE_EVENT));
  void quietReminders(on);
}

// Android app only. Turning the fast on takes away every reminder but the rule's; turning it off plans the Church-day
// reminders again, and the fast, memorial and name-day reminders come back the next time Today opens.
async function quietReminders(on: boolean) {
  try {
    const { Capacitor } = await import("@capacitor/core");
    if (!Capacitor.isNativePlatform()) return;
    const [{ refreshAppReminders }, { scheduleSeasonReminders }] = await Promise.all([
      import("@/lib/appReminders"),
      import("@/lib/systemPrayerReminders"),
    ]);
    await refreshAppReminders();
    if (!on) return;
    for (const { group, key } of ONE_OFF_GROUPS) {
      if (getStoredItem<boolean>(key) === true) await scheduleSeasonReminders([], group);
    }
  } catch {
    // The reminders stay as they were.
  }
}

export function useMediaFast() {
  const [on, setOn] = useState(isMediaFastOn);
  useEffect(() => {
    const refresh = () => setOn(isMediaFastOn());
    window.addEventListener(CHANGE_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(CHANGE_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  return on;
}
