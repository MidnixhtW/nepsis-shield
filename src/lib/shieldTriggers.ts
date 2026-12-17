import type { AppSection } from "@/components/app/AppShell";
import { saveGlobalResume, setQuickState, type QuickStateKey } from "@/lib/dailyHabits";

// The shield triggers: what is happening right now, and the one small action that answers it. Used by the header's
// Help panel (all of them) and by Today (the first five, one tap from the home screen).
export type HelpTarget = { section: AppSection; tab?: string; read?: string; /** Which prayer to open first (prayer texts). */ for?: string };

export type HelpItem = {
  key: QuickStateKey;
  label: string;
  /** The Fathers' name for the passion, shown on Today's chips ("Anger", not "Angry"). */
  passion?: string;
  line: string;
  target: HelpTarget;
};

export const helpItems: HelpItem[] = [
  {
    key: "anxious",
    label: "Anxious",
    passion: "Fear",
    line: "Breathe slowly and say the Jesus Prayer.",
    target: { section: "pray", tab: "counter" },
  },
  {
    key: "tempted",
    label: "Tempted",
    passion: "Temptation",
    line: "Stop and pray before the next thought.",
    target: { section: "pray", tab: "prep" },
  },
  {
    key: "angry",
    label: "Angry",
    passion: "Anger",
    line: "Pause before acting.",
    target: { section: "pray", tab: "prayers", for: "angry" },
  },
  {
    key: "away",
    label: "Missing church",
    line: "Pray with the Church from where you are.",
    target: { section: "pray", tab: "prayers", for: "away" },
  },
  {
    key: "proud",
    label: "Proud",
    passion: "Pride",
    line: "Ask for humility.",
    target: { section: "pray", tab: "prayers", for: "proud" },
  },
  {
    key: "tired",
    label: "Tired",
    passion: "Weariness",
    line: "Pray the short version of your rule of prayer.",
    target: { section: "pray", tab: "daily" },
  },
  {
    key: "lonely",
    label: "Lonely",
    line: "Pray for someone else.",
    target: { section: "pray", tab: "groups" },
  },
  {
    key: "sleepless",
    label: "Can't sleep",
    line: "Prayers for the night.",
    target: { section: "pray", tab: "sleep" },
  },
  {
    key: "scrolling",
    label: "Stuck scrolling",
    line: "Put it down for one minute.",
    target: { section: "pray", tab: "counter" },
  },
  {
    key: "dry",
    label: "Spiritually dry",
    line: "Read one passage.",
    target: { section: "read", read: "daily" },
  },
  {
    key: "grateful",
    label: "Grateful",
    line: "Write down what you are thankful for.",
    target: { section: "pray", tab: "journal" },
  },
];

// Same URL shape Index uses, so the header's help panel can route without Today's navigator.
export function targetPath(target: HelpTarget) {
  if (target.section === "today") return "/today";
  const params = new URLSearchParams();
  if (target.tab) params.set("tab", target.tab);
  if (target.read) params.set("read", target.read);
  if (target.for) params.set("for", target.for);
  const qs = params.toString();
  return qs ? `/${target.section}?${qs}` : `/${target.section}`;
}

/** Remember the choice so the app can offer a way back to it, the same as the Help panel always has. */
export function rememberHelpChoice(item: HelpItem) {
  setQuickState(item.key);
  saveGlobalResume({
    label: `Back to: ${item.label}`,
    helper: item.line,
    target: item.target,
  });
}
