import { Button } from "@/components/ui/button";
import { ShareCardButton } from "@/components/app/ShareCardButton";
import { SAINT_STORIES, type SaintStory } from "@/content/familyPrayer";
import { MONTH_NAMES } from "@/content/westernSaints";
import { clipUrl, useReader } from "@/lib/narration";
import { spokenText } from "@/lib/narrationText";
import { canPlayItems, startNarration, stopReadAloud, useReadAloud } from "@/lib/readAloud";
import { classes } from "@/lib/classes";
import css from "./SaintStoriesFeed.module.css";
import { Play, Stop } from "@/components/icons";

// Days until a story's feast ("December 6"), so the nearest saint comes first.
function daysUntil(day: string, from: Date) {
  const [monthName, date] = day.split(" ");
  const month = MONTH_NAMES.indexOf(monthName);
  if (month < 0) return 400;
  const next = new Date(from.getFullYear(), month, Number(date));
  if (next < new Date(from.getFullYear(), from.getMonth(), from.getDate())) next.setFullYear(next.getFullYear() + 1);
  return Math.round((next.getTime() - from.getTime()) / 86_400_000);
}

// Learn > Saint stories: one short story per screen, swiped through like stories, each with a recording.
export function SaintStoriesFeed() {
  const reading = useReadAloud();
  const [reader] = useReader();
  const stories = [...SAINT_STORIES].sort((a, b) => daysUntil(a.day, new Date()) - daysUntil(b.day, new Date()));

  const listen = (story: SaintStory) => {
    const lines = [`${story.title}.`, ...story.story, story.lesson];
    return { text: spokenText(lines), audio: clipUrl(reader, lines) };
  };

  return (
    <div className={css.feed}>
      <p className={css.intro}>One saint per screen, about a minute each. Swipe up for the next; the nearest feast comes first.</p>
      <ol
        aria-label="Saint stories"
        className={css.stories}
      >
        {stories.map((story, index) => {
          const playing = reading.title === story.title;
          const item = listen(story);
          return (
            <li key={story.saint} className={css.slide}>
              <article
                aria-label={`${story.saint}: ${story.title}`}
                className={css.story}
              >
                <h2 className={css.title}>{story.title}</h2>
                <p className={css.saint}>
                  {story.saint}, {story.day}
                </p>
                <div tabIndex={0} role="region" aria-label={`${story.title}, full story`} className={classes("scripture-text", css.text)}>
                  {story.story.map((paragraph) => (
                    <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                  ))}
                  <p className={css.lesson}>{story.lesson}</p>
                </div>
                <div className={css.actions}>
                  {canPlayItems([item]) ? (
                    <Button
                      type="button"
                      aria-pressed={playing}
                      onClick={() => (playing ? stopReadAloud() : startNarration(story.title, [item]))}
                    >
                      {playing ? <Stop className={css.listenIcon} /> : <Play className={css.listenIcon} />}
                      {playing ? "Stop" : "Listen"}
                    </Button>
                  ) : null}
                  <ShareCardButton card={{ context: `${story.saint}, ${story.day}`, text: story.lesson, attribution: story.title }} fileName="saint-story.png" />
                  <span className={css.count}>{index + 1} / {stories.length}</span>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
