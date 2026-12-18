import { Link } from "react-router";
import { PSALM_90_VERSES, findPrayerToLearn } from "@/content/prayersToLearn";
import { classes } from "@/lib/classes";
import css from "./ProtectionPsalm.module.css";
import { AddToMyPrayers } from "@/components/app/AddToMyPrayers";
import { ListenButton } from "@/components/app/ListenButton";
import { LEARN_GROUP_FITS } from "@/lib/prayerPlacement";

// Psalm 90 in the Septuagint numbering used by the Orthodox Church (Psalm 91 in most English Bibles),
// the traditional psalm of protection, in Brenton's public-domain Septuagint. Bundled so it works offline.
// Listen plays the same recording as Learn by heart and the daily prayers, which hold the verses two at a time.
const PSALM_90_SPOKEN = findPrayerToLearn("psalm-90")?.sections ?? PSALM_90_VERSES;

export function ProtectionPsalm() {
  return (
    <div className={css.root}>
      <p className={css.intro}>
        Prayed by Orthodox Christians in danger and fear, and carried by many soldiers. Read it slowly, aloud if you can.
      </p>
      <ListenButton name="Psalm 90" lines={PSALM_90_SPOKEN} />
      <ol className={classes("scripture-text", css.verses)}>
        {PSALM_90_VERSES.map((verse, index) => (
          <li key={index} className={css.verse}>
            <span className={css.number}>{index + 1}</span>
            <span>{verse}</span>
          </li>
        ))}
      </ol>
      <p className={css.source}>Psalm 90 (Psalm 91 in most English Bibles), Septuagint, tr. Brenton (1851)</p>
      <AddToMyPrayers prayer={{ id: "learn:psalm-90", title: "Psalm 90", fit: LEARN_GROUP_FITS.psalms }} className={css.addToPrayers} />
      <Link to="/learn?tab=byheart&prayer=psalm-90" className={css.learn}>
        Learn it by heart
      </Link>
    </div>
  );
}
