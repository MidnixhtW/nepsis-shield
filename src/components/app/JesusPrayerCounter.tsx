import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { format } from "date-fns";
import { DarkPrayerRope } from "@/components/app/DarkPrayerRope";
import { PrayerRopeLoop } from "@/components/app/PrayerRopeLoop";
import { HoldToContinue, RopeTrack } from "@/components/app/RopeTrack";
import { SlidingToggle } from "@/components/app/SlidingToggle";
import { canVibrate, knotHaptic, markerHaptic, ruleDoneHaptic } from "@/lib/haptics";
import { darkClickOn, ropeClickOn, setDarkClick, setRopeClick } from "@/lib/ropeSound";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  cleanupStoredByPrefix,
  clearStoredByPrefix,
  getStoredItem,
  removeStoredItem,
  restoreStoredSnapshot,
  setStoredItem,
  snapshotStored,
} from "@/lib/deviceStorage";
import { toastUndo } from "@/lib/undoToast";
import { classes } from "@/lib/classes";
import { ListenButton } from "@/components/app/ListenButton";
import { jesus } from "@/content/prayerBookTexts";
import { useWakeLock } from "@/lib/wakeLock";
import css from "./JesusPrayerCounter.module.css";

function storageKeyForDay(dayKey: string) {
  return `jesus_prayer_count:${dayKey}`;
}

function goalKey() {
  return `jesus_prayer_goal`;
}

const PULSE_KEY = "jesus_prayer_pulse";
// How the rope is counted here (the tap ring, or the rope pulled with the thumb), and whether a marker bead asks for
// a held pause before the count goes on.
const VIEW_KEY = "jesus_prayer_view";
const MARKER_PAUSE_KEY = "jesus_prayer_marker_pause";
const PULSE_OPTIONS = [10, 33, 50, 100];

function saveEnabledKey() {
  return "privacy:counter_save";
}

const COUNT_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days

function isInteractiveTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || target.isContentEditable;
}

/** The id of the page head slot where the counter puts its "Daily count" button. */
export const COUNTER_HEAD_SLOT = "counter-head-actions";

