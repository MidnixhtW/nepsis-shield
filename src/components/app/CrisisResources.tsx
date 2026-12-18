import css from "./CrisisResources.module.css";

// The 988 line, wherever the app offers help. Full-size text and full-size buttons: this is the line on the whole app
// that must be easiest to read and to tap, often by someone whose hands are not steady.
export function CrisisResources() {
  return (
    <div className={css.panel}>
      <p className={css.lead}>
        If you&rsquo;re thinking about harming yourself, you don&rsquo;t have to carry it alone. Call or text 988 (U.S.).
      </p>
      <p className={css.note}>Veterans and service members: press 1 when calling.</p>
      <CrisisActions />
    </div>
  );
}

// The two 988 buttons alone, for a page that already says the sentence in its own words (Saints, the care note).
export function CrisisActions() {
  return (
    <div className={css.actions}>
      <a href="tel:988" className={css.action}>
        Call 988
      </a>
      <a href="sms:988" className={css.action}>
        Text 988
      </a>
    </div>
  );
}
