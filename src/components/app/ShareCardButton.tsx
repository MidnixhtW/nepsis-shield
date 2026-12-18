import { useState } from "react";
import { Button } from "@/components/ui/button";
import { shareCard, type ShareCardInput } from "@/lib/shareCard";
import { toast } from "sonner";

// "Share" makes a story-sized image of this card and opens the share sheet (or saves the image).
export function ShareCardButton({
  card,
  fileName,
  label = "Share",
  variant = "outline",
}: {
  card: ShareCardInput;
  fileName: string;
  label?: string;
  /** "ghost" where the button sits among quiet reading tools. */
  variant?: "outline" | "ghost";
}) {
  const [busy, setBusy] = useState(false);

  async function share() {
    setBusy(true);
    try {
      const result = await shareCard(card, fileName);
      if (result === "saved") toast.success("Image saved.");
    } catch (error) {
      if ((error as Error)?.name !== "AbortError") toast.error("Couldn't make the image on this device.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button type="button" variant={variant} size="sm" disabled={busy} onClick={() => void share()}>
      {busy ? "Making image…" : label}
    </Button>
  );
}
