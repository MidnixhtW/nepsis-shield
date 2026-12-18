// Short prayers in Arabic as Melkite and Antiochian parishes pray them, with the English beside each. Shown in Learn by
// heart for Melkite users and anyone who chose Arabic.
import { ARABIC_PRAYERS as PRAYERS } from "@/content/arabicPrayers";
import css from "./ArabicPrayers.module.css";

export function ArabicPrayers() {
  return (
    <section aria-labelledby="arabic-prayers" className={css.section}>
      <div>
        <h2 id="arabic-prayers" className={css.title}>In Arabic</h2>
        <p className={css.lead}>As Melkite and Antiochian parishes pray them.</p>
      </div>
      {PRAYERS.map((prayer) => (
        <div key={prayer.title}>
          <h3 className={css.prayerTitle}>{prayer.title}</h3>
          <p lang="ar" dir="rtl" className={css.arabic}>{prayer.arabic}</p>
          <p className={`scripture-text ${css.english}`}>{prayer.english}</p>
        </div>
      ))}
    </section>
  );
}
