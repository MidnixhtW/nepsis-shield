import { useLayoutEffect, useRef, useState } from "react";
import { classes } from "@/lib/classes";
import css from "./SlidingToggle.module.css";

// A row of choices where the highlight glides to the one chosen, so the change is seen rather than just happening.
// Still for reduced motion. Behaves as a radio group: arrow keys move the choice.
export function SlidingToggle<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: {
  label: string;
  options: Array<{ id: T; label: string }>;
  /** May be a value not in the options, in which case nothing is highlighted. */
  value: string;
  onChange: (value: T) => void;
  className?: string;
}) {
  const row = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ left: number; top: number; width: number; height: number } | null>(null);

  useLayoutEffect(() => {
    function measure() {
      const active = row.current?.querySelector<HTMLElement>('[aria-checked="true"]');
      setBox(active ? { left: active.offsetLeft, top: active.offsetTop, width: active.offsetWidth, height: active.offsetHeight } : null);
    }
    measure();
    // Re-measure when the row's size changes: on a resize, or when a closed section opens and lays it out.
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    if (row.current) observer?.observe(row.current);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [value, options.length]);

  function step(direction: 1 | -1) {
    const index = options.findIndex((option) => option.id === value);
    const next = options[(index + direction + options.length) % options.length];
    onChange(next.id);
    window.requestAnimationFrame(() => row.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus());
  }

  return (
    // eslint-disable-next-line jsx-a11y/interactive-supports-focus -- Roving tab stop: focus sits on the radios and the group only handles arrow keys (WAI-ARIA radio group).
    <div
      ref={row}
      role="radiogroup"
      aria-label={label}
      className={classes(css.group, className)}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowDown") {
          event.preventDefault();
          step(1);
        }
        if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
          event.preventDefault();
          step(-1);
        }
      }}
    >
      {box ? (
        <span
          aria-hidden
          className={css.highlight}
          style={{
            width: box.width,
            height: box.height,
            transform: `translate(${box.left}px, ${box.top}px)`,
          }}
        />
      ) : null}
      {options.map((option) => {
        const checked = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked || (!options.some((item) => item.id === value) && option === options[0]) ? 0 : -1}
            onClick={() => onChange(option.id)}
            className={css.option}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
