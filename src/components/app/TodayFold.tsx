import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "@/components/icons";
import { startsOpenOnWideScreen } from "@/lib/wideScreen";
import css from "./TodayFold.module.css";

// On a phone, Today keeps its secondary pieces folded so the page reads in a screen or two. The heading and one line
// stay visible; a tap opens the rest. On wider screens there is room, so it starts open.
export function TodayFold({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  const [open, setOpen] = useState(startsOpenOnWideScreen);
  const panelId = useId();

  if (open) return <>{children}</>;

  return (
    <section aria-label={title} className={css.section}>
      <button
        type="button"
        aria-expanded={false}
        aria-controls={panelId}
        onClick={() => setOpen(true)}
        className={css.toggle}
      >
        <span className={css.text}>
          <span className={css.title}>{title}</span>
          {hint ? <span className={css.hint}>{hint}</span> : null}
        </span>
        <ChevronDown className={css.chevron} />
      </button>
      <div id={panelId} hidden />
    </section>
  );
}
