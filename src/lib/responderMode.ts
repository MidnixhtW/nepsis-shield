import { useEffect, useState } from "react";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";

export type ResponderMode = "civilian" | "military" | "law" | "fire" | "ems" | "dispatch" | "custody" | "chaplain";

export const DEFAULT_RESPONDER_MODE: ResponderMode = "civilian";
export const RESPONDER_MODE_STORAGE_KEY = "nepsis:responder-mode";
export const RESPONDER_MODE_CHANGED_EVENT = "nepsis:responder-mode-changed";

// Everyday life comes first: the app is for everyone, with added support for those who serve.
export const responderModeOrder: ResponderMode[] = ["civilian", "military", "law", "fire", "ems", "dispatch", "custody", "chaplain"];

export const responderModeLabels: Record<ResponderMode, string> = {
  military: "Military",
  law: "Law enforcement",
  fire: "Fire & rescue",

  ems: "EMS / medical",
  dispatch: "Dispatch / comms",
  custody: "Corrections / custody",
  chaplain: "Chaplain / peer support",
  civilian: "Everyday life",
};

export function isResponderMode(value: unknown): value is ResponderMode {
  return typeof value === "string" && responderModeOrder.includes(value as ResponderMode);
}

export function getStoredResponderMode(): ResponderMode {
  const stored = getStoredItem<ResponderMode>(RESPONDER_MODE_STORAGE_KEY);
  return isResponderMode(stored) ? stored : DEFAULT_RESPONDER_MODE;
}

export function setStoredResponderMode(mode: ResponderMode) {
  setStoredItem(RESPONDER_MODE_STORAGE_KEY, mode);
  window.dispatchEvent(new CustomEvent(RESPONDER_MODE_CHANGED_EVENT, { detail: mode }));
}

export function useResponderMode() {
  const [mode, setModeState] = useState<ResponderMode>(() => getStoredResponderMode());

  useEffect(() => {
    function sync(event: Event) {
      const next = event instanceof CustomEvent && isResponderMode(event.detail)
        ? event.detail
        : getStoredResponderMode();
      setModeState(next);
    }

    window.addEventListener(RESPONDER_MODE_CHANGED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(RESPONDER_MODE_CHANGED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function setMode(next: ResponderMode) {
    setStoredResponderMode(next);
    setModeState(next);
  }

  return [mode, setMode] as const;
}
