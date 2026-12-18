import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import * as Dialog from "@radix-ui/react-dialog";
import { useCurrentDay } from "@/hooks/useCurrentDay";
import { format } from "date-fns";
import { ChevronLeft, Close } from "@/components/icons";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { COMMEMORATIONS_CHANGED_EVENT, commemorationStep, getCommemorations } from "@/lib/commemorations";
import {
  clearPrayerResume,
  getPrayerResume,
  markPrayerComplete,
  savePrayerResume,
  useDailyRhythm,
} from "@/lib/dailyHabits";
import { canPlayItems, startNarration, stopReadAloud } from "@/lib/readAloud";
import { READERS, clipUrl, useReader } from "@/lib/narration";
import { AudioRing } from "@/components/app/AudioRing";
import { SilenceStep, isSilence, withSilence } from "@/components/app/SilenceStep";
import { addIntention } from "@/lib/dailyHabits";
import { lightLamp } from "@/lib/vigilLamps";
import { ruleDoneHaptic } from "@/lib/haptics";
import { setIsonEnabled, useIsonEnabled } from "@/lib/ison";
import { PrayerFinished } from "@/components/app/PrayerFinished";
import { spokenText } from "@/lib/narrationText";
import { LEARN_ID_BY_STEP_TITLE } from "@/content/prayersToLearn";
import { buildFlow, knownPrayerMode, recommendedTime, type PrayerTime, type PrayerMode, type ReaderPrefs } from "@/content/dailyPrayerSteps";
import { PrayerLines } from "@/components/app/PrayerLines";
import { SlidingToggle } from "@/components/app/SlidingToggle";
import { tileArt } from "@/components/app/SectionLauncher";
import { artAvoidingToday } from "@/lib/hourArt";
import { useSettings } from "@/hooks/useSettings";
import { useWakeLock } from "@/lib/wakeLock";
import type { Commemorations } from "@/lib/commemorations";
import { classes } from "@/lib/classes";
import { useMyPrayers, usePrayerCatalog, withAddedPrayers, type FlowStep } from "@/lib/myPrayers";
import css from "./DailyPrayerFlow.module.css";

const FLOW_PREFS_KEY = "daily_prayer_flow:prefs";

const DEFAULT_READER_PREFS: ReaderPrefs = {
  focus: false,
  largeText: false,
  night: false,
};

const prayerMeta: Record<PrayerTime, { label: string; hint: string }> = {
  morning: { label: "Morning", hint: "Offer the day to God before the noise begins." },
  evening: { label: "Evening", hint: "Give thanks for the day and ask forgiveness." },
  night: { label: "Night", hint: "Commit body and soul into God’s hands." },
};

// The icon for each hour, the same one its tile shows on Pray, so the session opens on the picture that was tapped.
const HOUR_ART: Record<PrayerTime, string> = { morning: "pantocrator", evening: "theotokos", night: "lamentation" };
const SLEEP_TIMER_MINUTES = [10, 20, 30] as const;
// Full-screen text sizes, 16 to 26 px; the third is the default.
const SESSION_TEXT_SIZES = ["1rem", "1.125rem", "1.25rem", "1.4375rem", "1.625rem"] as const;
const DEFAULT_TEXT_SIZE = 2;

type Intention = { id?: string; label: string } | null;

