import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { Link } from "react-router";
import { ArrowRight, Check, Play } from "@/components/icons";
import { classes } from "@/lib/classes";
import css from "./FeaturedCarousel.module.css";

export type FeatureSlideProps = {
  /** The heading's id; the slide is named by its heading. */
  titleId: string;
  titleLevel?: "h1" | "h2";
  /** The small gold-outlined word above the title: "Now", "Today", "Great Feast". */
  tag: string;
  title: string;
  /** One line under the title, on the same band. */
  line?: ReactNode;
  picture: { src: string; alt: string; width: number; height: number; onError?: () => void; priority?: boolean };
  action: { to: string; label: string; kind: "begin" | "done" | "open" };
  /** What sits under the frame, outside the picture (the length link, Sleep at night). */
  foot?: ReactNode;
  className?: string;
};

/**
 * One featured card: a picture filling a gold braided frame, a solid dark band along its foot with the tag, the
 * title and one line, and a round ivory button at the band's right end, clear of the holy face. The title comes before the button in the
 * page, so a screen reader hears the name first.
 */
export function FeatureSlide({ titleId, titleLevel = "h2", tag, title, line, picture, action, foot, className }: FeatureSlideProps) {
  const Title = titleLevel;
  const Glyph = action.kind === "done" ? Check : action.kind === "open" ? ArrowRight : Play;
  return (
    <section aria-labelledby={titleId} aria-roledescription="slide" className={classes(css.slide, className)}>
      <div className={css.frame}>
        <div className={css.inner}>
          <img
            src={picture.src}
            alt={picture.alt}
            width={picture.width}
            height={picture.height}
            decoding="async"
            // The first slide is usually the largest thing on the first screen, so it is fetched first.
            fetchPriority={picture.priority ? "high" : "auto"}
            loading={picture.priority ? "eager" : "lazy"}
            onError={picture.onError}
            className={css.picture}
          />
          <div className={css.band}>
            <div className={css.words}>
              <span className={css.tag}>{tag}</span>
              <Title id={titleId} className={css.title}>
                {title}
              </Title>
              {line ? <p className={css.line}>{line}</p> : null}
            </div>
            <Link to={action.to} aria-label={action.label} className={classes(css.play, action.kind === "done" && css.playDone)}>
              <Glyph className={classes(css.glyph, action.kind === "begin" && css.glyphPlay)} />
            </Link>
          </div>
        </div>
      </div>
      {foot ? <div className={css.foot}>{foot}</div> : null}
    </section>
  );
}

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The featured cards on Today, one at a time. Swipe or scroll sideways, use the dots, or the arrow keys while focus is
 * inside. It never moves on its own.
 */
export function FeaturedCarousel({ slides }: { slides: { key: string; name: string; node: ReactNode }[] }) {
  const track = useRef<HTMLDivElement>(null);
  const dots = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const count = slides.length;

  const go = useCallback(
    (index: number) => {
      const el = track.current;
      if (!el) return;
      const next = Math.max(0, Math.min(count - 1, index));
      el.scrollTo({ left: next * el.clientWidth, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      setActive(next);
    },
    [count],
  );

  // The dot follows a swipe once the track settles on a card.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (el.clientWidth) setActive(Math.max(0, Math.min(count - 1, Math.round(el.scrollLeft / el.clientWidth))));
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [count]);

  // A card that falls out of the list (the feast ends at midnight) never leaves the track past its end.
  useEffect(() => {
    if (active > count - 1) setActive(Math.max(0, count - 1));
  }, [active, count]);

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const target = event.target as HTMLElement;
    // Arrow keys belong to a field or a slider if one ever sits in a card.
    if (target.closest("input, textarea, select, [role=slider]")) return;
    event.preventDefault();
    const next = Math.max(0, Math.min(count - 1, active + (event.key === "ArrowRight" ? 1 : -1)));
    go(next);
    if (target.closest(`.${css.dots}`)) dots.current[next]?.focus();
    else track.current?.children[next]?.querySelector<HTMLElement>(`.${css.play}`)?.focus({ preventScroll: true });
  }

  if (!count) return null;
  return (
    <section aria-roledescription="carousel" aria-label="Featured" className={css.carousel} onKeyDown={onKeyDown}>
      <div ref={track} className={css.track} style={{ "--slides": count } as CSSProperties}>
        {slides.map((slide) => (
          <div key={slide.key} className={css.cell}>
            {slide.node}
          </div>
        ))}
      </div>
      {count > 1 ? (
        <div role="group" aria-label="Featured cards" className={css.dots}>
          {slides.map((slide, index) => (
            <button
              key={slide.key}
              ref={(el) => {
                dots.current[index] = el;
              }}
              type="button"
              aria-label={`Slide ${index + 1} of ${count}: ${slide.name}`}
              aria-current={index === active ? "true" : undefined}
              onClick={() => go(index)}
              className={css.dot}
            >
              <span aria-hidden className={css.dotMark} />
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}
