import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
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
      toast.success("Nepsis Shield is installed.");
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

  async function install() {
    if (!installEvent) {
      toast.success(browserHint);
      return;
    }

    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    clearInstallPrompt();

    if (choice.outcome === "accepted") {
      toast.success("Installing Nepsis Shield.");
    } else {
      toast.success(browserHint);
    }
  }

  async function refreshOfflineCache() {
    if (!("serviceWorker" in navigator)) {
      toast.error("Offline support is not available in this browser.");
      return;
    }

    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration) {
      toast.error("Offline support is enabled after the published app is opened once while online.");
      return;
    }

    await registration.update();
    setSwReady(true);
    toast.success("Offline-ready pages checked.");
  }

  return (
    <Card className={css.card}>
      <div className={css.head}>
        <div className={css.headText}>
          <h2 className={css.title}>
            Install the app
          </h2>
          {/* Status is data, so it sits under the heading. */}
          <div className={css.badges}>
            <Badge variant="secondary">{installStatus}</Badge>
            <Badge variant="secondary">{swReady ? "Works offline" : "Saving for offline…"}</Badge>
          </div>
          <p className={css.intro}>
            Add Nepsis Shield to your home screen from the browser. If the install prompt is not available on this device, use the manual steps below.
          </p>
        </div>
        <div className={css.actions}>
          {installed ? (
            <div className={css.installed}>
              Installed
            </div>
          ) : (
            <Button type="button" onClick={install}>
              {installEvent ? "Install web app" : "Show install steps"}
            </Button>
          )}
          <Button type="button" variant="outline" className={css.outlined} onClick={refreshOfflineCache}>
            Check offline
          </Button>
        </div>
      </div>

      <Separator className={css.separator} />

      <div className={css.notes}>
        <div className={css.note}>
          <p className={css.noteTitle}>Manual web install</p>
          <p className={css.noteText}>{browserHint}</p>
        </div>
        <div className={css.note}>
          <p className={css.noteTitle}>Works offline</p>
          <p className={css.noteText}>
            Install once with signal. After that, prayers and the next two weeks of readings open with no signal at all.
          </p>
        </div>
      </div>
    </Card>
  );
}
