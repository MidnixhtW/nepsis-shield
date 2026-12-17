import { useState } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useSettings } from "@/hooks/useSettings";
import { churchWord, getTradition, isEasternCatholic } from "@/lib/tradition";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { classes } from "@/lib/classes";
import css from "./InclusiveChristianPath.module.css";

type CalendarLens = "orthodox" | "shared" | "both";

function PathButton({
  children,
  to,
  variant = "outline",
}: {
  children: React.ReactNode;
  to: string;
  variant?: "default" | "outline";
}) {
  return (
    <Button
      asChild
      variant={variant}
      className={classes("tap", css.pathButton)}
    >
      <Link to={to}>
        <span className={css.pathLabel}>{children}</span>
      </Link>
    </Button>
  );
}

const calendarContent: Record<CalendarLens, string> = {
  orthodox:
    "Every day has its saints, its feast or fast, and its tone. Choose New or Old Calendar in Settings to match your parish. On fasting, follow your priest and your health.",
  shared:
    "The great feasts most Christians keep: Nativity, Theophany, Pascha, Ascension and Pentecost. Scripture, the Psalms and the Lord's Prayer are the same for all.",
  both:
    "The feasts all Christians share, with the Orthodox saints, fasts and hymns kept alongside. This is the view most people use.",
};

const sections: Array<{ title: string; body: React.ReactNode; full?: boolean }> = [
  {
    title: "What every Christian shares",
    body: "Daily Scripture and the Psalms, the Lord's Prayer, and prayers for morning and evening, for meals, and in grief or thanks. Nothing here assumes you were raised Orthodox.",
  },
  {
    title: "The Orthodox way of prayer",
    body: (
      <>
        Morning and evening prayers, the Jesus Prayer (&ldquo;Lord Jesus Christ, Son of God, have mercy on me, a sinner&rdquo;) with
        a prayer rope, and the feasts, fasts, saints and hymns of the year. Short explanations of icons, the Theotokos and the
        Divine Liturgy, with links to Orthodox sources for more.
      </>
    ),
  },
  {
    title: "The saints",
    body: "The saints of the day, from the Apostles and martyrs to monks and saints of our own time. Their lives are told for their love of Christ, not to argue with anyone.",
    full: true,
  },
  {
    title: "Rule of prayer",
    body: "A rule of prayer, a prayer rope counter, a stillness timer, a private journal, preparation for confession and reading plans. The app helps you keep a rule; it does not replace your priest or your parish.",
    full: true,
  },
];

export function InclusiveChristianPath({ compact = false }: { compact?: boolean }) {
  const [lens, setLens] = useState<CalendarLens>("both");
  const { settings } = useSettings();
  const tradition = getTradition(settings);
  const easternCatholic = isEasternCatholic(tradition);

  return (
    <Card>
      <div className={css.header}>
        <div>
          <h2 className={css.title}>Keep watch in prayer</h2>
          <p className={css.intro}>
            Nepsis Shield is an Orthodox prayer companion. <em>Nepsis</em> means watchfulness: staying awake to God and guarding the heart. You do not need to be Orthodox to start. Begin with a short prayer, and learn the rest a little at a time.
          </p>
          <p className={css.intro}>
            {easternCatholic
              ? `Your ${churchWord(tradition)} settings are on, so the calendar and the parish finder follow your Church. Some commemorations may differ, so follow your parish.`
              : "Byzantine Catholics (Melkite, Ruthenian, Ukrainian and others) pray these same prayers. Your calendar and some commemorations may differ, so follow your parish. In Settings you can choose your Church to get your own parish finder."}
          </p>
        </div>
        <div className={css.start}>
          <PathButton variant="default" to="/pray?tab=prayers">
            Start with prayer
          </PathButton>
          <PathButton to="/learn?tab=qa">
            {easternCatholic ? "Questions and answers" : "Learn about Orthodoxy"}
          </PathButton>
        </div>
      </div>

      <Separator className={css.separator} />

      <div className={css.sections}>
        {sections
          .filter((section) => !compact || !section.full)
          .map((section) => (
            <section key={section.title}>
              <h3 className={css.sectionTitle}>{section.title}</h3>
              <p className={css.sectionBody}>{section.body}</p>
            </section>
          ))}

        {!compact ? (
          <>
            <section>
              <div className={css.calendarHead}>
                <h3 className={css.sectionTitle}>The calendar</h3>
                <ToggleGroup
                  type="single"
                  value={lens}
                  onValueChange={(value) => value && setLens(value as CalendarLens)}
                  aria-label="Calendar view"
                  className={css.lenses}
                >
                  <ToggleGroupItem value="orthodox" className={css.lens}>
                    Orthodox
                  </ToggleGroupItem>
                  <ToggleGroupItem value="shared" className={css.lens}>
                    Shared
                  </ToggleGroupItem>
                  <ToggleGroupItem value="both" className={css.lens}>
                    Both
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>
              <p className={css.calendarBody}>{calendarContent[lens]}</p>
            </section>

            <section>
              <h3 className={css.sectionTitle}>A word on tone</h3>
              <p className={css.sectionBody}>
                {easternCatholic ? null : "Orthodoxy is offered here as an invitation into the faith of the early Church, never as an attack on other Christians. "}
                Fasting, confession, preparing for Communion and being received into the Church all need a priest&rsquo;s guidance.
              </p>
            </section>

            <div className={css.more}>
              <PathButton to="/read?read=plans">
                Reading plans
              </PathButton>
              <PathButton to="/pray?tab=counter">Jesus Prayer</PathButton>
              <PathButton to="/me?tab=journal">
                Reflection
              </PathButton>
            </div>
          </>
        ) : null}
      </div>
    </Card>
  );
}
