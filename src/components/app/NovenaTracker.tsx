import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Trash } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { markerHaptic } from "@/lib/haptics";
import { classes } from "@/lib/classes";
import { insertAt, toastUndo } from "@/lib/undoToast";
import css from "./NovenaTracker.module.css";

// Nine days of prayer for one intention. Kept only on this device. A missed day does not reset anything: the novena
// simply waits for the next day you pray, because the point is perseverance, not a perfect streak.
type Novena = { id: string; intention: string; prayer: string; days: string[]; startedAt: string };

const KEY = "novenas:list";
const DAYS = 9;
const MAX = 5;

function todayKey() {
  return format(new Date(), "yyyy-MM-dd");
}

export function NovenaTracker() {
  const [novenas, setNovenas] = useState<Novena[]>(() => getStoredItem<Novena[]>(KEY) ?? []);
  const [intention, setIntention] = useState("");
  const [prayer, setPrayer] = useState("");

  useEffect(() => {
    setStoredItem(KEY, novenas);
  }, [novenas]);

  function start() {
    const text = intention.trim();
    if (!text || novenas.length >= MAX) return;
    setNovenas((list) => [
      ...list,
      { id: crypto.randomUUID(), intention: text.slice(0, 140), prayer: prayer.trim().slice(0, 80), days: [], startedAt: todayKey() },
    ]);
    setIntention("");
    setPrayer("");
  }

  function pray(id: string) {
    const today = todayKey();
    setNovenas((list) =>
      list.map((novena) => {
        if (novena.id !== id || novena.days.includes(today) || novena.days.length >= DAYS) return novena;
        const days = [...novena.days, today];
        if (days.length === DAYS) markerHaptic();
        return { ...novena, days };
      }),
    );
  }

  function remove(id: string) {
    const index = novenas.findIndex((novena) => novena.id === id);
    const removed = novenas[index];
    setNovenas((list) => list.filter((novena) => novena.id !== id));
    if (!removed) return;
    toastUndo("The novena was removed.", () => {
      // Written to storage too, in case this page has closed since.
      const stored = getStoredItem<Novena[]>(KEY) ?? [];
      if (stored.some((novena) => novena.id === removed.id)) return;
      const restored = insertAt(stored, index, removed);
      setStoredItem(KEY, restored);
      setNovenas(restored);
    });
  }

  return (
    <div className={css.page}>
      <Card className={css.card}>
        <p className={css.noteText}>
          <span className={css.noteName}>A novena</span> is nine days of prayer for one intention, a
          Western custom after the nine days the apostles prayed before Pentecost. Pray any prayer you choose: a saint&rsquo;s
          troparion, an akathist, the Rosary. If you miss a day, the count waits for the next day you pray. Kept only on this device.
        </p>
      </Card>

      {novenas.map((novena) => {
        const count = novena.days.length;
        const complete = count >= DAYS;
        const prayedToday = novena.days.includes(todayKey());
        return (
          <Card key={novena.id} className={css.card}>
            <h2 className={css.title}>{novena.intention}</h2>
            <p className={classes(css.meta, css.progressLine)}>
              {complete ? "Completed" : `Day ${Math.min(count + (prayedToday ? 0 : 1), DAYS)} of ${DAYS}`}, begun {format(new Date(`${novena.startedAt}T12:00:00`), "MMM d")}
            </p>
            {novena.prayer ? <p className={css.meta}>Praying: {novena.prayer}</p> : null}
            <ol className={css.days} aria-label={`${count} of ${DAYS} days prayed`}>
              {Array.from({ length: DAYS }, (_, index) => (
                <li key={index} aria-hidden className={classes(css.day, index < count && css.dayPrayed)} />
              ))}
            </ol>
            <div className={css.actions}>
              {!complete ? (
                <Button type="button" disabled={prayedToday} onClick={() => pray(novena.id)}>
                  {prayedToday ? "Prayed today" : "I prayed today"}
                </Button>
              ) : (
                <p className={`scripture-text ${css.kept}`}>Nine days kept. Thanks be to God.</p>
              )}
              <Button type="button" variant="ghost" aria-label={`Remove novena: ${novena.intention}`} onClick={() => remove(novena.id)}>
                <Trash />
              </Button>
            </div>
          </Card>
        );
      })}

      {novenas.length < MAX ? (
        <Card className={css.card}>
          <h2 className={css.title}>Begin a novena</h2>
          <form
            className={css.form}
            onSubmit={(event) => {
              event.preventDefault();
              start();
            }}
          >
            <div className={css.field}>
              <Label htmlFor="novena-intention">Intention</Label>
              <Input id="novena-intention" value={intention} maxLength={140} placeholder="For my unit's safe return" onChange={(event) => setIntention(event.target.value)} />
            </div>
            <div className={css.field}>
              <Label htmlFor="novena-prayer">Prayer (optional)</Label>
              <Input id="novena-prayer" value={prayer} maxLength={80} placeholder="Troparion to St. George" onChange={(event) => setPrayer(event.target.value)} />
            </div>
            <Button type="submit" className={css.submit} disabled={!intention.trim()}>
              Begin nine days
            </Button>
          </form>
        </Card>
      ) : null}
    </div>
  );
}
