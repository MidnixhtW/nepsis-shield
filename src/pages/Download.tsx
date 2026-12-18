import { useContext, useEffect, useState } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { InShell } from "@/components/app/PageContainer";
import { PageHead } from "@/components/app/PageHead";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { clearInstallPrompt, isStandalone, subscribeToInstallPrompt, type BeforeInstallPromptEvent } from "@/components/app/PwaInstallCard";
import { LOOK_AROUND_STATE, ONBOARDING_KEY } from "@/lib/appEvents";
import { APK_CHANNEL, APK_DOWNLOAD_IS_DIRECT, APK_DOWNLOAD_URL, APK_VERSION } from "@/lib/apkDownload";
import { getStoredItem } from "@/lib/deviceStorage";
import { BEEN_HERE_KEY } from "@/lib/recentPlaces";
import { INSTALL_PAGE_URL, PUBLIC_SITE_URL } from "@/lib/publicSite";
import { TRUST_LINE } from "@/lib/trustLine";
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

// Installing the Android app file, in Android's own words. Settings paths differ a little between phones.
const APK_STEPS = [
  "Open the downloaded file. It is in your notifications, or in Files under Downloads.",
  "When Android asks, allow your browser to install apps. If it does not ask, go to Settings, Apps, Special access, Install unknown apps, and allow your browser.",
  "Tap Install.",
  "Open Nepsis Shield.",
];

// The quiet page a phone automation opens before a chosen app (src/pages/Pause.tsx).
const PAUSE_URL = `${PUBLIC_SITE_URL}/pause`;

// What the file is, under the Android button: "APK file, test version V12". A local build's "web-preview" is left out.
function apkDetails() {
  const version = APK_VERSION && APK_VERSION !== "web-preview" ? ` ${APK_VERSION}` : "";
  return APK_CHANNEL === "release"
    ? `APK file${version ? `, version${version}` : ""}.`
    : `APK file, test version${version}. A later test version may need a fresh install.`;
}

// Installing, one way for each device. On Android the app file is the main way, with the home screen as the other
// choice; on iPhone only the home screen; on a computer the browser's install, with the Android file explained below.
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
  // The Android file is never offered on iPhone. On Android it leads; on a computer it waits below, marked for Android.
  const offerApk = APK_DOWNLOAD_IS_DIRECT && device !== "iphone";
  const apkFirst = offerApk && device === "android" && !installed;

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
            ) : apkFirst ? (
              <>
                <Button asChild className={css.primary}>
                  <a href={APK_DOWNLOAD_URL} aria-describedby="apk-details">Download for Android</a>
                </Button>
                <p id="apk-details" className={css.note}>{apkDetails()}</p>
              </>
            ) : (
              <Button type="button" onClick={() => void install()} className={css.primary}>
                {actionLabel}
              </Button>
            )}
            <p className={css.trust}>{TRUST_LINE}</p>
            {installed ? null : (
              <Button asChild variant="outline" size="sm">
                <Link to="/today" state={LOOK_AROUND_STATE}>{newcomer ? "Open the app" : "Back to app"}</Link>
              </Button>
            )}
          </div>
        </section>

        {offerApk ? (
          <section aria-labelledby="apk-title" className={apkFirst ? css.apkFirst : css.share}>
            <h2 id="apk-title" className={css.shareTitle}>{apkFirst ? "Installing the Android app" : "The Android app"}</h2>
            {apkFirst ? null : (
              <>
                <p className={classes("scripture-text", css.shareText)}>
                  {device === "desktop"
                    ? "The app file is for Android phones. Open this page on your phone to download it, or scan the code below."
                    : "You can also install the Android app from its file."}
                </p>
                <div className={css.apkDownload}>
                  <Button asChild variant="outline" className={css.shareButton}>
                    <a href={APK_DOWNLOAD_URL} aria-describedby="apk-details">Download for Android</a>
                  </Button>
                  <p id="apk-details" className={css.note}>{apkDetails()}</p>
                </div>
              </>
            )}
            <ol className={classes(css.steps, css.apkSteps)}>
              {APK_STEPS.map((step, index) => (
                <li key={step} className={css.step}>
                  <span className={css.stepNumber}>{index + 1}</span>
                  <span className={classes("scripture-text", css.stepText)}>{step}</span>
                </li>
              ))}
            </ol>
            <p className={css.note}>
              Android asks because the app is not in the Play Store yet. You can turn the setting back off afterward.
            </p>
            {apkFirst ? (
              <div className={css.alternative}>
                <h3 className={css.alternativeTitle}>Or add it to your home screen</h3>
                <p className={css.note}>No file to install. It opens from your home screen and works with no signal too.</p>
                <Button type="button" variant="outline" size="sm" onClick={() => void install()}>
                  {prompt ? "Install Nepsis Shield" : "Add to Home Screen"}
                </Button>
              </div>
            ) : null}
          </section>
        ) : null}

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

        <section aria-labelledby="pause-title" className={css.share}>
          <h2 id="pause-title" className={css.shareTitle}>Pray before you scroll</h2>
          <p className={classes("scripture-text", css.shareText)}>
            If you would like a short pause before a social app, your phone can open a quiet page with one Jesus Prayer first.
            It is your choice, and you can turn it off at any time.
          </p>
          <div className={css.howTo}>
            {(device === "android" ? ["android", "iphone"] : ["iphone", "android"]).map((kind) =>
              kind === "iphone" ? (
                <div key={kind}>
                  <h3 className={css.alternativeTitle}>On iPhone</h3>
                  <p className={css.howToText}>
                    In the Shortcuts app, tap Automation, then New Automation, and choose App. Pick the apps, choose Is Opened
                    and Run Immediately, then add the action Open URLs with <span className={css.address}>{PAUSE_URL}</span>
                  </p>
                </div>
              ) : (
                <div key={kind}>
                  <h3 className={css.alternativeTitle}>On Android</h3>
                  <p className={css.howToText}>
                    Android has no setting for this. A routine app such as MacroDroid or Tasker can open{" "}
                    <span className={css.address}>{PAUSE_URL}</span> when you open the apps you choose.
                  </p>
                </div>
              ),
            )}
          </div>
          <Button asChild variant="outline" size="sm" className={css.tryPause}>
            <Link to="/pause">See the pause</Link>
          </Button>
        </section>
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
