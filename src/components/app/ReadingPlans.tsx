import { useEffect, useMemo, useState } from "react";
import { useCurrentDay } from "@/hooks/useCurrentDay";
import { format } from "date-fns";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { getStoredItem, removeStoredItem, setStoredItem } from "@/lib/deviceStorage";
import css from "./ReadingPlans.module.css";

function dayKey(d = new Date()) {
  return format(d, "yyyy-MM-dd");
}

function doneKey(planId: string, day: string) {
  return `plans:done:${planId}:${day}`;
}

function gospelStartKey() {
  return "plans:gospels_start";
}

type PlanCard = {
  id: string;
  title: string;
  description: string;
  todayLabel: string;
  refToOpen: string;
};

function weeklyPsalterPortion(date: Date) {
  // Simple 7-day schedule (20 kathismata). Commonly used pattern.

  // 1..20 spread across the week.
  const dow = Number(format(date, "i")); // 1=Mon..7=Sun
  const schedule: Record<number, number[]> = {
    1: [1, 2, 3],
    2: [4, 5, 6],
    3: [7, 8, 9],
    4: [10, 11, 12],
    5: [13, 14, 15],
    6: [16, 17, 18],
    7: [19, 20],
  };
  const ks = schedule[dow] ?? [1];
  // The Psalter's traditional kathisma divisions, in the Septuagint's own numbering; read in the LXX (Brenton).
  const boundaries = [1, 9, 17, 24, 32, 37, 46, 55, 64, 70, 77, 85, 91, 101, 105, 109, 118, 119, 134, 143, 151];
  const first = boundaries[ks[0] - 1];
  const last = boundaries[ks[ks.length - 1]] - 1;
  return { label: `Kathismata ${ks.join(", ")}, Psalms ${first}–${last} (Septuagint numbering)`, ref: `Psalms ${first}-${last}` };
}

const GOSPEL_CHAPTERS: Array<{ ref: string }> = [
  ...Array.from({ length: 28 }, (_, i) => ({ ref: `Matthew ${i + 1}` })),
  ...Array.from({ length: 16 }, (_, i) => ({ ref: `Mark ${i + 1}` })),
  ...Array.from({ length: 24 }, (_, i) => ({ ref: `Luke ${i + 1}` })),
  ...Array.from({ length: 21 }, (_, i) => ({ ref: `John ${i + 1}` })),
];

function daysBetween(startIso: string, now: Date) {
  const t0 = Date.parse(`${startIso}T00:00:00.000Z`);
  const t1 = Date.parse(`${dayKey(now)}T00:00:00.000Z`);
  if (!Number.isFinite(t0) || !Number.isFinite(t1)) return 0;
  return Math.max(0, Math.floor((t1 - t0) / (1000 * 60 * 60 * 24)));
}

export function ReadingPlans() {
  const navigate = useNavigate();
  const today = useCurrentDay();
  const todayIso = useMemo(() => dayKey(today), [today]);
  const [completion, setCompletion] = useState<Record<string, boolean>>({});

  useEffect(() => {
    function load() {
      setCompletion({
        psalter: Boolean(getStoredItem<boolean>(doneKey("psalter", todayIso))),
        gospels: Boolean(getStoredItem<boolean>(doneKey("gospels", todayIso))),
      });
    }
    load();
    window.addEventListener("storage", load);
    return () => window.removeEventListener("storage", load);
  }, [todayIso]);

  const [gospelStart, setGospelStart] = useState<string | null>(
    getStoredItem<string>(gospelStartKey()),
  );

  const gospelDayIndex = useMemo(() => {
    if (!gospelStart) return 0;
    return daysBetween(gospelStart, today);
  }, [gospelStart, today]);

  const gospelRef = GOSPEL_CHAPTERS[gospelDayIndex]?.ref ?? "Matthew 1";

  const psalterToday = weeklyPsalterPortion(today);

  const plans: PlanCard[] = [
    {
      id: "psalter",
      title: "Psalter (weekly kathismata)",
      description:
        "A simple weekly rhythm. Opens the equivalent Psalms in KJV numbering; your liturgical Psalter may use LXX numbering. If you miss a day, just continue with peace.",
      todayLabel: psalterToday.label,
      refToOpen: psalterToday.ref,
    },
    {
      id: "gospels",
      title: "Gospels (1 chapter/day)",
      description:
        "A starter plan that walks straight through the four Gospels.",
      todayLabel: gospelRef,
      refToOpen: gospelRef,
    },
  ];

  function setDone(planId: string, done: boolean) {
    setStoredItem(doneKey(planId, todayIso), done, { ttlMs: 1000 * 60 * 60 * 24 * 60 });
    setCompletion((previous) => ({ ...previous, [planId]: done }));
  }

  function openRef(ref: string, planId: string) {
    navigate(`/read?read=bible&ref=${encodeURIComponent(ref)}${planId === "psalter" ? "&base=lxx" : ""}`);
  }

  return (
    <div className={css.stack}>
      <Card className={css.card}>
        <h2 className={css.title}>Reading plans</h2>
        <p className={css.note}>A short passage each day. Readings for {format(today, "MMMM d")}.</p>

        <ul className={css.plans}>
          {plans.map((p) => {
            const done = completion[p.id] ?? false;
            return (
              <li key={p.id} className={css.plan}>
                <div className={css.planBody}>
                  <div>
                    <div className={css.planHead}>
                      <p className={css.planTitle}>{p.title}</p>
                      {done ? (
                        <Badge className={css.done}>
                          Done
                        </Badge>
                      ) : null}
                    </div>
                    <p className={css.planDescription}>
                      {p.description}
                    </p>
                    <p className={css.planToday}>Today: {p.todayLabel}</p>
                  </div>

                  <div className={css.planActions}>
                    <Button
                      type="button"
                      className={css.open}
                      aria-label={`Open ${p.todayLabel}`}
                      onClick={() => openRef(p.refToOpen, p.id)}
                    >
                      Open
                    </Button>

                    <label className={css.markDone}>
                      <Checkbox
                        aria-label={`Mark ${p.title} done for today`}
                        checked={done}
                        onCheckedChange={(v) => setDone(p.id, v === true)}
                      />
                      Mark done
                    </label>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card className={css.card}>
        <h3 className={css.subtitle}>Gospel plan start date</h3>
        <p className={css.note}>Start the Gospel plan today. You can reset it at any time.</p>

        <div className={css.startRow}>
          <p className={css.startStatus}>
            {gospelStart ? (
              <>
                Started <span className={css.startDate}>{gospelStart}</span>, day {gospelDayIndex + 1}
              </>
            ) : (
              <span className={css.notStarted}>Not started yet.</span>
            )}
          </p>

          <div className={css.startActions}>
            <Button
              type="button"
              onClick={() => {
                setStoredItem(gospelStartKey(), todayIso, { ttlMs: 1000 * 60 * 60 * 24 * 365 });
                setGospelStart(todayIso);
              }}
            >
              Start today
            </Button>
            <Button
              type="button"
              variant="outline"
              className={css.reset}
              onClick={() => {
                removeStoredItem(gospelStartKey());
                setGospelStart(null);
              }}
            >
              Reset
            </Button>
          </div>
        </div>

        <p className={css.footnote}>
          Reading plans are a help to prayer. Ask your priest or spiritual father how to adapt them.
        </p>
      </Card>
    </div>
  );
}