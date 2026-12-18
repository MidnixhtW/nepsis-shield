import { Button } from "@/components/ui/button";
import { recommendedTime, type PrayerTime } from "@/content/dailyPrayerSteps";
import { useCopied } from "@/hooks/useCopied";
import { getStoredItem } from "@/lib/deviceStorage";
import { PUBLIC_SITE_URL } from "@/lib/publicSite";
import { toast } from "sonner";

export type Invitation = { title: string; text: string; path: string };

// An invitation to pray together: a link that opens the same page on a friend's phone. Nothing is recorded and no
// account is made; the link is only the page's address. The share sheet where there is one, otherwise the text is copied.
export function InviteToPray({
  invitation,
  label = "Invite someone",
  ariaLabel,
  className,
}: {
  /** Read when the button is pressed, so it can follow a choice made on the page since it was drawn. */
  invitation: Invitation | (() => Invitation);
  label?: string;
  ariaLabel?: string;
  className?: string;
}) {
  const [copied, markCopied] = useCopied();

  async function share() {
    const { title, text, path } = typeof invitation === "function" ? invitation() : invitation;
    const url = `${PUBLIC_SITE_URL}${path}`;
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      markCopied();
    } catch (error) {
      // Closing the share sheet is not an error worth reporting.
      if ((error as Error)?.name !== "AbortError") toast.error("Couldn't open sharing on this device.");
    }
  }

  return (
    <>
      <Button type="button" variant="outline" size="sm" className={className} aria-label={copied ? undefined : ariaLabel} onClick={() => void share()}>
        {copied ? "Link copied" : label}
      </Button>
      <span role="status" className="sr-only">{copied ? "Link copied. Paste it in a message." : ""}</span>
    </>
  );
}

const WHEN: Record<PrayerTime, string> = { morning: "this morning", evening: "this evening", night: "tonight" };

/** "Keep the evening prayers with me": the prayers chosen on the daily prayers page, opened full screen on the friend's phone. */
export function dailyPrayerInvitation(): Invitation {
  // The daily prayers page saves the hour chosen there (DailyPrayerFlow, "daily_prayer_flow:prefs").
  const saved = getStoredItem<{ time?: PrayerTime }>("daily_prayer_flow:prefs")?.time;
  const time: PrayerTime = saved === "morning" || saved === "evening" || saved === "night" ? saved : recommendedTime();
  return {
    title: `The ${time} prayers`,
    text: `Keep the ${time} prayers with me ${WHEN[time]}. They open on your phone, free and with no account.`,
    path: `/pray?tab=daily&begin=${time}`,
  };
}
