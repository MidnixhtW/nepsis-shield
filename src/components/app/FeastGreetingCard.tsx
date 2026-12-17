import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { feastGreeting } from "@/lib/feastGreetings";
import type { ChurchCalendar } from "@/lib/fastingSeasons";
import { PUBLIC_SITE_URL } from "@/lib/publicSite";
import { useCopied } from "@/hooks/useCopied";
import { toast } from "sonner";
import { classes } from "@/lib/classes";
import css from "./FeastGreetingCard.module.css";

// The feast's greeting on Today, with a button to send it to someone.
export function FeastGreetingCard({ today, calendar }: { today: Date; calendar: ChurchCalendar }) {
  const greeting = feastGreeting(today, calendar);
  const [copied, markCopied] = useCopied();
  if (!greeting) return null;

  async function share() {
    const text = `${greeting!.greeting} ${greeting!.response}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: greeting!.feast, text: `${text}\n\nSent with Nepsis Shield`, url: `${PUBLIC_SITE_URL}/today` });
        return;
      }
      await navigator.clipboard.writeText(text);
      markCopied();
    } catch (error) {
      if ((error as Error)?.name !== "AbortError") toast.error("Couldn't open sharing on this device.");
    }
  }

  return (
    <Card className={css.card} role="region" aria-label="Feast greeting">
      <p className={css.greeting}>{greeting.greeting}</p>
      <p className={classes("scripture-text", css.response)}>{greeting.response}</p>
      <p className={css.feast}>{greeting.feast}</p>
      <Button type="button" variant="outline" size="sm" className={css.share} onClick={() => void share()}>
        {copied ? "Copied" : "Send the greeting"}
      </Button>
    </Card>
  );
}
