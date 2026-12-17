import { useEffect } from "react";

type WakeLockSentinelLike = { release: () => Promise<void> };
type WakeLockNavigator = Navigator & { wakeLock?: { request: (type: "screen") => Promise<WakeLockSentinelLike> } };

/**
 * Keeps the screen awake while `active` is true. The browser drops the lock when the page is hidden, so it is asked for
 * again when the page shows. Released when `active` turns false or the component leaves.
 */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || typeof navigator === "undefined") return;
    const nav = navigator as WakeLockNavigator;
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
  }, [active]);
}
