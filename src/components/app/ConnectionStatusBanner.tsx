import { useEffect, useRef, useState } from "react";
import css from "./ConnectionStatusBanner.module.css";

type ConnectionState = "online" | "offline" | "reconnected";

function getInitialConnectionState(): ConnectionState {
  if (typeof navigator === "undefined") return "online";
  return navigator.onLine ? "online" : "offline";
}

export function ConnectionStatusBanner() {
  const [status, setStatus] = useState<ConnectionState>(getInitialConnectionState);
  const hasMounted = useRef(false);

  useEffect(() => {
    hasMounted.current = true;
    let hideTimer: number | undefined;
    // Said once, then out of the way: the app keeps working offline, so the notice need not stay.
    const OFFLINE_NOTICE_MS = 5000;
    if (!navigator.onLine) hideTimer = window.setTimeout(() => setStatus("online"), OFFLINE_NOTICE_MS);

    function handleOffline() {
      if (hideTimer) window.clearTimeout(hideTimer);
      setStatus("offline");
      hideTimer = window.setTimeout(() => setStatus("online"), OFFLINE_NOTICE_MS);
    }

    function handleOnline() {
      if (!hasMounted.current) return;
      if (hideTimer) window.clearTimeout(hideTimer);
      setStatus("reconnected");
      hideTimer = window.setTimeout(() => setStatus("online"), 3200);
    }

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    return () => {
      if (hideTimer) window.clearTimeout(hideTimer);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  if (status === "online") return null;

  const isOffline = status === "offline";

  return (
    <div className={css.dock}>
      <div
        role="status"
        aria-live="polite"
        className={`${css.banner} ${isOffline ? css.offline : css.reconnected}`}
      >
        <span>{isOffline ? "Offline. Everything saved on this device still works." : "Back online."}</span>
      </div>
    </div>
  );
}
