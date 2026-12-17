import { useContext, useEffect, useState } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { InShell } from "@/components/app/PageContainer";
import { PageHead } from "@/components/app/PageHead";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { clearInstallPrompt, isStandalone, subscribeToInstallPrompt, type BeforeInstallPromptEvent } from "@/components/app/PwaInstallCard";
import { LOOK_AROUND_STATE, ONBOARDING_KEY } from "@/lib/appEvents";
import { APK_CHANNEL, APK_DOWNLOAD_IS_DIRECT, APK_DOWNLOAD_URL } from "@/lib/apkDownload";
import { getStoredItem } from "@/lib/deviceStorage";
import { BEEN_HERE_KEY } from "@/lib/recentPlaces";
import { INSTALL_PAGE_URL } from "@/lib/publicSite";
import { useCopied } from "@/hooks/useCopied";
import { toast } from "sonner";
import { classes } from "@/lib/classes";
import css from "./Download.module.css";

type Device = "iphone" | "android" | "desktop";

function detectDevice(): Device {
  const ua = typeof navigator === "undefined" ? "" : navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua) || (ua.includes("macintosh") && typeof document !== "undefined" && "ontouchend" in document)) return "iphone";
  if (ua.includes("android")) return "android";
  return "desktop";
}

// What to tap, in the browser's own words, when it cannot offer the install itself.
const STEPS: Record<Device, string[]> = {
  iphone: ["Tap the Share button at the bottom of Safari.", "Scroll down and tap Add to Home Screen.", "Tap Add. Nepsis Shield is now on your home screen."],
  android: ["Open the browser menu (the three dots at the top right).", "Tap Install app, or Add to Home screen.", "Tap Install. Nepsis Shield is now with your other apps."],
  desktop: ["Look for the install icon at the right of the address bar.", "Click it, then Install.", "To put it on your phone, open this page there, or scan the code below."],
};

// Installing, one way for each device: the browser's own install where it offers one, otherwise three short steps.
// The Android app file is a quiet link underneath, for those who want it.
export default function Download() {
  const [device, setDevice] = useState<Device>("desktop");
  const [installed, setInstalled] = useState(false);
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [stepsOpen, setStepsOpen] = useState(false);
  const [copied, markCopied] = useCopied();
  // The page draws its own main landmark (RouteShell is told so with pageHasMain); in the shell it skips the page frame.
  const inShell = useContext(InShell);
  // Someone arriving from a search or a shared link has no app to go back to and no Me page yet.
  const [newcomer] = useState(() => !getStoredItem<boolean>(ONBOARDING_KEY) && !getStoredItem<boolean>(BEEN_HERE_KEY));
  // The Android file and its note only matter where it can be installed.
  const offerApk = APK_DOWNLOAD_IS_DIRECT && device !== "iphone";

  useEffect(() => {
    setDevice(detectDevice());
    setInstalled(isStandalone());
    const unsubscribe = subscribeToInstallPrompt(setPrompt);
    const onInstalled = () => {
      setInstalled(true);
      clearInstallPrompt();
    };
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      unsubscribe();
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (!prompt) {
      setStepsOpen(true);
      return;
    }
    await prompt.prompt();
    const choice = await prompt.userChoice;
    clearInstallPrompt();
    if (choice.outcome === "accepted") toast.success("Installing Nepsis Shield.");
  }

  const actionLabel = prompt ? "Install Nepsis Shield" : device === "desktop" ? "Install on this computer" : "Add to Home Screen";

  async function share() {
    const data = { title: "Nepsis Shield", text: "Orthodox prayer for every day. It is free, needs no account and works with no signal.", url: INSTALL_PAGE_URL };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(INSTALL_PAGE_URL);
      markCopied();
    } catch {
      // Closing the share sheet is not an error.
    }
  }

  return (
    <div className={inShell ? undefined : css.page}>
      <main id="main-content" className={inShell ? css.body : css.main}>
        <section>
          <PageHead
            title={device === "desktop" ? "Keep Nepsis Shield on your phone or computer" : "Keep Nepsis Shield on your phone"}
            parent={newcomer ? undefined : { to: "/me", label: "Me" }}
            className={css.head}
          />
          <p className={css.lead}>
            It opens from your home screen like any app, and the prayers and the next two weeks of the calendar are there with no signal.
          </p>

          <div className={css.actions}>
            {installed ? (
              <>
                <Button asChild className={css.primary}>
                  <Link to="/today">Open today&rsquo;s prayers</Link>
                </Button>
                <p className={css.note}>It is already on this device.</p>
              </>
            ) : (
              <Button type="button" onClick={() => void install()} className={css.primary}>
                {actionLabel}
              </Button>
            )}
            {offerApk ? (
              <a href={APK_DOWNLOAD_URL} className={css.quietLink}>
                {APK_CHANNEL === "release"
                  ? "Or download the Android app"
                  : "Or download the Android test version (a later version may need a fresh install)"}
              </a>
            ) : null}
            {installed ? null : (
              <Button asChild variant="outline" size="sm">
                <Link to="/today" state={LOOK_AROUND_STATE}>{newcomer ? "Open the app" : "Back to app"}</Link>
              </Button>
            )}
          </div>
        </section>

        <section aria-labelledby="share-title" className={css.share}>
          <h2 id="share-title" className={css.shareTitle}>Give it to someone</h2>
          <p className={classes("scripture-text", css.shareText)}>
            Send the link, or let them scan the code from your screen. It opens this page on their phone.
          </p>
          <div className={css.shareBody}>
            <div className={css.shareActions}>
              <Button type="button" variant="outline" onClick={() => void share()} className={css.shareButton}>
                {copied ? "Copied" : "Share the link"}
              </Button>
              <a href="/install-qr.svg" download="nepsis-shield-install-qr.svg" className={css.quietLink}>
                Save the code to print
              </a>
            </div>
            <img src="/install-qr.svg" alt="QR code that opens the Nepsis Shield install page" className={css.qr} />
          </div>
        </section>

        {offerApk ? (
          <p className={css.apkNote}>
            The Android app comes straight from the project, outside the Play Store, so Android asks once to allow installs from your
            browser. You can turn that back off afterward.
          </p>
        ) : null}
      </main>

      <Dialog open={stepsOpen} onOpenChange={setStepsOpen}>
        <DialogContent className={css.dialog}>
          <DialogHeader>
            <DialogTitle className={css.dialogTitle}>{device === "desktop" ? "Install on this computer" : "Add to Home Screen"}</DialogTitle>
            <DialogDescription>You only need to do this once.</DialogDescription>
          </DialogHeader>
          <ol className={css.steps}>
            {STEPS[device].map((step, index) => (
              <li key={step} className={css.step}>
                <span className={css.stepNumber}>{index + 1}</span>
                <span className={classes("scripture-text", css.stepText)}>{step}</span>
              </li>
            ))}
          </ol>
          <Button type="button" variant="outline" className={css.done} onClick={() => setStepsOpen(false)}>
            Done
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
