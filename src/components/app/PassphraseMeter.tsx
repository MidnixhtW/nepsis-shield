import { passphraseStrength } from "@/lib/passphraseStrength";
import { classes } from "@/lib/classes";
import css from "./PassphraseMeter.module.css";

export function PassphraseMeter({
  passphrase,
  className,
  compact,
}: {
  passphrase: string;
  className?: string;
  compact?: boolean;
}) {
  const s = passphraseStrength(passphrase);

  const bars = [0, 1, 2, 3].map((i) => {
    const on = s.score >= i + 1;
    const level = s.score <= 1 ? "weak" : s.score === 2 ? "fair" : s.score === 3 ? "good" : "strong";

    return <div key={i} className={css.bar} data-level={on ? level : undefined} />;
  });

  return (
    <div className={classes(css.meter, className)}>
      <div className={css.row}>
        <div className={css.bars}>{bars}</div>
        <span className={css.label}>
          {passphrase ? s.label : ""}
        </span>
      </div>

      {!compact && passphrase ? (
        <div className={css.hints}>
          {s.hints.length ? s.hints.join(" ") : "Looks good."}
        </div>
      ) : null}
    </div>
  );
}
