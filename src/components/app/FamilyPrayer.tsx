import { useState } from "react";
import { Link } from "react-router";
import { Stop, Volume } from "@/components/icons";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CHILD_PRAYERS, EVENING_PRAYER, PARENT_NOTES, SAINT_STORIES, ST_TIKHON } from "@/content/familyPrayer";
import { classes } from "@/lib/classes";
import { canPlayItems, startNarration, stopReadAloud, useReadAloud } from "@/lib/readAloud";
import { clipUrl, useReader } from "@/lib/narration";
import { spokenText } from "@/lib/narrationText";
import css from "./FamilyPrayer.module.css";
import { AddToMyPrayers } from "@/components/app/AddToMyPrayers";
import { ListenButton } from "@/components/app/ListenButton";
import { findPrayerToLearn } from "@/content/prayersToLearn";
import { familyTitle } from "@/lib/myPrayers";
import { FAMILY_FITS, placementKey } from "@/lib/prayerPlacement";

type Part = "tonight" | "learn" | "stories" | "parents";

const PARTS: { id: Part; label: string }[] = [
  { id: "tonight", label: "Pray tonight" },
  { id: "learn", label: "Prayers to learn" },
  { id: "stories", label: "Saint stories" },
  { id: "parents", label: "For parents" },
];

// Prayer for the whole family: a short evening prayer, prayers children can learn, saint stories, notes for parents.
export function FamilyPrayer() {
  const [part, setPart] = useState<Part>("tonight");

  return (
    <div className={css.page}>
      <Card className={css.card}>
        <p className={css.intro}>
          The home is a little church. A few minutes before the icons each evening, with simple prayers your children can say with you, is how faith is passed on.
        </p>
        <div role="group" aria-label="Family sections" className={css.parts}>
          {PARTS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={part === id}
              onClick={() => setPart(id)}
              className={css.part}
            >
              {label}
            </button>
          ))}
        </div>
      </Card>

      {part === "tonight" ? <TonightPrayer /> : null}
      {part === "learn" ? <PrayersToLearn /> : null}
      {part === "stories" ? <SaintStories /> : null}
      {part === "parents" ? <ParentNotes /> : null}
    </div>
  );
}

// The words of each step said in order, a step at a time, as the daily prayers play the same step when it is added.
const TONIGHT_SPOKEN = EVENING_PRAYER.flatMap((step) => (step.say ? [step.say.split(/\n+/).filter(Boolean)] : []));

// A child's prayer by the name Learn by heart gives it, or by its own words when it is short.
function childPrayerName(prayer: (typeof CHILD_PRAYERS)[number]) {
  return findPrayerToLearn(prayer.learnId)?.title ?? prayer.text;
}

function TonightPrayer() {
  return (
    <Card className={css.card}>
      <h3 className={css.cardTitle}>Evening prayer together, about 5 minutes</h3>
      <ListenButton name="Evening prayer together" sequence={TONIGHT_SPOKEN} />
      <ol className={css.steps}>
        {EVENING_PRAYER.map((step, index) => (
          <li key={step.title} className={css.step}>
            <span aria-hidden className={`numeral ${css.stepNumber}`}>
              {index + 1}
            </span>
            <div>
              <p className={css.stepTitle}>{step.title}</p>
              <p className={css.stepWho}>{step.who}</p>
              {step.note ? <p className={css.stepNote}>{step.note}</p> : null}
              {step.say ? <p className={`scripture-text ${css.stepSay}`}>{step.say}</p> : null}
              {FAMILY_FITS[placementKey(step.title)] ? (
                <AddToMyPrayers
                  prayer={{ id: `family:${placementKey(step.title)}`, title: familyTitle(step.title), fit: FAMILY_FITS[placementKey(step.title)] }}
                  className={css.addToPrayers}
                />
              ) : null}
            </div>
          </li>
        ))}
      </ol>
      <p className={css.source}>
        The prayer for the family is from {ST_TIKHON}; the blessing is Numbers 6:24–26.
      </p>
    </Card>
  );
}

function PrayersToLearn() {
  return (
    <Card className={css.card}>
      <h3 className={css.cardTitle}>Short prayers children can learn</h3>
      <p className={css.cardLead}>
        Learn one at a time. Say it together until your child can say it alone. Older children can practice the longer ones, and the Creed and Our Father, in{" "}
        <Link to="/learn?tab=byheart" className={css.link}>Learn by heart</Link>.
      </p>
      <ul className={css.prayerList}>
        {CHILD_PRAYERS.map((prayer) => (
          <li key={prayer.text} className={css.prayer}>
            <p className={`scripture-text ${css.prayerText}`}>{prayer.text}</p>
            {/* A prayer with a blank for the child's own saint is not read aloud. */}
            {prayer.text.includes("(") ? null : <ListenButton name={childPrayerName(prayer)} lines={[prayer.text]} />}
            <p className={css.prayerMeta}>{prayer.when}</p>
            {prayer.source ? <p className={css.prayerMeta}>From {prayer.source}</p> : null}
            {prayer.learnId ? (
              <Link to={`/learn?tab=byheart&prayer=${prayer.learnId}`} className={classes(css.link, css.practice)}>
                Practice it by heart
              </Link>
            ) : null}
          </li>
        ))}
      </ul>
    </Card>
  );
}

function SaintStories() {
  const reading = useReadAloud();
  const [reader] = useReader();
  // The story as read aloud: its title, the story, and the lesson. A recording is used when there is one.
  const listen = (story: (typeof SAINT_STORIES)[number]) => {
    const lines = [`${story.title}.`, ...story.story, story.lesson];
    return { text: spokenText(lines), audio: clipUrl(reader, lines) };
  };
  return (
    <Card className={css.card}>
      <h3 className={css.cardTitle}>Saint stories for children</h3>
      <p className={css.cardLead}>Short enough for bedtime. Read one, then ask what your child noticed.</p>
      <Accordion type="single" collapsible className={css.stories}>
        {SAINT_STORIES.map((story) => (
          <AccordionItem key={story.saint} value={story.saint}>
            <AccordionTrigger className={css.storyTrigger}>
              <span>
                <span className={css.storyTitle}>{story.title}</span>
                <span className={css.storyMeta}>{story.saint}, {story.day}</span>
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <div className={css.story}>
                {canPlayItems([listen(story)]) ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className={css.listen}
                    aria-pressed={reading.title === story.title}
                    onClick={() => (reading.title === story.title ? stopReadAloud() : startNarration(story.title, [listen(story)]))}
                  >
                    {reading.title === story.title ? <Stop /> : <Volume />}
                    {reading.title === story.title ? "Stop" : "Read it to me"}
                  </Button>
                ) : null}
                {story.story.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)} className={`scripture-text ${css.storyText}`}>{paragraph}</p>
                ))}
                <p className={css.lesson}>{story.lesson}</p>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Card>
  );
}

function ParentNotes() {
  return (
    <Card className={css.card}>
      <h3 className={css.cardTitle}>For parents</h3>
      <ul className={css.notes}>
        {PARENT_NOTES.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
      <div className={css.group}>
        <h4 className={css.groupTitle}>Pray for each other during the day</h4>
        <p className={css.cardLead}>A family prayer group lets everyone share requests and see who has prayed, even when you are apart.</p>
        <Button asChild variant="outline" size="sm" className={css.groupButton}>
          <Link to="/me?tab=groups">Start a family group</Link>
        </Button>
      </div>
    </Card>
  );
}
