import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, Stop, Volume } from "@/components/icons";
import { DarkPrayerRope } from "@/components/app/DarkPrayerRope";
import { RosaryBeads } from "@/components/app/RosaryBeads";
import { isRosaryMarker, rosaryUnits } from "@/lib/rosaryBeads";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { angelus, marianAntiphonNarration, mysterySets, reginaCaeli, rosaryNarration, rosarySteps, type MysterySetId } from "@/content/rosary";
import { addDays, dateOnly, orthodoxPascha } from "@/lib/fastingSeasons";
import { clipUrl, useReader } from "@/lib/narration";
import { spokenText } from "@/lib/narrationText";
import { canPlayItems, startNarration, stopReadAloud, useReadAloud, type ReadAloudPart } from "@/lib/readAloud";
import { dayKey, mysteryDays, mysterySetForDay, useRosaryPattern, type RosaryPattern } from "@/lib/rosarySchedule";
import { canVibrate, knotHaptic, markerHaptic } from "@/lib/haptics";
import { darkClickOn, setDarkClick } from "@/lib/ropeSound";
import { Switch } from "@/components/ui/switch";
import { useSettings } from "@/hooks/useSettings";
import { getTradition, isEasternCatholic } from "@/lib/tradition";
import { classes } from "@/lib/classes";
import css from "./RosaryGuide.module.css";

/** From Pascha through Pentecost the Regina Caeli is said in place of the Angelus. */
function isPaschaltide(date: Date) {
  const today = dateOnly(date);
  const pascha = orthodoxPascha(today.getFullYear());
  return today >= pascha && today <= addDays(pascha, 49);
}

// Who prays the Rosary differs by church, so the note under the title follows the tradition chosen in Settings.
function RiteNote() {
  const { settings } = useSettings();
  const easternCatholic = isEasternCatholic(getTradition(settings));
  return (
    <p className={css.riteNote}>
      {easternCatholic
        ? "A Latin devotion that many Eastern Catholics also pray. Follow your parish."
        : "Prayed in Western Rite Orthodox parishes, with the fifteen traditional mysteries. Follow your parish."}
    </p>
  );
}

/** One recording per clip, in this reader's voice where it has been recorded. */
function listen(reader: ReturnType<typeof useReader>[0], clips: string[][]): ReadAloudPart[] {
  return clips.map((lines) => ({ text: spokenText(lines), audio: clipUrl(reader, lines) }));
}

const PATTERNS: Array<{ id: RosaryPattern; label: string }> = [
  { id: "traditional", label: "Traditional (15)" },
  { id: "luminous", label: "With Luminous (20)" },
];

