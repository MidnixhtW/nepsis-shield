import { useEffect } from "react";
import { useNavigate } from "react-router";
import { Capacitor } from "@capacitor/core";
import { COMMEMORATIONS_CHANGED_EVENT } from "@/lib/commemorations";

// In the Android app, tapping a prayer reminder opens that prayer instead of just the app, and opening the app keeps
// the reminders naming their days. The reminder code loads only there, so the website's first download stays small.
export function ReminderTapRouter() {
  const navigate = useNavigate();
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let stopped = false;
    let stopTaps = () => {};
    let replan = () => {};
    void Promise.all([import("@/lib/systemPrayerReminders"), import("@/lib/appReminders")])
      .then(([prayer, app]) => {
        if (stopped) return;
        stopTaps = prayer.onReminderTap((to) => navigate(to));
        // Each open rolls the next two weeks of reminders forward, so they keep naming their days.
        void prayer.refreshPrayerReminders().catch(() => {});
        void app.refreshAppReminders();
        // The lamps reminder names how many names are on the prayer list, so re-plan when the list changes.
        replan = () => void app.refreshAppReminders();
        window.addEventListener(COMMEMORATIONS_CHANGED_EVENT, replan);
      })
      .catch(() => {});
    return () => {
      stopped = true;
      stopTaps();
      window.removeEventListener(COMMEMORATIONS_CHANGED_EVENT, replan);
    };
  }, [navigate]);
  return null;
}
