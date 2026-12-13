import { useSettings } from "@/hooks/useSettings";
import { churchWord, getTradition } from "@/lib/tradition";
import { ExternalLink } from "@/components/icons";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { classes } from "@/lib/classes";
import css from "./OrthodoxDailyGuide.module.css";

type Topic = {
  key: string;
  title: string;
  description: string;
  bullets: string[];
  sourceLabel: string;
  sourceUrl: string;
};

const TOPICS: Topic[] = [
  {
    key: "prayer",
    title: "Prayer (rule)",
    description: "Keep it short and regular, and grow in it with your priest's guidance.",

    bullets: [
      "Choose a small daily rule you can keep (morning + evening).",
      "Use the Church's words (common prayers).",
      "Aim for attention and humility more than length.",
    ],
    sourceLabel: "OCA: Prayer",
    sourceUrl:
      "https://www.oca.org/orthodoxy/the-orthodox-faith/worship/the-daily-cycles-of-prayer/prayer",
  },
  {
    key: "fasting",
    title: "Fasting",
    description: "For repentance and love, not pride.",

    bullets: [
      "Join fasting to prayer and mercy.",
      "Avoid comparison; ask your priest for guidance if needed.",
    ],
    sourceLabel: "OCA: Orthodox fasting",
    sourceUrl: "https://www.oca.org/questions/dailylife/orthodox-fasting",
  },
  {
    key: "almsgiving",
    title: "Almsgiving",
    description: "Keep mercy concrete: time, attention, money, forgiveness.",
    bullets: [
      "Give quietly, without making a show of it.",
      "Make a small habit you can keep weekly.",
    ],
    sourceLabel: "OCA: Almsgiving",
    sourceUrl:
      "https://www.oca.org/orthodoxy/the-orthodox-faith/spirituality/prayer-fasting-and-almsgiving/almsgiving",
  },
  {
    key: "scripture",
    title: "Scripture",
    description: "Read Scripture inside the Church's life (worship, saints, tradition).",
    bullets: [
      "Keep the Gospels central; read the daily lections.",
      "Avoid sensational 'end-times' speculation.",
    ],
    sourceLabel: "OCA: Bible (Q&A)",
    sourceUrl: "https://www.oca.org/questions/scripture/bible",
  },
  {
    key: "liturgy",
    title: "Divine Liturgy",
    description: "The center of the Church's life: worship and Communion with Christ.",
    bullets: [
      "Arrive early if possible; stay for the whole service when you can.",
      "Prepare for Communion with prayer, fasting, repentance, and guidance.",
    ],
    sourceLabel: "OCA: The Divine Liturgy (Q&A)",
    sourceUrl: "https://www.oca.org/questions/divineliturgy/the-divine-liturgy",
  },
  {
    key: "confession",
    title: "Confession",
    description: "Repentance spoken aloud before God, with the priest as witness.",
    bullets: [
      "Be concrete, humble, and brief. Avoid self-justification.",

      "Ask your priest for a small rule between confessions.",
    ],
    sourceLabel: "OCA: Confessing in the Presence of a Priest (Q&A)",
    sourceUrl:
      "https://www.oca.org/questions/sacramentconfession/confessing-in-the-presence-of-a-priest",
  },
];

export function OrthodoxDailyGuide() {
  const { settings } = useSettings();
  const church = churchWord(getTradition(settings));
  return (
    <div className={css.root}>
      <Card className={css.card}>
        <div className={css.header}>
          <div>
            <h2 className={css.title}>Daily {church} life</h2>
            <p className={css.lead}>
              A short daily rule, drawn from the OCA.
            </p>
          </div>
        </div>

        <Separator className={css.separator} />

        <div className={css.rhythm}>
          <div className={css.moment}>
            <h3 className={css.momentTitle}>Morning</h3>
            <p className={css.momentText}>Pray briefly, then read the day's Scripture.</p>
          </div>
          <div className={css.moment}>
            <h3 className={css.momentTitle}>Day</h3>
            <p className={css.momentText}>Return to the Jesus Prayer, “Lord Jesus Christ, Son of God, have mercy on me, a sinner,” and show small mercies.</p>
          </div>
          <div className={css.moment}>
            <h3 className={css.momentTitle}>Meals</h3>
            <p className={css.momentText}>Give thanks; follow the fast as you're able.</p>
          </div>
          <div className={css.moment}>
            <h3 className={css.momentTitle}>Evening</h3>
            <p className={css.momentText}>Thank God, ask forgiveness for the day, and forgive others.</p>
          </div>
        </div>
      </Card>

      <Card className={css.card}>
        <div className={css.header}>
          <div>
            <h3 className={css.sectionTitle}>Topics</h3>
          </div>
        </div>

        <Separator className={css.separator} />

        <Accordion type="single" collapsible className={css.topics}>
          {TOPICS.map((t) => {
            return (
              <AccordionItem key={t.key} value={t.key} className={css.topic}>
                <AccordionTrigger className={css.topicTrigger}>
                  {t.title}
                </AccordionTrigger>
                <AccordionContent className={css.topicContent}>
                  <div className={css.topicBody}>
                    <p className={css.muted}>{t.description}</p>
                    <ul className={css.bullets}>
                      {t.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                    <Button
                      asChild
                      variant="outline"
                      className={classes("btn-wrap", css.outline)}
                    >
                      <a href={t.sourceUrl} target="_blank" rel="noopener noreferrer">
                        {t.sourceLabel} <ExternalLink className={css.linkIcon} />
                      </a>
                    </Button>
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}

          <AccordionItem value="catechism" className={classes(css.topic, css.catechism)}>
            <AccordionTrigger className={css.topicTrigger}>
              Catechism (PDF)
            </AccordionTrigger>
            <AccordionContent className={css.topicContent}>
              <div className={css.topicBody}>
                <p className={css.muted}>
                  A longer catechism for adults, published by the OCA as a PDF.
                </p>
                <Button asChild className="btn-wrap">
                  <a
                    href="https://www.oca.org/cdn/PDFs/2023-0609-EOCB.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open catechism PDF <ExternalLink className={css.linkIcon} />
                  </a>
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </Card>
    </div>
  );
}