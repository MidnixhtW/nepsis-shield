import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import css from "./PwaInstallCard.module.css";

export type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

type InstallPromptListener = (event: BeforeInstallPromptEvent | null) => void;

let deferredInstallEvent: BeforeInstallPromptEvent | null = null;
const installPromptListeners = new Set<InstallPromptListener>();

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event: Event) => {
    event.preventDefault();
    deferredInstallEvent = event as BeforeInstallPromptEvent;
    installPromptListeners.forEach((listener) => listener(deferredInstallEvent));
  });
}

export function subscribeToInstallPrompt(listener: InstallPromptListener) {
  installPromptListeners.add(listener);
  listener(deferredInstallEvent);
  return () => installPromptListeners.delete(listener);
}

export function clearInstallPrompt() {
  deferredInstallEvent = null;
  installPromptListeners.forEach((listener) => listener(null));
}

export function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in window.navigator && Boolean((window.navigator as { standalone?: boolean }).standalone));
}

export function PwaInstallCard() {
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(deferredInstallEvent);
  const [installed, setInstalled] = useState(false);
  const [swReady, setSwReady] = useState(false);

  useEffect(() => {
    setInstalled(isStandalone());

    const unsubscribe = subscribeToInstallPrompt(setInstallEvent);

    const onInstalled = () => {
      setInstalled(true);
      clearInstallPrompt();
    };

    window.addEventListener("appinstalled", onInstalled);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistration().then((registration) => {
        if (registration) setSwReady(true);
        else navigator.serviceWorker.ready.then(() => setSwReady(true)).catch(() => setSwReady(false));
      }).catch(() => setSwReady(false));
    }

    return () => {
      unsubscribe();
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const browserHint = useMemo(() => {
    const ua = typeof navigator === "undefined" ? "" : navigator.userAgent.toLowerCase();
    if (ua.includes("iphone") || ua.includes("ipad")) return "On iPhone/iPad: tap Share, then Add to Home Screen.";
    if (ua.includes("android")) return "On Android: tap Install if it appears, or open the browser menu and choose Add to Home screen.";
    return "On desktop: use this button when available, or click the install icon in the address bar.";
  }, []);

  const installStatus = installed
    ? "Installed"
    : installEvent
      ? "Install ready"
      : "Manual install";

  // The status line shows the result, and the install steps stay on screen if the prompt is dismissed.
  async function install() {
    if (!installEvent) return;
    await installEvent.prompt();
    await installEvent.userChoice;
    clearInstallPrompt();
  }

  async function refreshOfflineCache() {
    if (!("serviceWorker" in navigator)) {
      toast.error("Offline support is not available in this browser.");
      return;
    }

    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration) {
      toast.error("Open the app once with a signal, and it works offline after that.");
      return;
    }

    await registration.update();
    setSwReady(true);
  }

  return (
    <Card className={css.card}>
      <div className={css.head}>
        <div className={css.headText}>
          <h2 className={css.title}>
            Install Nepsis Shield
          </h2>
          {/* Status is data, so it sits under the heading. */}
          <p className={css.status}>
            {installStatus}. {swReady ? "Works offline." : "Saving for offline…"}
          </p>
          <p className={css.intro}>
            Add Nepsis Shield to the home screen. No prompt? Use the steps below.
          </p>
        </div>
        <div className={css.actions}>
          {installed ? (
            <div className={css.installed}>
              Installed
            </div>
          ) : installEvent ? (
            <Button type="button" onClick={install}>
              Install
            </Button>
          ) : null}
          <Button type="button" variant="outline" className={css.outlined} onClick={refreshOfflineCache}>
            Check offline status
          </Button>
        </div>
      </div>

      <Separator className={css.separator} />

      <div className={css.notes}>
        <div className={css.note}>
          <p className={css.noteTitle}>Install steps</p>
          <p className={css.noteText}>{browserHint}</p>
        </div>
        <div className={css.note}>
          <p className={css.noteTitle}>Works offline</p>
          <p className={css.noteText}>
            Install once with a signal. After that, prayers and the next two weeks of readings open with no signal at all.
          </p>
        </div>
      </div>
    </Card>
  );
}