/** "Offer this prayer for": a name from the prayer list or a few words. compact: the one-line version in the session. */
function IntentionPicker({
  names,
  intention,
  setIntention,
  text,
  setText,
  compact = false,
}: {
  names: Commemorations;
  intention: Intention;
  setIntention: (next: Intention) => void;
  text: string;
  setText: (next: string) => void;
  compact?: boolean;
}) {
  const people = [...names.living, ...names.departed].slice(0, compact ? 4 : 8);
  // In the session the picker starts folded behind one text button, so the prayer itself shows on the first screen.
  const [open, setOpen] = useState(!compact);
  if (!open) {
    return (
      <div className={css.intentionCompact}>
        <Button type="button" variant="ghost" size="sm" className={css.offerToggle} onClick={() => setOpen(true)}>
          Offer for someone
        </Button>
      </div>
    );
  }
  return (
    <div className={classes(compact && css.intentionCompact)}>
      {compact ? <p className={css.muted}>Offer this prayer for someone, if you like.</p> : null}
      {people.length ? (
        <div className={classes(css.people, compact ? css.spacedTight : css.spaced)}>
          {people.map((entry) => (
            <Button
              key={entry.id}
              type="button"
              size="sm"
              variant={intention?.id === entry.id ? "default" : "outline"}
              aria-pressed={intention?.id === entry.id}
              className={css.person}
              onClick={() => setIntention(intention?.id === entry.id ? null : { id: entry.id, label: entry.name })}
            >
              {entry.name}
            </Button>
          ))}
        </div>
      ) : null}
      <form
        className={classes(css.intentionForm, compact ? css.spacedTight : css.spaced)}
        onSubmit={(event) => {
          event.preventDefault();
          const trimmed = text.trim().slice(0, 80);
          if (trimmed) setIntention({ label: trimmed });
        }}
      >
        <Input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="A name or a need"
          aria-label="Intention for this prayer"
          maxLength={80}
          className={css.intentionInput}
        />
        <Button type="submit" variant="outline" className={css.intentionOffer} disabled={!text.trim()}>
          Offer
        </Button>
      </form>
    </div>
  );
}

