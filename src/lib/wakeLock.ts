import { useEffect } from "react";
import { Capacitor } from "@capacitor/core";

type WakeLockSentinelLike = { release: () => Promise<void> };
type WakeLockNavigator = Navigator & { wakeLock?: { request: (type: "screen") => Promise<WakeLockSentinelLike> } };

/**
 * Keeps the screen awake while `active` is true. Released when `active` turns false or the component leaves.
 *
 * In the Android app the WebView has no Screen Wake Lock, so the native KeepAwake plugin sets the window's keep screen
 * on flag instead. The flag only applies while the app is in front, so it needs no renewal. On the web the browser drops
 * the lock when the page is hidden, so it is asked for again when the page shows.
 */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || typeof navigator === "undefined") return;
    if (Capacitor.isNativePlatform()) return keepAwakeNative();
    return keepAwakeWeb(navigator as WakeLockNavigator);
  }, [active]);
}

function keepAwakeNative() {
  let stopped = false;
  const plugin = import("@capacitor-community/keep-awake").then(({ KeepAwake }) => KeepAwake);
  plugin
    .then((keepAwake) => (stopped ? undefined : keepAwake.keepAwake()))
    .catch(() => {});
  return () => {
    stopped = true;
    plugin.then((keepAwake) => keepAwake.allowSleep()).catch(() => {});
  };
}

function keepAwakeWeb(nav: WakeLockNavigator) {
  let lock: WakeLockSentinelLike | null = null;
  let stopped = false;

  const request = () => {
    nav.wakeLock
      ?.request("screen")
      .then((sentinel) => {
        if (stopped) sentinel.release().catch(() => {});
        else lock = sentinel;
      })
      .catch(() => {});
  };
  const onVisibility = () => {
    if (document.visibilityState === "visible") request();
  };

  request();
  document.addEventListener("visibilitychange", onVisibility);
  return () => {
    stopped = true;
    document.removeEventListener("visibilitychange", onVisibility);
    lock?.release().catch(() => {});
  };
}
