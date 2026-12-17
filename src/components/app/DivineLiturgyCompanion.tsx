import { Link } from "react-router";
import { ExternalLink } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { classes } from "@/lib/classes";
import css from "./DivineLiturgyCompanion.module.css";
import { useAudio } from "@/components/app/AudioProvider";
import { getSanctuaryTrack } from "@/lib/audioTracks";
import { useSettings } from "@/hooks/useSettings";
import { getTradition, isEasternCatholic } from "@/lib/tradition";

const liturgyFlow = [
  {
    title: "Before Liturgy",
    cue: "Arrive early, light a candle if appropriate, venerate icons, and quiet your phone.",
    response: "Pray, “Lord, have mercy. Help me stand before You with attention.”",
  },
  {
    title: "The Little Entrance",
    cue: "The Gospel is carried in procession: Christ comes among His people through His Word.",
    response: "Stand attentively. Make the sign of the Cross when your parish custom does.",
  },
  {
    title: "Trisagion Hymn",
    cue: "The Church joins the angelic hymn: Holy God, Holy Mighty, Holy Immortal, have mercy on us.",
    response: "Sing or pray the hymn quietly with the congregation.",
  },
  {
    title: "Epistle and Gospel",
    cue: "The Epistle and Gospel are read aloud to the whole gathered Church.",
    response: "Stand for the Gospel. Listen for one command of Christ to carry into the week.",
  },
  {
    title: "The Cherubic Hymn",
    cue: "The faithful set aside earthly cares as the Gifts are prepared for the Great Entrance.",
    response: "Pray for the living, the departed, your parish, and those who asked your prayers.",
  },
  {
    title: "The Creed",
    cue: "The faith of the Church is confessed together before the Eucharistic prayer.",
    response: "Say the Creed with attention; do not rush the words.",
  },
  {
    title: "Anaphora",
    cue: "Thanksgiving, remembrance, offering, and the invocation of the Holy Spirit.",
    response: "Bow your heart in gratitude. If your parish kneels or bows, follow local custom.",
  },
  {
    title: "The Lord’s Prayer",
    cue: "The whole Church asks the Father for daily bread, forgiveness, and deliverance.",
    response: "Forgive others before approaching the Chalice.",
  },
  {
    title: "Holy Communion",
    cue: "The faithful receive with preparation: prayer, fasting, confession as needed, and their priest's guidance.",
    response: "If you are not receiving, pray quietly and ask for a blessing if local practice allows.",
  },
  {
    title: "After Liturgy",
    cue: "The dismissal sends you to live the Eucharistic life in the world.",
    response: "Give thanks, greet others, and carry one concrete act of mercy into the day.",
  },
];

const beginnerCues = [
  "Stand when most of the parish stands; sit when the parish sits.",
  "Cross yourself at mentions of the Trinity, petitions for mercy, and according to local custom.",
  "Reverence and attention matter more than getting every gesture right.",
  "Ask a priest or trusted parishioner about Communion, confession, and parish-specific customs.",
];

// Shown to Melkite, Byzantine and Ukrainian Catholics only. A cue about what they will hear, not a liturgical text.
const EASTERN_CATHOLIC_CUE =
  "In Melkite and Byzantine Catholic parishes the priest commemorates the Pope of Rome, your Patriarch or Metropolitan, and your bishop.";

const CANTOR_INSTITUTE = {
  label: "Metropolitan Cantor Institute: texts and music",
  href: "https://mci.archpitt.org/",
};

const sourceLinks = [
  {
    label: "OCA: The Divine Liturgy",
    href: "https://www.oca.org/orthodoxy/the-orthodox-faith/worship/the-divine-liturgy",
  },
  {
    label: "GOARCH: Divine Liturgy text",
    href: "https://www.goarch.org/-/the-divine-liturgy-of-saint-john-chrysostom",
  },
  {
    label: "AGES Digital Chant Stand",
    href: "https://dcs.goarch.org/goa/dcs/dcs.html",
  },
];

export function DivineLiturgyCompanion() {
  const { playTrack } = useAudio();
  const { settings } = useSettings();
  const easternCatholic = isEasternCatholic(getTradition(settings));
  const cues = easternCatholic ? [...beginnerCues, EASTERN_CATHOLIC_CUE] : beginnerCues;
  const sources = easternCatholic ? [CANTOR_INSTITUTE, ...sourceLinks] : sourceLinks;

  return (
    <div className={css.root}>
      <Card>
        <h2 className={css.title}>Divine Liturgy companion</h2>
        <p className={css.intro}>
          What happens at each part of the service, and what the people do.
        </p>
        <div className={css.actions}>
          <Button asChild variant="outline" className="btn-wrap">
            <a href={easternCatholic ? CANTOR_INSTITUTE.href : "https://www.oca.org/orthodoxy/the-orthodox-faith/worship/the-divine-liturgy"} target="_blank" rel="noopener noreferrer">
              {easternCatholic ? "Read the Cantor Institute guide" : "Read the OCA guide"} <ExternalLink aria-hidden />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </Button>
          <Button type="button" variant="outline" className="btn-wrap" onClick={() => playTrack(getSanctuaryTrack("afr-music"))}>
            Live chant radio
          </Button>
        </div>
      </Card>

      <Card className={css.card}>
        <h3 className={css.cardTitle}>If you are new</h3>
        <ul className={css.cues}>
          {cues.map((cue) => (
            <li key={cue}>{cue}</li>
          ))}
        </ul>
        <p className={css.cardText}>
          <Link to="/learn?tab=welcome" className={css.inlineLink}>Becoming Orthodox, with what to expect at a first visit</Link>
        </p>
      </Card>

      <div className={css.columns}>
        <Card className={css.card}>
          <h3 className={css.partsTitle}>The service, part by part</h3>
          <ol className={css.parts}>
            {liturgyFlow.map((step, index) => (
              <li key={step.title} className={css.part}>
                <span className={classes("numeral", css.partNumber)}>{index + 1}</span>
                <div>
                  <h4 className={css.partTitle}>{step.title}</h4>
                  <p className={css.partCue}>{step.cue}</p>
                  <p className={css.partPractice}>
                    <span className={css.strong}>Practice: </span>
                    {step.response}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Card>

        <div className={css.aside}>
          <Card className={css.card}>
            <h3 className={css.cardTitle}>Communion preparation</h3>
            <p className={css.cardText}>
              Preparation normally includes prayer, fasting, reconciliation, confession as needed, and blessing from your priest according to parish practice.
            </p>
          </Card>

          <Card className={css.card}>
            <h3 className={css.cardTitle}>Service texts and guides</h3>
            <ul className={css.sources}>
              {sources.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={css.source}
                  >
                    {link.label}
                    <ExternalLink aria-hidden className={css.sourceIcon} />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </Card>

          <p className={css.note}>
            This guide helps you take part; it does not replace your parish’s service book, priest, choir director, or local customs.
          </p>
        </div>
      </div>
    </div>
  );
}
