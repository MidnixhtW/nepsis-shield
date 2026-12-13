import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import css from "./PrayerChallenges.module.css";

// Short orders of prayer and reading, read in order. Nothing is ticked off or counted.
type Order = {
  id: string;
  title: string;
  subtitle: string;
  items: string[];
};

const orders: Order[] = [
  {
    id: "jesus-prayer-7",
    title: "The Jesus Prayer",
    subtitle: "A short prayer to say slowly, with attention.",
    items: [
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
    title: "Seven Psalms",
    subtitle: "A simple way back into Scripture and prayer.",
    items: [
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
    title: "Watchfulness",
    subtitle: "Small acts of attention to keep through the day.",
    items: [
      "Notice one thought before acting on it.",
      "Pause before one reply; answer with peace.",
      "Keep one meal simple and give thanks.",
      "Put the phone away for ten quiet minutes.",
      "Make a short examination before sleep.",
      "Ask forgiveness quickly if you wound someone.",
      "Do one hidden act of mercy.",
    ],
  },
  {
    id: "mercy-7",
    title: "Works of mercy",
    subtitle: "Practice love in concrete, quiet ways.",
    items: [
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

export function PrayerChallenges() {
  const [selectedId, setSelectedId] = useState(orders[0].id);
  const selected = orders.find((order) => order.id === selectedId) ?? orders[0];

  return (
    <div className={css.page}>
      <Card className={css.card}>
        <p className={css.intro}>
          Short Orthodox orders of prayer, Scripture, watchfulness and mercy.
        </p>
      </Card>

      <div className={css.layout}>
        <div className={css.picker}>
          {orders.map((order) => (
            <Button
              key={order.id}
              type="button"
              variant={order.id === selected.id ? "secondary" : "outline"}
              className={css.pick}
              aria-pressed={order.id === selected.id}
              onClick={() => setSelectedId(order.id)}
            >
              <span className={css.pickTitle}>{order.title}</span>
            </Button>
          ))}
        </div>

        <Card className={css.card}>
          <h3 className={css.title}>{selected.title}</h3>
          <p className={css.subtitle}>{selected.subtitle}</p>

          <Separator className={css.separator} />

          <ul className={css.items}>
            {selected.items.map((item, index) => (
              <li key={index} className={css.item}>
                {item}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