function RosaryCounter() {
  const [pattern, setPattern] = useRosaryPattern();
  const [setId, setSetId] = useState<MysterySetId>(() => mysterySetForDay(new Date(), pattern));
  const steps = useMemo(() => rosarySteps(setId), [setId]);
  const [stepIndex, setStepIndex] = useState(0);
  const [bead, setBead] = useState(0);
  const reading = useReadAloud();
  const [reader] = useReader();
  const narration = useMemo(() => listen(reader, rosaryNarration(setId)), [reader, setId]);
  const units = useMemo(() => rosaryUnits(steps), [steps]);
  const [dark, setDark] = useState(false);
  const vibrates = canVibrate();
  const [darkSound, setDarkSound] = useState(() => darkClickOn(vibrates));
  // Read by screen readers: the step after Previous, and the end of the Rosary. It stays mounted so the end is heard.
  const [announcement, setAnnouncement] = useState("");
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const finishedRef = useRef<HTMLDivElement>(null);
  // Set by the Next button when it moves to a new prayer, so the new prayer's heading is brought into view and focused.
  const followStep = useRef(false);

  const finished = stepIndex >= steps.length;
  const step = steps[Math.min(stepIndex, steps.length - 1)];
  const totalBeads = steps.reduce((sum, item) => sum + item.repeat, 0);
  const done = steps.slice(0, stepIndex).reduce((sum, item) => sum + item.repeat, 0) + bead;
  const title = `Rosary: ${mysterySets[setId].label}`;
  const visibleSets = (Object.keys(mysterySets) as MysterySetId[]).filter((id) => id !== "luminous" || pattern === "luminous");

  // Follow the calendar: when the day changes (the app left open past midnight, or reopened the next day), switch to
  // that day's mysteries, unless a Rosary is under way.
  const shownDay = useRef(dayKey());
  const notStarted = stepIndex === 0 && bead === 0;
  useEffect(() => {
    function check() {
      const today = dayKey();
      if (today === shownDay.current || !notStarted) return;
      shownDay.current = today;
      setSetId(mysterySetForDay(new Date(), pattern));
    }
    const timer = window.setInterval(check, 60_000);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
    };
  }, [notStarted, pattern]);

  function choosePattern(next: RosaryPattern) {
    setPattern(next);
    if (notStarted) setSetId(mysterySetForDay(new Date(), next));
  }

  function restart(next: MysterySetId = setId) {
    setSetId(next);
    setStepIndex(0);
    setBead(0);
    setAnnouncement("");
  }

  function advance(fromNext = false) {
    if (finished) return;
    const arriving = done + 1;
    if (arriving >= units.length || isRosaryMarker(units[arriving])) markerHaptic();
    else knotHaptic();
    if (bead + 1 < step.repeat) {
      setBead(bead + 1);
      return;
    }
    followStep.current = fromNext;
    setStepIndex(stepIndex + 1);
    setBead(0);
    if (stepIndex + 1 >= steps.length) {
      setDark(false);
      setAnnouncement(`Amen. You have prayed the ${mysterySets[setId].label}.`);
    }
  }

  // After Next opens a new prayer, its heading goes to the top of the screen (the Next bar stays at the foot) and takes
  // focus, so the prayer is read from its first line. At the end, focus goes to the closing words.
  useEffect(() => {
    if (finished) {
      finishedRef.current?.focus({ preventScroll: true });
      finishedRef.current?.scrollIntoView({ block: "nearest" });
      return;
    }
    if (!followStep.current) return;
    followStep.current = false;
    const heading = stepHeadingRef.current;
    if (!heading) return;
    heading.focus({ preventScroll: true });
    const top = heading.getBoundingClientRect().top;
    const nextTop = nextRef.current?.getBoundingClientRect().top ?? 0;
    // scroll-padding on the page keeps the heading clear of the top bar.
    if (top < 80 || nextTop > window.innerHeight) heading.scrollIntoView({ block: "start" });
  }, [stepIndex, finished]);

  // The dark screen keeps one handler for its whole life, so it always reaches the latest bead.
  const advanceRef = useRef(advance);
  advanceRef.current = advance;
  const darkKnot = useCallback(() => advanceRef.current(), []);
  const closeDark = useCallback(() => setDark(false), []);

  const decade = units.slice(0, done + 1).filter((kind) => kind === "large").length - 1;
  const beadLabel = finished
    ? "Amen"
    : step.repeat === 10
      ? `${bead + 1} of 10`
      : decade >= 1 && decade <= 5
        ? `Decade ${decade}`
        : "";

  function back() {
    if (bead > 0) {
      setBead(bead - 1);
      return;
    }
    if (stepIndex === 0) return;
    const previous = steps[stepIndex - 1];
    setStepIndex(stepIndex - 1);
    setBead(previous.repeat - 1);
    setAnnouncement(previous.title);
  }

  function readAll() {
    startNarration(title, narration);
  }

  return (
    <Card className={css.card}>
      <div className={css.header}>
        <div>
          <h2 className={css.title}>The Rosary</h2>
          <p className={css.lead}>
            {mysterySets[setId].label}, prayed on {mysteryDays(setId, pattern)}.
          </p>
        </div>
        {canPlayItems(narration) ? (
          reading.title === title ? (
            <Button type="button" variant="outline" size="sm" onClick={stopReadAloud}>
              <Stop /> Stop
            </Button>
          ) : (
            <Button type="button" variant="outline" size="sm" onClick={readAll} aria-label={`Listen to ${title}`}>
              <Volume /> Listen
            </Button>
          )
        ) : null}
      </div>

      <ToggleGroup
        type="single"
        value={setId}
        onValueChange={(value) => value && restart(value as MysterySetId)}
        aria-label="Mysteries"
        className={css.sets}
      >
        {visibleSets.map((id) => (
          <ToggleGroupItem
            key={id}
            value={id}
            className={classes(css.choice, css.setChoice)}
          >
            {mysterySets[id].label.replace(" Mysteries", "")}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <div className={css.patternRow}>
        <span id="rosary-pattern-label">Weekly pattern</span>
        <ToggleGroup
          type="single"
          value={pattern}
          onValueChange={(value) => value && choosePattern(value as RosaryPattern)}
          aria-labelledby="rosary-pattern-label"
          className={css.patterns}
        >
          {PATTERNS.map((item) => (
            <ToggleGroupItem
              key={item.id}
              value={item.id}
              className={classes(css.choice, css.patternChoice)}
            >
              {item.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <Separator className={css.separator} />

      <RosaryBeads units={units} current={finished ? totalBeads : done} label={beadLabel} onTap={() => advance()} />

      {finished ? (
        <div ref={finishedRef} tabIndex={-1} className={css.finished}>
          <p className={css.amen}>Amen.</p>
          <p className={css.finishedNote}>You have prayed the {mysterySets[setId].label}.</p>
          <Button type="button" variant="outline" className={css.again} onClick={() => restart()}>
            Pray again
          </Button>
        </div>
      ) : (
        <div className={css.praying}>
          <div>
            <h3 ref={stepHeadingRef} tabIndex={-1} className={css.stepTitle}>{step.title}</h3>
            {step.note ? <p className={css.stepNote}>{step.note}</p> : null}
          </div>

          <p className={classes("scripture-text", css.prayerText)}>{step.text}</p>

          <div className={css.controls}>
            <Button type="button" variant="outline" onClick={back} disabled={stepIndex === 0 && bead === 0} aria-label="Previous bead">
              <ChevronLeft />
            </Button>
            <Button ref={nextRef} type="button" className={`tap ${css.nextBead}`} onClick={() => advance(true)}>
              {step.repeat > 1 ? `Next bead (${bead + 1} of ${step.repeat})` : "Next"}
            </Button>
          </div>

          <div className={css.darkPanel}>
            <h3 className={css.darkTitle}>Pray in the dark</h3>
            <p className={css.darkLine}>
              {vibrates
                ? "The screen goes fully black. Tap anywhere for each bead, and feel a firm pulse after the tenth Hail Mary of every decade."
                : "The screen goes fully black. Tap anywhere for each bead. With sound on, you hear two soft taps after the tenth Hail Mary of every decade."}{" "}
              Hold for a second to leave. You pick up where you left off.
            </p>
            <label className={css.darkSound}>
              <span>
                <span className={css.darkSoundLabel}>Sound in the dark</span>
                <span className={css.darkSoundHelp}>A soft tap for each bead and two at each decade. Keep the volume low.</span>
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
            <Button type="button" variant="outline" className={css.darkButton} onClick={() => setDark(true)}>
              Begin in the dark
            </Button>
          </div>
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      {dark && !finished ? (
        <DarkPrayerRope
          count={done}
          every={10}
          onKnot={darkKnot}
          onClose={closeDark}
          haptics={false}
          name="Rosary"
          unit="beads"
          shownLabel={beadLabel || step.title}
          footer={vibrates ? "A firm pulse after each decade" : darkSound ? "Two soft taps after each decade" : "Sound is off"}
        />
      ) : null}
    </Card>
  );
}

function AngelusCard() {
  const easter = isPaschaltide(new Date());
  const prayer = easter ? reginaCaeli : angelus;
  const name = easter ? "Regina Caeli" : "The Angelus";
  const reading = useReadAloud();
  const [reader] = useReader();
  const parts = listen(reader, [marianAntiphonNarration(prayer)]);

  return (
    <Card className={css.card}>
      <div className={css.header}>
        <div>
          <h2 className={css.title}>{name}</h2>
          <p className={css.lead}>
            {easter
              ? "From Pascha to Pentecost this is said in place of the Angelus."
              : "Traditionally prayed morning, noon and evening, remembering the Incarnation."}
          </p>
        </div>
        {canPlayItems(parts) ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => (reading.title === name ? stopReadAloud() : startNarration(name, parts))}
            aria-label={reading.title === name ? undefined : `Listen to ${name}`}
          >
            {reading.title === name ? <Stop /> : <Volume />}
            {reading.title === name ? "Stop" : "Listen"}
          </Button>
        ) : null}
      </div>
      <Separator className={css.separator} />
      <div className={classes("scripture-text", css.antiphon)}>
        {prayer.lines.map((line, index) => (
          <p key={index} className={classes(line.startsWith("R.") && css.response, line.startsWith("Let us pray") && css.collect)}>
            {line}
          </p>
        ))}
      </div>
    </Card>
  );
}

// Pray > Rosary: Western Rite devotions to the Mother of God.
export function RosaryGuide() {
  return (
    <div className={css.page}>
      <RiteNote />
      <RosaryCounter />
      <AngelusCard />
    </div>
  );
}