export function JesusPrayerCounter() {
  const dayKey = useMemo(() => format(new Date(), "yyyy-MM-dd"), []);
  const [count, setCount] = useState(0);
  // 0 means no number has been set. The count is shown alone until a rule is saved.
  const [goal, setGoal] = useState(0);
  const [ruleOpen, setRuleOpen] = useState(false);
  const [headSlot, setHeadSlot] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => setHeadSlot(document.getElementById(COUNTER_HEAD_SLOT)), []);
  const [clickOn, setClickOn] = useState(ropeClickOn);
  const vibrates = canVibrate();
  const [darkSound, setDarkSound] = useState(() => darkClickOn(vibrates));
  const [goalDraft, setGoalDraft] = useState("");
  const [saveEnabled, setSaveEnabled] = useState(true);

  const [dark, setDark] = useState(false);
  const [pulseEvery, setPulseEvery] = useState(() => {
    const saved = Number(getStoredItem<string>(PULSE_KEY));
    return PULSE_OPTIONS.includes(saved) ? saved : 33;
  });
  const addKnot = useCallback(() => setCount((c) => c + 1), []);
  const [view, setView] = useState<"ring" | "rope">(() =>
    getStoredItem<string>(VIEW_KEY) === "rope" ? "rope" : "ring",
  );
  const [markerPause, setMarkerPause] = useState(() => getStoredItem<boolean>(MARKER_PAUSE_KEY) === true);
  // The marker most recently held through; the count waits at any other marker while the pause is on.
  const [heldMarker, setHeldMarker] = useState(0);
  const waiting = markerPause && count > 0 && count % pulseEvery === 0 && heldMarker !== count;

  // Haptics fire inside the tap because phones only allow vibration during a gesture. Watchfulness mode has its own.
  const countRef = useRef(count);
  countRef.current = count;
  const buzzFor = useCallback(
    (next: number, added: number) => {
      if (dark) return;
      if (goal > 0 && countRef.current < goal && next >= goal) ruleDoneHaptic();
      else if (added === 1 && next % pulseEvery === 0) markerHaptic();
      else knotHaptic();
    },
    [dark, goal, pulseEvery],
  );
  // One knot from the rope drawing, the pulled rope or the +1 button.
  const knot = useCallback(() => {
    if (waiting) return;
    buzzFor(countRef.current + 1, 1);
    countRef.current += 1;
    setCount((c) => c + 1);
  }, [waiting, buzzFor]);
  const closeDark = useCallback(() => setDark(false), []);
  // The screen stays awake while the counter is open, so a hundred knots are not cut off by the phone locking.
  useWakeLock(true);

  useEffect(() => {
    cleanupStoredByPrefix("jesus_prayer_count:", COUNT_TTL_MS);

    const saved = getStoredItem<boolean>(saveEnabledKey());
    setSaveEnabled(saved ?? true);
  }, []);

  useEffect(() => {
    if (!saveEnabled) {
      setCount(0);
      setGoal(0);
      setGoalDraft("");
      return;
    }

    const rawCount = getStoredItem<string>(storageKeyForDay(dayKey));
    const rawGoal = getStoredItem<string>(goalKey());

    setCount(rawCount ? Number(rawCount) || 0 : 0);
    const g = rawGoal ? Number(rawGoal) || 0 : 0;
    setGoal(g);
    setGoalDraft(g ? String(g) : "");
  }, [dayKey, saveEnabled]);

  useEffect(() => {
    setStoredItem(saveEnabledKey(), saveEnabled);
    if (!saveEnabled) {
      clearStoredByPrefix("jesus_prayer_count:");
      removeStoredItem(goalKey());
    }
  }, [saveEnabled]);

  useEffect(() => {
    if (!saveEnabled) return;
    setStoredItem(storageKeyForDay(dayKey), String(count), { ttlMs: COUNT_TTL_MS });
  }, [count, dayKey, saveEnabled]);

  // Shortcuts work only while focus is inside the counter card, so a stray key elsewhere never changes the count.
  function onCardKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (isInteractiveTarget(e.target)) return;
    if (e.key === "+" || e.key === "=") knot();
    if (e.key === "-") setCount((c) => Math.max(0, c - 1));
  }

  // "Daily count" sits in the page head beside the favourite star (PrayerHub leaves a slot there), so the rope starts
  // higher on a phone. Without the slot it falls back to the top of the card.
  const dailyCount = (
    <Dialog open={ruleOpen} onOpenChange={setRuleOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          Daily count
        </Button>
      </DialogTrigger>
      <DialogContent className={css.dialog}>
        {/* The number field sits above the note, high in the sheet, so a phone keyboard does not cover it. */}
        <DialogHeader>
          <DialogTitle>Daily count</DialogTitle>
        </DialogHeader>
        <div className={css.ruleForm}>
          <Input
            value={goalDraft}
            onChange={(e) => setGoalDraft(e.target.value)}
            onFocus={(e) => {
              const field = e.currentTarget;
              window.setTimeout(() => field.scrollIntoView({ block: "center" }), 300);
            }}
            inputMode="numeric"
            aria-label="Prayers each day"
            placeholder="No set number"
            className={css.ruleInput}
          />
          <Button
            onClick={() => {
              // An empty field removes the number and goes back to the count alone.
              const n = Number(goalDraft);
              const g = n > 0 ? Math.min(10000, Math.round(n)) : 0;
              setGoal(g);
              if (saveEnabled) {
                if (g) setStoredItem(goalKey(), String(g));
                else removeStoredItem(goalKey());
              }
              setGoalDraft(g ? String(g) : "");
              setRuleOpen(false);
            }}
          >
            Save
          </Button>
        </div>
        <DialogDescription>
          Ask your spiritual father or priest how many to pray, and keep a number you can hold every day. The
          count helps attention. There is nothing to make up after a missed day.
        </DialogDescription>
      </DialogContent>
    </Dialog>
  );

  return (
    <div className={css.page}>
      {headSlot ? createPortal(dailyCount, headSlot) : null}
      <Card className={css.card} onKeyDown={onCardKeyDown}>
        {headSlot ? null : <div className={css.top}>{dailyCount}</div>}

        <div className={css.body}>
          <div className={css.counter}>
            <SlidingToggle
              label="How to count"
              options={[
                { id: "ring", label: "Whole rope" },
                { id: "rope", label: "Pull the rope" },
              ]}
              value={view}
              onChange={(next) => {
                setView(next);
                setStoredItem(VIEW_KEY, next);
              }}
            />
            {view === "ring" ? (
              <PrayerRopeLoop
                count={count}
                goal={goal}
                markerEvery={pulseEvery}
                onTap={knot}
                className={goal ? undefined : css.noGoal}
              />
            ) : (
              <>
                <p className={css.count}>{count}</p>
                <RopeTrack count={count} every={pulseEvery} onKnot={knot} locked={waiting} stopAtMarker={markerPause} />
              </>
            )}
            {waiting ? <HoldToContinue onDone={() => setHeldMarker(count)} /> : null}
            <p className={`scripture-text ${css.prayer}`}>{jesus[0]}</p>
            <ListenButton name="The Jesus Prayer" lines={jesus} placement="none" />
            {goal ? (
              <p className={css.left} aria-live="polite">
                {count >= goal ? "Today's rule is prayed. Glory to God." : `${goal - count} left in today's rule`}
              </p>
            ) : (
              <>
                <p className={css.left}>Pray slowly, with attention. Ask your spiritual father how many.</p>
                <p className="sr-only" aria-live="polite">
                  {count}
                </p>
              </>
            )}
          </div>

          <div className={css.pair}>
            <Button
              onClick={() => setCount((c) => Math.max(0, c - 1))}
              disabled={count === 0}
              aria-label="Take back one prayer"
              variant="outline"
              className={classes(css.big, css.outlined)}
            >
              −1
            </Button>
            <Button
              onClick={knot}
              disabled={waiting}
              aria-label="Count one prayer"
              variant="outline"
              className={classes(css.big, css.outlined)}
            >
              +1
            </Button>
          </div>

          <div className={css.pair}>
            <Button
              type="button"
              variant="outline"
              className={classes(css.big, css.outlined)}
              onClick={() => setDark(true)}
            >
              Pray in the dark
            </Button>
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  className={classes(css.big, css.quiet)}
                >
                  Rope settings
                </Button>
              </DialogTrigger>
              <DialogContent className={css.settings}>
                <DialogHeader>
                  <DialogTitle>Rope settings</DialogTitle>
                  <DialogDescription>
                    {vibrates
                      ? "In the dark the screen goes fully black. Tap anywhere for each knot and feel a firm pulse at every marker. Hold for a second to leave."
                      : "In the dark the screen goes fully black. Tap anywhere for each knot and hear two soft taps at every marker. Hold for a second to leave."}
                  </DialogDescription>
                </DialogHeader>
                <div className={css.settingsList}>
                  <div className={classes(css.setting, css.pulseRow)}>
                    <span id="pulse-label" className={css.settingName}>
                      Marker every
                    </span>
                    <ToggleGroup
                      type="single"
                      value={String(pulseEvery)}
                      onValueChange={(value) => {
                        if (!value) return;
                        setPulseEvery(Number(value));
                        setStoredItem(PULSE_KEY, value);
                      }}
                      aria-labelledby="pulse-label"
                      className={css.pulses}
                    >
                      {PULSE_OPTIONS.map((option) => (
                        <ToggleGroupItem
                          key={option}
                          value={String(option)}
                          className={css.pulse}
                        >
                          {option}
                        </ToggleGroupItem>
                      ))}
                    </ToggleGroup>
                  </div>
                  <label className={classes(css.setting, css.switchRow)}>
                    <span className={css.settingText}>
                      <span className={css.settingLabel}>Pause at each marker</span>
                      <span className={classes(css.settingHelp, css.settingHelpSmall)}>
                        At every marker bead, hold the cross for one breath before the count goes on.
                      </span>
                    </span>
                    <Switch
                      aria-label="Pause at each marker"
                      checked={markerPause}
                      onCheckedChange={(on) => {
                        setMarkerPause(on);
                        setStoredItem(MARKER_PAUSE_KEY, on);
                      }}
                    />
                  </label>

                  <label className={classes(css.setting, css.switchRow)}>
                    <span className={css.settingText}>
                      <span className={css.settingLabel}>Click for each knot</span>
                      <span className={classes(css.settingHelp, css.settingHelpBody)}>
                        A soft wooden click with each knot and a deeper one at each marker. For phones that cannot
                        vibrate here, like iPhone. Keep the sound low.
                      </span>
                    </span>
                    <Switch
                      aria-label="Click for each knot"
                      checked={clickOn}
                      onCheckedChange={(on) => {
                        setClickOn(on);
                        setRopeClick(on);
                        if (on) knotHaptic();
                      }}
                    />
                  </label>

                  <label className={classes(css.setting, css.switchRow)}>
                    <span className={css.settingText}>
                      <span className={css.settingLabel}>Sound in the dark</span>
                      <span className={classes(css.settingHelp, css.settingHelpBody)}>
                        A soft tap for each knot and two at each marker while the screen is black. Keep the volume low.
                      </span>
                    </span>
                    <Switch
                      aria-label="Sound in the dark"
                      checked={darkSound}
                      onCheckedChange={(on) => {
                        setDarkSound(on);
                        setDarkClick(on);
                      }}
                    />
                  </label>

                  <div className={css.setting}>
                    <div className={css.rememberRow}>
                      <div>
                        <p className={css.rememberTitle}>Remember on this device</p>
                        <p className={css.rememberNote}>
                          Kept only on this device. Each day's count clears after 14 days.
                        </p>
                      </div>
                      <Switch
                        aria-label="Remember on this device"
                        checked={saveEnabled}
                        onCheckedChange={setSaveEnabled}
                      />
                    </div>
                    {saveEnabled ? (
                      <div className={css.clear}>
                        <Button
                          type="button"
                          variant="outline"
                          className={css.outlined}
                          onClick={() => {
                            const saved = snapshotStored(["jesus_prayer_count:"], [goalKey()]);
                            const before = { count, goal };
                            clearStoredByPrefix("jesus_prayer_count:");
                            removeStoredItem(goalKey());
                            setCount(0);
                            setGoal(0);
                            setGoalDraft("");
                            toastUndo("Saved counts and your rule number were cleared.", () => {
                              restoreStoredSnapshot(saved);
                              setCount(before.count);
                              setGoal(before.goal);
                              setGoalDraft(before.goal ? String(before.goal) : "");
                            });
                          }}
                        >
                          Clear saved counts
                        </Button>
                      </div>
                    ) : null}
                  </div>
                  <div className={classes(css.pair, css.tens)}>
                    <Button
                      onClick={() => setCount((c) => Math.max(0, c - 10))}
                      variant="outline"
                      className={classes(css.big, css.outlined)}
                    >
                      −10
                    </Button>
                    <Button
                      onClick={() => {
                        buzzFor(countRef.current + 10, 10);
                        countRef.current += 10;
                        setCount((c) => c + 10);
                      }}
                      variant="outline"
                      className={classes(css.big, css.outlined)}
                    >
                      +10
                    </Button>
                  </div>
                  <Button
                    onClick={() => {
                      const before = count;
                      setCount(0);
                      if (before > 0) toastUndo("Today's count was reset.", () => setCount(before));
                    }}
                    variant="ghost"
                    className={classes(css.reset, css.quiet)}
                  >
                    Reset for today
                  </Button>

                  <a
                    href="https://www.oca.org/orthodoxy/the-orthodox-faith/spirituality/prayer-fasting-and-almsgiving/the-jesus-prayer"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={css.link}
                  >
                    About the Jesus Prayer<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </Card>

      {dark ? <DarkPrayerRope count={count} every={pulseEvery} goal={goal} onKnot={addKnot} onClose={closeDark} /> : null}
    </div>
  );
}