export function DailyPrayerFlow() {
  const [time, setTime] = useState<PrayerTime>(() => recommendedTime());
  const [mode, setMode] = useState<PrayerMode>("short");
  const [stepIndex, setStepIndex] = useState(0);
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [readerPrefs, setReaderPrefs] = useState<ReaderPrefs>(DEFAULT_READER_PREFS);
  const textSize = Math.min(SESSION_TEXT_SIZES.length - 1, Math.max(0, readerPrefs.textSize ?? DEFAULT_TEXT_SIZE));
  const [hydrated, setHydrated] = useState(false);
  const [immersive, setImmersive] = useState(false);
  // After the last step of full-screen prayer, a closing screen shows before the reader closes.
  const [finished, setFinished] = useState(false);
  const today = useCurrentDay();
  const [searchParams, setSearchParams] = useSearchParams();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const sessionTitleRef = useRef<HTMLHeadingElement>(null);
  const sessionRef = useRef<HTMLDivElement>(null);
  // The "prayed" note shown in the page once the prayer is finished; focus lands here, not on the last step's title.
  const doneRef = useRef<HTMLHeadingElement>(null);
  const closingAfterFinish = useRef(false);
  const focusNextStep = useRef(false);
  // The control that opened full-screen prayer, so focus can go back to it on closing.
  const immersiveOpener = useRef<HTMLElement | null>(null);
  function openImmersive() {
    immersiveOpener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setImmersive(true);
  }
  const rhythm = useDailyRhythm();
  const { settings } = useSettings();
  // The screen stays awake while the full-screen prayer is open.
  useWakeLock(immersive);
  // The hour's picture, never the same as the icon Today already shows.
  const artFor = (key: PrayerTime) => artAvoidingToday(HOUR_ART[key], today, settings.calendarMode);

  useEffect(() => {
    const saved = getStoredItem<{ time?: PrayerTime; mode?: PrayerMode; readerPrefs?: ReaderPrefs }>(FLOW_PREFS_KEY);
    if (saved?.time) setTime(saved.time);
    const savedMode = knownPrayerMode(saved?.mode);
    if (savedMode) setMode(savedMode);
    if (saved?.readerPrefs) setReaderPrefs({ ...DEFAULT_READER_PREFS, ...saved.readerPrefs });

    const resume = getPrayerResume();
    // "Begin" on Today and the Pray tiles link here with ?begin=morning|evening|night: open that prayer full screen.
    const begin = searchParams.get("begin");
    if (begin === "morning" || begin === "evening" || begin === "night") {
      setTime(begin);
      setStepIndex(0);
      setImmersive(true);
      const next = new URLSearchParams(searchParams);
      next.delete("begin");
      setSearchParams(next, { replace: true });
    } else if (resume) {
      setTime(resume.time);
      setMode(knownPrayerMode(resume.mode) ?? "short");
      setStepIndex(resume.stepIndex);
    }
    setHydrated(true);
    // Runs once on opening; the begin link is read and then removed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    setStoredItem(FLOW_PREFS_KEY, { time, mode, readerPrefs });
  }, [hydrated, mode, readerPrefs, time]);

  const [names, setNames] = useState(getCommemorations);
  useEffect(() => {
    const refresh = () => setNames(getCommemorations());
    window.addEventListener(COMMEMORATIONS_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(COMMEMORATIONS_CHANGED_EVENT, refresh);
  }, []);
  // Names from the Names tab are prayed just before the closing prayer.
  // Prayers the person added from elsewhere in the app join Short, Standard and Longer in their place in the order.
  const myPrayers = useMyPrayers();
  const catalog = usePrayerCatalog(myPrayers.length > 0);
  const steps = useMemo<FlowStep[]>(() => {
    const base = buildFlow(time, mode, { day: today, calendar: settings.calendarMode });
    const built = mode === "short" || mode === "standard" || mode === "long" ? withAddedPrayers(base, myPrayers, catalog, time) : base;
    const flow = mode === "standard" || mode === "long" ? withSilence(built) : built;
    const remember = commemorationStep(names);
    return remember ? [...flow.slice(0, -1), remember, flow[flow.length - 1]] : flow;
  }, [time, mode, names, today, settings.calendarMode, myPrayers, catalog]);
  const progressKey = `${format(today, "yyyy-MM-dd")}:${time}:${mode}`;
  // An intention for this prayer: a name from the prayer list (whose lamp is lit at the end) or a few words.
  const [intention, setIntention] = useState<Intention>(null);
  const [intentionText, setIntentionText] = useState("");
  const [silenceLeft, setSilenceLeft] = useState(0);
  const ison = useIsonEnabled();
  // The one-line explanation of the chant drone shows until it has been tried once.
  const [soundOpen, setSoundOpen] = useState(false);
  const soundButtonRef = useRef<HTMLButtonElement>(null);
  const [droneHintSeen, setDroneHintSeenState] = useState(() => getStoredItem<boolean>("reader:drone-hint-seen") === true);
  const setDroneHintSeen = (seen: boolean) => {
    setDroneHintSeenState(seen);
    if (seen) setStoredItem("reader:drone-hint-seen", true);
  };
  const done = completed[progressKey] ?? !!rhythm.today.prayers[time];
  const current = steps[Math.min(stepIndex, steps.length - 1)];
  const silent = isSilence(current);

  // After Back or Next, focus moves to the step's heading so a screen reader announces the new step. At the end it
  // moves to the result: the closing screen in full screen, or the "prayed" note in the page.
  useEffect(() => {
    if (!focusNextStep.current) return;
    if (immersive) {
      if (finished) focusFinishedTitle();
      else sessionTitleRef.current?.focus();
    } else if (done) doneRef.current?.focus();
    else headingRef.current?.focus();
    focusNextStep.current = false;
  }, [stepIndex, done, progressKey, immersive, finished]);

  function focusFinishedTitle() {
    const title = sessionRef.current?.querySelector<HTMLElement>("h2");
    if (!title) return;
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }

  // Read aloud while the full-screen view is open: the chosen reader's recording of the step, or the device voice.
  const [reader, setReader] = useReader();
  const stepAudio = clipUrl(reader, current.body);
  const canListen = canPlayItems([{ audio: stepAudio }]);
  const [readingAloud, setReadingAloud] = useState(false);
  // Listening carries the prayer along: when a step's reading ends, a short pause, then the next step reads.
  const goNextRef = useRef<() => void>(() => {});
  useEffect(() => {
    if (!readingAloud || !immersive || silent || finished) return;
    let pause = 0;
    startNarration(
      current.title,
      [{ text: stepAudio ? spokenText(current.body) : [current.title, ...current.body].join(". "), audio: stepAudio }],
      { onEnd: () => { pause = window.setTimeout(() => goNextRef.current(), 1200); } },
    );
    return () => {
      window.clearTimeout(pause);
      stopReadAloud();
    };
  }, [readingAloud, immersive, current, stepAudio, silent, finished]);
  useEffect(() => {
    if (!immersive) setReadingAloud(false);
  }, [immersive]);
  // A silence step, while listening, moves on by itself once its quiet has passed.
  const silenceCounted = useRef(false);
  useEffect(() => {
    silenceCounted.current = false;
  }, [stepIndex]);
  useEffect(() => {
    if (!silent) return;
    if (silenceLeft > 0) silenceCounted.current = true;
    else if (readingAloud && silenceCounted.current) {
      silenceCounted.current = false;
      goNextRef.current();
    }
  }, [silent, silenceLeft, readingAloud]);
  // Night prayers can stop reading after a while, for someone praying themselves to sleep.
  const [sleepMinutes, setSleepMinutes] = useState(0);
  useEffect(() => {
    if (!sleepMinutes) return;
    const timer = window.setTimeout(() => {
      stopReadAloud();
      setReadingAloud(false);
      setSleepMinutes(0);
    }, sleepMinutes * 60_000);
    return () => window.clearTimeout(timer);
  }, [sleepMinutes]);

  useEffect(() => {
    if (!hydrated || done) return;
    savePrayerResume({
      time,
      mode,
      stepIndex: Math.min(stepIndex, steps.length - 1),
      totalSteps: steps.length,
      title: current.title,
    });
  }, [current.title, done, hydrated, mode, stepIndex, steps.length, time]);

  function start(nextTime: PrayerTime) {
    setTime(nextTime);
    setStepIndex(0);
  }

  function goBack() {
    focusNextStep.current = true;
    setStepIndex((i) => Math.max(0, i - 1));
  }

  function goNext() {
    focusNextStep.current = true;
    if (stepIndex >= steps.length - 1) {
      ruleDoneHaptic();
      setCompleted((prev) => ({ ...prev, [progressKey]: true }));
      markPrayerComplete(time, mode);
      // The prayer was offered for someone: light their lamp, or keep the words among the intentions.
      if (intention?.id) lightLamp(intention.id);
      else if (intention) addIntention(intention.label);
      setIntention(null);
      setReadingAloud(false);
      if (immersive) {
        setFinished(true);
        closingAfterFinish.current = true;
      }
      return;
    }
    // Beginning the prayer opens the distraction-free view.
    if (stepIndex === 0 && !immersive) openImmersive();
    setStepIndex((i) => i + 1);
  }

  goNextRef.current = goNext;

  const nextDisabled = silent && silenceLeft > 0;
  // Shorter words in the session footer, where the play button sits between Back and Next.
  const sessionNextLabel = stepIndex >= steps.length - 1 ? "Amen" : "Next";
  // Once the prayer is said, the last step offers to begin again instead of marking it a second time.
  const prayAgain = done && stepIndex >= steps.length - 1;
  const nextLabel = prayAgain ? "Pray again" : stepIndex >= steps.length - 1 ? "Mark complete" : stepIndex === 0 ? "Begin prayer" : "Next";
  function startOver() {
    setStepIndex(0);
    clearPrayerResume();
  }
  const prayerName = mode === "watch" ? "Watch rule" : mode === "seraphim" ? "St. Seraphim's rule" : `${prayerMeta[time].label} prayers`;

  return (
    <div className={css.page}>
      <Card className={css.card}>
        <div className={css.hours}>
          {(Object.keys(prayerMeta) as PrayerTime[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={time === key}
              className={classes("tap", css.hour)}
              onClick={() => start(key)}
            >
              {/* The same picture as the hour's tile on Pray and at the head of the prayer. */}
              <span className={css.hourInner}>
                <img
                  src={tileArt(artFor(key))}
                  alt=""
                  loading="lazy"
                  className={classes("icon-panel", css.hourArt)}
                />
                <span className={css.hourText}>
                  <span className={css.hourLabel}>{prayerMeta[key].label}</span>
                  <span className={css.hourHint}>
                    {prayerMeta[key].hint}
                  </span>
                </span>
              </span>
            </button>
          ))}
        </div>

        <h2 className="sr-only">Prayer options</h2>
        <Accordion type="single" collapsible className={css.options}>
          <AccordionItem value="options" className={css.optionsItem}>
            <AccordionTrigger className={css.optionsTrigger}>
              <span>
                Length and reading options
                <span className={css.optionsMode}>
                  {mode === "watch" ? "Watch rule" : mode === "seraphim" ? "St. Seraphim" : mode === "long" ? "Longer" : mode === "standard" ? "Standard" : "Short"}
                </span>
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <div className={css.lengthRow}>
                <div>
                  <p className={css.strong}>Length</p>
                  <p className={classes(css.muted, css.lengthNote)}>
                    The Watch rule takes about a minute. St. Seraphim's rule suits shifts and deployments. Short, Standard and Longer
                    are for busy days, ordinary days and days with more room.
                  </p>
                </div>
                <SlidingToggle
                  label="Length"
                  options={[
                    { id: "watch" as PrayerMode, label: "Watch (1 min)" },
                    { id: "seraphim" as PrayerMode, label: "St. Seraphim" },
                    { id: "short" as PrayerMode, label: "Short" },
                    { id: "standard" as PrayerMode, label: "Standard" },
                    { id: "long" as PrayerMode, label: "Longer" },
                  ]}
                  value={mode}
                  onChange={(value) => {
                    setMode(value);
                    setStepIndex(0);
                  }}
                />
              </div>

              <div className={css.switches}>
                <label className={css.switchRow}>
                  <span className={css.switchLabel}>Focus</span>
                  <Switch
                    aria-label="Focus prayer reading"
                    checked={readerPrefs.focus}
                    onCheckedChange={(checked) => setReaderPrefs((p) => ({ ...p, focus: checked }))}
                  />
                </label>
                <label className={css.switchRow}>
                  <span className={css.switchLabel}>Large text</span>
                  <Switch
                    aria-label="Large prayer text"
                    checked={readerPrefs.largeText}
                    onCheckedChange={(checked) => setReaderPrefs((p) => ({ ...p, largeText: checked }))}
                  />
                </label>
                <label className={css.switchRow}>
                  <span className={css.switchLabel}>Night</span>
                  <Switch
                    aria-label="Night prayer reading"
                    checked={readerPrefs.night}
                    onCheckedChange={(checked) => setReaderPrefs((p) => ({ ...p, night: checked }))}
                  />
                </label>
              </div>
              <p className={classes(css.muted, css.addedLink)}>
                {myPrayers.length ? "Prayers you added are said in their place at Short, Standard and Longer. " : "Add prayers from anywhere in the app to these prayers. "}
                <Link to="/me?tab=rule#my-prayers" className={css.settingsLink}>
                  {myPrayers.length ? "See my added prayers" : "Add a prayer"}
                </Link>
              </p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </Card>

      {done ? (
        <Card className={css.card}>
          <h3 ref={doneRef} tabIndex={-1} className={css.doneTitle}>{prayerName} prayed today</h3>
          <p className={css.muted}>Glory to God. You can put the phone down.</p>
          <div className={css.doneActions}>
            <Button asChild variant="ghost">
              <Link to="/today">Back to Today</Link>
            </Button>
          </div>
        </Card>
      ) : null}

      {stepIndex === 0 && !done ? (
        <Card className={css.card}>
          <h3 className={css.offerTitle}>Offer this prayer for</h3>
          <IntentionPicker names={names} intention={intention} setIntention={setIntention} text={intentionText} setText={setIntentionText} />
          {intention ? (
            <p className={classes("rubric", css.intentionNote)}>
              For {intention.label}
              {intention.id ? ". Their lamp is lit when you finish." : "."}
            </p>
          ) : null}
        </Card>
      ) : null}

      <Card className={css.card}>
        <div className={css.stepHeader}>
          <div>
            <h3 ref={headingRef} tabIndex={-1} aria-label={`${done ? "Prayer complete. " : ""}Step ${stepIndex + 1} of ${steps.length}: ${current.title}`} className={css.stepTitle}>{current.title}</h3>
            <p className={css.stepCount}>Step {stepIndex + 1} of {steps.length}</p>
            {current.added ? <p className={css.addedNote}>Added by you</p> : null}
          </div>
          <div className={css.stepTools}>
            {done ? (
              <span className={css.complete}>
                <span>Complete</span>
              </span>
            ) : null}
            <Button type="button" variant="outline" size="sm" onClick={openImmersive}>
              Full screen
            </Button>
            {LEARN_ID_BY_STEP_TITLE[current.title] ? (
              <Button asChild variant="ghost" size="sm">
                <Link to={`/learn?tab=byheart&prayer=${LEARN_ID_BY_STEP_TITLE[current.title]}`}>Learn by heart</Link>
              </Button>
            ) : null}
          </div>
        </div>

        <div
          className={classes(css.reader, readerPrefs.night ? css.readerNight : readerPrefs.focus && css.readerFocus)}
        >
          {silent ? (
            <SilenceStep key={`${progressKey}:${stepIndex}`} onRemaining={setSilenceLeft} />
          ) : (
            <div className={classes("scripture-text", readerPrefs.largeText ? css.linesLarge : css.lines)}>
              <PrayerLines lines={current.body} />
            </div>
          )}
        </div>

        <div className={css.controls}>
          <div className={css.controlsMain}>
            <Button type="button" variant="outline" className={css.tallButton} onClick={goBack} disabled={stepIndex === 0}>
              Back
            </Button>
            <Button type="button" className={css.next} onClick={prayAgain ? startOver : goNext} disabled={nextDisabled}>
              {nextLabel}
            </Button>
            {nextDisabled ? (
              <Button type="button" variant="ghost" className={css.tallButton} onClick={() => setSilenceLeft(0)}>
                Skip the silence
              </Button>
            ) : null}
          </div>
          {prayAgain || stepIndex === 0 ? null : (
            <Button type="button" variant="ghost" onClick={startOver}>
              Start over
            </Button>
          )}
        </div>
      </Card>

      <p className={css.muted}>
        Prayer reminders are in{" "}
        <Link
          to="/settings#prayer-reminders"
          className={css.settingsLink}
        >
          Settings
        </Link>
        .
      </p>

      {/* Distraction-free prayer: one step at a time, large text, app menus hidden. */}
      <Dialog.Root
        open={immersive}
        onOpenChange={(open) => {
          setImmersive(open);
          if (!open) setFinished(false);
        }}
      >
        <Dialog.Portal>
          <Dialog.Content
            aria-describedby={undefined}
            // Focus the prayer's heading on opening, so no focus ring sits on the close button.
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              sessionTitleRef.current?.focus();
            }}
            // Radix has no trigger to return to, so send focus back to the button that opened it, or to the step heading.
            // Once the prayer is finished, focus goes to the "prayed" note instead.
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              const opener = immersiveOpener.current;
              immersiveOpener.current = null;
              const afterFinish = closingAfterFinish.current;
              closingAfterFinish.current = false;
              if (afterFinish && doneRef.current) doneRef.current.focus();
              else if (opener?.isConnected) opener.focus();
              else headingRef.current?.focus();
            }}
            // Escape closes the Sound panel first, if it is open, and only then the whole prayer.
            onEscapeKeyDown={(event) => {
              if (!soundOpen) return;
              event.preventDefault();
              setSoundOpen(false);
              soundButtonRef.current?.focus();
            }}
            ref={sessionRef}
            className={classes(css.session, readerPrefs.night && css.sessionNight, readerPrefs.redLight && css.sessionRed)}
            style={{ "--session-text": SESSION_TEXT_SIZES[textSize] } as React.CSSProperties}
          >
            {finished ? (
              <PrayerFinished
                time={time}
                prayerName={mode === "watch" ? "Watch rule" : mode === "seraphim" ? "rule of St. Seraphim" : `${prayerMeta[time].label.toLowerCase()} prayers`}
                onDone={() => {
                  setImmersive(false);
                  setFinished(false);
                }}
              />
            ) : (
            <>
            {/* Only what the prayer needs: a way out, how far along, and the sound choices folded behind one button. */}
            <header className={css.sessionHeader}>
              <Dialog.Close asChild>
                <Button type="button" variant="ghost" size="icon" className={css.close}>
                  <Close />
                  <span className="sr-only">Close full-screen prayer</span>
                </Button>
              </Dialog.Close>
              <p className={css.sessionCount}>
                {prayerName}, {stepIndex + 1} of {steps.length}
              </p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-expanded={soundOpen}
                aria-controls="reader-sound"
                ref={soundButtonRef}
                className={css.soundButton}
                onClick={() => setSoundOpen((open) => !open)}
              >
                Sound
              </Button>
            </header>
            {soundOpen ? (
              <div id="reader-sound" className={classes(css.column, css.sound)}>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-pressed={ison}
                  className={classes(css.soundOption, css.drone, ison && css.soundOptionOn)}
                  onClick={() => {
                    setIsonEnabled(!ison);
                    setDroneHintSeen(true);
                  }}
                >
                  {ison ? "Chant drone on" : "Chant drone off"}
                </Button>
                <select
                  aria-label="Voice reading aloud"
                  value={reader}
                  onChange={(event) => setReader(event.target.value as typeof reader)}
                  className={css.voice}
                >
                  {READERS.map((item) => (
                    <option key={item.id} value={item.id} className={css.voiceOption}>{item.id === "device" ? "Device" : item.name}</option>
                  ))}
                </select>
                {time === "night" ? (
                  <div role="group" aria-label="Sleep timer" className={css.sleepTimer}>
                    <span className={css.sleepLabel}>Stop reading after</span>
                    {SLEEP_TIMER_MINUTES.map((minutes) => (
                      <Button
                        key={minutes}
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-pressed={sleepMinutes === minutes}
                        className={classes(css.soundOption, css.minutes, sleepMinutes === minutes && css.soundOptionOn)}
                        onClick={() => setSleepMinutes(sleepMinutes === minutes ? 0 : minutes)}
                      >
                        {minutes} min
                      </Button>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className={css.sessionScroll}>
              {/* The hour's icon at the head of the prayer, uncovered, with a keyline. */}
              {readerPrefs.redLight ? null : (
                <div aria-hidden className={classes("icon-panel", css.column, css.sessionArt)}>
                  <img src={tileArt(artFor(time))} alt="" className={css.sessionArtImage} />
                </div>
              )}
              <div className={css.sessionBody}>
                {intention ? <p className={classes("rubric", css.sessionFor)}>For {intention.label}</p> : null}
                <Dialog.Title ref={sessionTitleRef} tabIndex={-1} className={css.sessionTitle}>{current.title}</Dialog.Title>
                {current.added ? <p className={css.addedNote}>Added by you</p> : null}
                {stepIndex === 0 && !intention ? (
                  <IntentionPicker compact names={names} intention={intention} setIntention={setIntention} text={intentionText} setText={setIntentionText} />
                ) : null}
                {silent ? (
                  <SilenceStep key={`${progressKey}:${stepIndex}`} onRemaining={setSilenceLeft} />
                ) : (
                  <div className={classes("scripture-text", css.sessionLines)}>
                    <PrayerLines lines={current.body} />
                  </div>
                )}
              </div>
            </div>

            <footer className={css.sessionFooter}>
              {/* Text size and red light under the thumb, so neither means reaching for the top of the screen. */}
              <div role="group" aria-label="Reading" className={css.sessionTools}>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className={classes(css.sizeButton, css.sizeSmaller)}
                  disabled={textSize === 0}
                  onClick={() => setReaderPrefs((p) => ({ ...p, textSize: Math.max(0, textSize - 1) }))}
                >
                  <span aria-hidden>A</span>
                  <span className="sr-only">Smaller text</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className={classes(css.sizeButton, css.sizeLarger)}
                  disabled={textSize === SESSION_TEXT_SIZES.length - 1}
                  onClick={() => setReaderPrefs((p) => ({ ...p, textSize: Math.min(SESSION_TEXT_SIZES.length - 1, textSize + 1) }))}
                >
                  <span aria-hidden>A</span>
                  <span className="sr-only">Larger text</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-pressed={!!readerPrefs.redLight}
                  className={classes(css.redLightButton, readerPrefs.redLight && css.soundOptionOn)}
                  onClick={() => setReaderPrefs((p) => ({ ...p, redLight: !p.redLight }))}
                >
                  Red light
                </Button>
              </div>
              {/* Listening leads: the play button sits in the middle, large, with Back and Next on either side. */}
              <div className={css.sessionControls}>
                <Button type="button" variant="ghost" size="icon" className={css.sessionBack} onClick={goBack} disabled={stepIndex === 0}>
                  <ChevronLeft />
                  <span className="sr-only">Back</span>
                </Button>
                {/* Read aloud is the second choice; the one red button moves the prayer on. */}
                {canListen ? (
                  <AudioRing large on={readingAloud} onToggle={() => setReadingAloud((on) => !on)} className={css.sessionListen} />
                ) : (
                  <span aria-hidden />
                )}
                <Button
                  type="button"
                  className={css.sessionNext}
                  onClick={() => (nextDisabled ? setSilenceLeft(0) : goNext())}
                >
                  {nextDisabled ? `Skip (${silenceLeft})` : sessionNextLabel}
                </Button>
              </div>
            </footer>
            </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
