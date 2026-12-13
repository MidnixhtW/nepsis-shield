import { ExternalLink, Music } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAudio } from "@/components/app/AudioProvider";
import { getSanctuaryTrack } from "@/lib/audioTracks";

const liturgyFlow = [
  {
    title: "Before Liturgy",
    cue: "Arrive early, light a candle if appropriate, venerate icons, and quiet your phone.",
    response: "Pray: Lord, have mercy. Help me stand before You with attention.",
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
    cue: "Scripture is proclaimed liturgically, not as private study only.",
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
  "Do not worry about doing everything perfectly. Reverence and attention matter most.",
  "Ask a priest or trusted parishioner about Communion, confession, and parish-specific customs.",
];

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

  return (
    <div className="grid gap-6">
      <Card>
        <h2 className="text-2xl font-semibold tracking-tight">Divine Liturgy companion</h2>
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-foreground">
          What happens at each part of the service, and what the people do.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button asChild className="btn-wrap">
            <a href="https://www.oca.org/orthodoxy/the-orthodox-faith/worship/the-divine-liturgy" target="_blank" rel="noopener noreferrer">
              Read the OCA guide <ExternalLink aria-hidden className="h-4 w-4" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </Button>
          <Button type="button" variant="outline" className="btn-wrap" onClick={() => playTrack(getSanctuaryTrack("afr-music"))}>
            <Music aria-hidden className="h-4 w-4" /> Live chant radio
          </Button>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.75fr)]">
        <Card className="py-5">
          <h3 className="text-lg font-semibold tracking-tight">The service, part by part</h3>
          <ol className="mt-3 divide-y divide-border">
            {liturgyFlow.map((step, index) => (
              <li key={step.title} className="flex items-start gap-3 py-4">
                <span className="numeral w-5 shrink-0 text-right text-base text-muted-foreground">{index + 1}</span>
                <div>
                  <h4 className="text-sm font-semibold tracking-tight">{step.title}</h4>
                  <p className="mt-1 text-sm leading-relaxed text-foreground">{step.cue}</p>
                  <p className="mt-2 text-sm leading-relaxed">
                    <span className="font-semibold">Practice: </span>
                    {step.response}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Card>

        <div className="grid content-start gap-6">
          <Card className="py-5">
            <h3 className="text-base font-semibold tracking-tight">If you are new</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-foreground marker:text-muted-foreground">
              {beginnerCues.map((cue) => (
                <li key={cue}>{cue}</li>
              ))}
            </ul>
          </Card>

          <Card className="py-5">
            <h3 className="text-base font-semibold tracking-tight">Communion preparation</h3>
            <p className="mt-2 text-sm leading-relaxed text-foreground">
              Preparation normally includes prayer, fasting, reconciliation, confession as needed, and blessing from your priest according to parish practice.
            </p>
          </Card>

          <Card className="py-5">
            <h3 className="text-base font-semibold tracking-tight">Service texts and guides</h3>
            <ul className="mt-2 divide-y divide-border">
              {sourceLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-11 items-center justify-between gap-3 px-1 py-2.5 text-sm font-medium hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                  >
                    {link.label}
                    <ExternalLink aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </Card>

          <p className="text-sm leading-relaxed text-muted-foreground">
            This guide helps you take part; it does not replace your parish’s service book, priest, choir director, or local customs.
          </p>
        </div>
      </div>
    </div>
  );
}
