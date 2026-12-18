import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PASCHAL_GREETINGS, feastGreeting } from "@/lib/feastGreetings";
import { ShareCardButton } from "@/components/app/ShareCardButton";
import type { ChurchCalendar } from "@/lib/fastingSeasons";
import { PUBLIC_SITE_URL } from "@/lib/publicSite";
import { useCopied } from "@/hooks/useCopied";
import { toast } from "sonner";
import { classes } from "@/lib/classes";
import css from "./FeastGreetingCard.module.css";

// The feast's greeting on Today, with a button to send it to someone and one to share it as an image. In the Paschal
// season the image carries the greeting in several languages.
export function FeastGreetingCard({ today, calendar }: { today: Date; calendar: ChurchCalendar }) {
  const greeting = feastGreeting(today, calendar);
  const [copied, markCopied] = useCopied();
  if (!greeting) return null;
  const paschal = greeting.feast === "Pascha" || greeting.feast === "Paschal season";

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
      <div className={css.actions}>
        <Button type="button" variant="outline" size="sm" onClick={() => void share()}>
          {copied ? "Copied" : "Send the greeting"}
        </Button>
        <ShareCardButton
          label="Share as an image"
          fileName={paschal ? "christ-is-risen.png" : "feast-greeting.png"}
          card={{
            context: greeting.feast,
            text: paschal ? PASCHAL_GREETINGS.map((item) => item.text).join("\n") : `${greeting.greeting}\n${greeting.response}`,
          }}
        />
      </div>
    </Card>
  );
}
