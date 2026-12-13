import { useState } from "react";
import { Link } from "react-router";
import { BookOpen, Hand, Heart, MessageCircleQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useSettings } from "@/hooks/useSettings";
import { getTradition, isEasternCatholic } from "@/lib/tradition";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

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
      className="tap h-auto min-h-11 justify-start whitespace-normal border-border px-4 py-3 text-left leading-snug"
    >
      <Link to={to}>
        <span className="min-w-0 break-words">{children}</span>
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
    title: "Your own rule",
    body: "A prayer rule, a prayer rope counter, a stillness timer, a private journal, preparation for confession and reading plans. The app helps you keep a rule; it does not replace your priest or your parish.",
    full: true,
  },
];

export function InclusiveChristianPath({ compact = false }: { compact?: boolean }) {
  const [lens, setLens] = useState<CalendarLens>("both");
  const { settings } = useSettings();
  const easternCatholic = isEasternCatholic(getTradition(settings));

  return (
    <Card>
      <div className="grid gap-4 lg:grid-cols-[1.4fr_0.9fr] lg:items-end">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Keep watch in prayer</h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-foreground">
            Nepsis Shield is an Orthodox prayer companion. <em>Nepsis</em> means watchfulness: staying awake to God and guarding the heart. You do not need to be Orthodox to start. Begin with a short prayer, and learn the rest a little at a time.
          </p>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-foreground">
            Byzantine Catholics (Melkite, Ruthenian, Ukrainian and others) pray these same prayers. Your calendar and some commemorations may differ, so follow your parish. In Settings you can choose Melkite or Byzantine Catholic to get your own parish finder.
          </p>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
          <PathButton variant="default" to="/pray?tab=prayers">
            <Hand className="mr-2 h-4 w-4" /> Start with prayer
          </PathButton>
          <PathButton to="/learn?tab=qa">
            <MessageCircleQuestion className="mr-2 h-4 w-4" /> Learn about Orthodoxy
          </PathButton>
        </div>
      </div>

      <Separator className="my-5" />

      <div className="grid max-w-3xl gap-5">
        {sections
          .filter((section) => !compact || !section.full)
          .map((section) => (
            <section key={section.title}>
              <h3 className="font-display text-lg leading-snug">{section.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-foreground">{section.body}</p>
            </section>
          ))}

        {!compact ? (
          <>
            <section>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="font-display text-lg leading-snug">The calendar</h3>
                <ToggleGroup
                  type="single"
                  value={lens}
                  onValueChange={(value) => value && setLens(value as CalendarLens)}
                  aria-label="Calendar view"
                  className="flex flex-wrap justify-start gap-2"
                >
                  <ToggleGroupItem value="orthodox" className="rounded-lg border border-border px-3 text-sm font-semibold data-[state=on]:border-foreground data-[state=on]:bg-hover">
                    Orthodox
                  </ToggleGroupItem>
                  <ToggleGroupItem value="shared" className="rounded-lg border border-border px-3 text-sm font-semibold data-[state=on]:border-foreground data-[state=on]:bg-hover">
                    Shared
                  </ToggleGroupItem>
                  <ToggleGroupItem value="both" className="rounded-lg border border-border px-3 text-sm font-semibold data-[state=on]:border-foreground data-[state=on]:bg-hover">
                    Both
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-foreground">{calendarContent[lens]}</p>
            </section>

            <section>
              <h3 className="font-display text-lg leading-snug">A word on tone</h3>
              <p className="mt-1 text-sm leading-relaxed text-foreground">
                {easternCatholic ? null : "Orthodoxy is offered here as an invitation into the faith of the early Church, never as an attack on other Christians. "}
                Fasting, confession, preparing for Communion and being received into the Church all need a priest&rsquo;s guidance.
              </p>
            </section>

            <div className="flex flex-wrap gap-2">
              <PathButton to="/read?read=plans">
                <BookOpen className="mr-2 h-4 w-4" /> Reading plans
              </PathButton>
              <PathButton to="/pray?tab=counter">Jesus Prayer</PathButton>
              <PathButton to="/pray?tab=journal">
                <Heart className="mr-2 h-4 w-4" /> Reflection
              </PathButton>
            </div>
          </>
        ) : null}
      </div>
    </Card>
  );
}
