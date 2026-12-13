import { useState } from "react";
import { Check } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { markHabitComplete } from "@/lib/dailyHabits";
import { toast } from "sonner";
import { classes } from "@/lib/classes";
import css from "./PrayerChallenges.module.css";

const STORE_KEY = "prayer-challenges:v1";

type Challenge = {
  id: string;
  title: string;
  subtitle: string;
  days: string[];
  habit?: "prayer" | "reading" | "reflection" | "mercy";
};

type ChallengeStore = Record<string, { startedAt?: number; completedDays: number[] }>;

const challenges: Challenge[] = [
  {
    id: "jesus-prayer-7",
    title: "7 Days of the Jesus Prayer",
    subtitle: "Short, repeatable practice for attention and mercy.",
    habit: "prayer",
    days: [
      "Say the Jesus Prayer slowly, with attention, for a few minutes.",
      "Say the Jesus Prayer slowly, with attention, for a few minutes.",
      "Pray it for someone who frustrates you.",
      "Use it during one stressful moment today.",
      "Say it before checking your phone tonight.",
      "Pray it slowly, attending to the words. Leave any method of breathing to your spiritual father.",
      "Close the week with gratitude. Say the Jesus Prayer slowly, with attention, for a few minutes.",
    ],
  },
  {
    id: "psalms-7",
    title: "7 Days with the Psalms",
    subtitle: "A simple way back into Scripture and prayer.",
    habit: "reading",
    days: [
      "Read Psalm 1 and choose one phrase to carry.",
      "Read Psalm 22/23 and pray for trust.",
      "Read Psalm 50/51 and ask for a clean heart.",
      "Read Psalm 62/63 and sit quietly for one minute.",
      "Read Psalm 90/91 and pray for protection.",
      "Read Psalm 102/103 and name three mercies.",
      "Read Psalm 142/143 and ask God to teach you His will.",
    ],
  },
  {
    id: "watchfulness-14",
    title: "14 Days of Watchfulness",
    subtitle: "Small prompts for discipline without panic or shame.",
    habit: "reflection",
    days: Array.from({ length: 14 }, (_, index) => {
      const prompts = [
        "Notice one thought before acting on it.",
        "Pause before one reply; answer with peace.",
        "Keep one meal simple and give thanks.",
        "Put the phone away for ten quiet minutes.",
        "Make a short examination before sleep.",
        "Ask forgiveness quickly if you wound someone.",
        "Do one hidden act of mercy.",
      ];
      return prompts[index % prompts.length];
    }),
  },
  {
    id: "mercy-7",
    title: "7 Days of Mercy",
    subtitle: "Practice love in concrete, quiet ways.",
    habit: "mercy",
    days: [
      "Pray by name for someone who needs help.",
      "Send one encouraging message.",
      "Do one chore or task without announcing it.",
      "Give something small: time, attention, money, or patience.",
      "Let someone else speak first.",
      "Forgive one irritation before it grows.",
      "Thank God for one person and bless them silently.",
    ],
  },
];

function readStore(): ChallengeStore {
  return getStoredItem<ChallengeStore>(STORE_KEY) ?? {};
}

function saveStore(store: ChallengeStore) {
  setStoredItem(STORE_KEY, store);
}

export function PrayerChallenges() {
  const [store, setStore] = useState(readStore);
  const [selectedId, setSelectedId] = useState(challenges[0].id);
  const selected = challenges.find((challenge) => challenge.id === selectedId) ?? challenges[0];
  const selectedState = store[selected.id] ?? { completedDays: [] };
  const completedCount = selectedState.completedDays.length;
  const nextDay = Math.min(completedCount + 1, selected.days.length);

  function update(next: ChallengeStore) {
    setStore(next);
    saveStore(next);
  }

  function startChallenge(challenge: Challenge) {
    update({
      ...store,
      [challenge.id]: store[challenge.id] ?? { startedAt: Date.now(), completedDays: [] },
    });
    setSelectedId(challenge.id);
  }

  function toggleDay(dayIndex: number) {
    const current = store[selected.id] ?? { startedAt: Date.now(), completedDays: [] };
    const exists = current.completedDays.includes(dayIndex);
    const completedDays = exists
      ? current.completedDays.filter((day) => day !== dayIndex)
      : [...current.completedDays, dayIndex].sort((a, b) => a - b);

    update({ ...store, [selected.id]: { ...current, completedDays } });

    if (!exists) {
      if (selected.habit) markHabitComplete(selected.habit, true);
      toast.success("Noted. Glory to God.");
    }
  }

  function resetSelected() {
    const next = { ...store };
    delete next[selected.id];
    update(next);
  }

  return (
    <div className={css.page}>
      <Card className={css.card}>
        <div className={css.head}>
          <div>
            <p className={css.intro}>
              Short Orthodox practice plans for prayer, Scripture, watchfulness, and mercy.
            </p>
          </div>
        </div>
      </Card>

      <div className={css.layout}>
        <div className={css.picker}>
          {challenges.map((challenge) => {
            const count = store[challenge.id]?.completedDays.length ?? 0;
            const active = challenge.id === selected.id;
            return (
              <Button
                key={challenge.id}
                type="button"
                variant={active ? "secondary" : "outline"}
                className={css.pick}
                onClick={() => startChallenge(challenge)}
              >
                <span className={css.pickText}>
                  <span className={css.pickTitle}>{challenge.title}</span>
                  <span className={css.pickMeta}>
                    {count ? `Day ${Math.min(count + 1, challenge.days.length)} of ${challenge.days.length}` : `${challenge.days.length} days`}
                  </span>
                </span>
              </Button>
            );
          })}
        </div>

        <Card className={css.card}>
          <div className={css.head}>
            <div>
              <h3 className={css.title}>{selected.title}</h3>
              <p className={css.subtitle}>{selected.subtitle}</p>
            </div>
            <Button type="button" variant="outline" onClick={resetSelected}>
              Reset
            </Button>
          </div>

          {/* Where you are on the path, with no percent and no bar: a missed day just waits. */}
          <p className={classes("meta-label", css.progress)}>
            {completedCount >= selected.days.length ? "The path is finished. Begin again whenever you wish." : `Day ${completedCount + 1} of ${selected.days.length}`}
          </p>

          <Separator className={css.separator} />

          <div className={css.focus}>
            <p className={css.focusLabel}>
              Today’s focus: Day {nextDay}
            </p>
            <p className={css.focusText}>
              {selected.days[nextDay - 1]}
            </p>
          </div>

          <div className={css.days}>
            {selected.days.map((day, index) => {
              const dayNumber = index + 1;
              const done = selectedState.completedDays.includes(dayNumber);
              return (
                <button
                  key={dayNumber}
                  type="button"
                  className={classes("tap", css.day)}
                  onClick={() => toggleDay(dayNumber)}
                >
                  <Check className={css.dayCheck} data-done={done || undefined} />
                  <span>
                    <span className={css.dayLabel}>Day {dayNumber}</span>
                    <span className={css.dayText}>{day}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
