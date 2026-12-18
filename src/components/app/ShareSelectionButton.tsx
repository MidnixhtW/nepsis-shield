import { useState, type RefObject } from "react";
import { Button } from "@/components/ui/button";
import { shareCard } from "@/lib/shareCard";
import { toast } from "sonner";

const MAX = 360;

/** The text selected inside `container`, or "" when the selection is elsewhere or empty. */
function selectedWithin(container: HTMLElement | null) {
  const selection = window.getSelection();
  if (!container || !selection || selection.isCollapsed || !selection.rangeCount) return "";
  const range = selection.getRangeAt(0);
  if (!container.contains(range.commonAncestorContainer)) return "";
  return selection.toString().replace(/\s+/g, " ").trim();
}

// Share a line: select the words in a reading, then tap the button to make an image of them with the reference.
export function ShareSelectionButton({
  container,
  attribution,
  context,
}: {
  container: RefObject<HTMLElement | null>;
  attribution: string;
  context: string;
}) {
  const [busy, setBusy] = useState(false);

  async function share() {
    const text = selectedWithin(container.current);
    if (!text) {
      toast("Select some words in the reading first.");
      return;
    }
    setBusy(true);
    try {
      const clipped = text.length > MAX ? `${text.slice(0, MAX).replace(/\s+\S*$/, "")}…` : text;
      const result = await shareCard({ context, text: clipped, attribution }, "verse.png");
      if (result === "saved") toast.success("Image saved.");
    } catch (error) {
      if ((error as Error)?.name !== "AbortError") toast.error("Couldn't make the image on this device.");
    } finally {
      setBusy(false);
    }
  }

  return (
    // Keep the selection: a press on the button must not clear it before the click reads it.
    <Button
      type="button"
      variant="ghost"
      size="sm"
      // The visible words first, then which reading, since each reading on the page has one.
      aria-label={busy ? undefined : `Share selected words from the ${context}`}
      disabled={busy}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => void share()}
    >
      {busy ? "Making image…" : "Share selected words"}
    </Button>
  );
}
