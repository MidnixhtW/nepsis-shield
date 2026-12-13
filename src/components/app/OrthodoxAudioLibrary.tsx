import { ExternalLink, PlayCircle, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAudio } from "@/components/app/AudioProvider";
import { getSanctuaryTrack } from "@/lib/audioTracks";

type AudioShelf = {
  title: string;
  description: string;
  links: { label: string; href: string; note: string }[];
};

const shelves: AudioShelf[] = [
  {
    title: "Daily listening",
    description: "Short Orthodox audio for the drive, the chores or a quiet morning.",
    links: [
      {
        label: "Ancient Faith Radio",
        href: "https://www.ancientfaith.com/",
        note: "Podcasts and talks from Orthodox clergy and teachers.",
      },
      {
        label: "Ancient Faith: Daily Orthodox Scriptures",
        href: "https://www.ancientfaith.com/podcasts/dailyscriptures",
        note: "Daily Scripture readings with Orthodox commentary.",
      },
    ],
  },
  {
    title: "Chant and hymnody",
    description: "Byzantine and Slavic musical traditions for prayerful listening.",
    links: [
      {
        label: "AGES Digital Chant Stand",
        href: "https://dcs.goarch.org/goa/dcs/dcs.html",
        note: "The hymns and propers of each day, with chant.",
      },
      {
        label: "OCA: Liturgical music",
        href: "https://www.oca.org/liturgics/music-downloads",
        note: "Downloadable Orthodox liturgical music from the OCA.",
      },
    ],
  },
  {
    title: "Prayers and Psalms",
    description: "Prayer texts to read aloud or record for yourself.",
    links: [
      {
        label: "OCA: Prayers",
        href: "https://www.oca.org/orthodoxy/prayers",
        note: "Use these texts for spoken prayer or personal recording.",
      },
      {
        label: "GOARCH Online Chapel",
        href: "https://www.goarch.org/chapel",
        note: "The day's readings and saints.",
      },
    ],
  },
  {
    title: "Homilies and teaching",
    description: "Teaching on Scripture, the services and daily Orthodox life.",
    links: [
      {
        label: "OCA: The Orthodox Faith",
        href: "https://www.oca.org/orthodoxy/the-orthodox-faith",
        note: "Core Orthodox teaching to pair with audio study.",
      },
      {
        label: "Patristic Nectar Publications",
        href: "https://patristicnectar.org/",
        note: "Lectures, homilies and courses for catechumens.",
      },
    ],
  },
];

const listeningRules = [
  "Choose one short episode or hymn rather than endless scrolling.",
  "Do not replace prayer with religious content. Listen, then pray simply.",
  "Use chant and Psalms to quiet the heart before sleep or before reading Scripture.",
  "If a teacher contradicts your priest or parish guidance, ask your priest.",
];

export function OrthodoxAudioLibrary() {
  const { playTrack } = useAudio();

  function openSanctuary() {
    playTrack(getSanctuaryTrack("prayers-evening"));
  }

  function openRadio() {
    playTrack(getSanctuaryTrack("afr-music"));
  }

  return (
    <div className="grid gap-8">
      <Card>
        <h2 className="font-display text-2xl leading-tight">Orthodox audio for the whole day</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-foreground">
          Listen to the morning, evening and night prayers read aloud, with the words on screen, or to Ancient Faith Radio live: chant and hymns day and night, or talks. Add a quiet ambient sound and a sleep timer.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button type="button" className="h-12 px-6 font-bold text-primary-foreground" onClick={openSanctuary}>
            <PlayCircle className="mr-2 h-5 w-5" /> Open the player
          </Button>
          <Button type="button" variant="outline" className="h-12 px-6 font-bold" onClick={openRadio}>
            <Radio className="mr-2 h-5 w-5" /> Live chant radio
          </Button>
        </div>
      </Card>

      <div className="grid gap-8 md:grid-cols-2 md:gap-x-8">
        {shelves.map((shelf) => (
          <section key={shelf.title}>
            <h3 className="font-display text-lg leading-snug">{shelf.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{shelf.description}</p>
            <ul className="mt-2 divide-y divide-border border-y border-border">
              {shelf.links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-14 items-center gap-3 px-1 py-3 transition-colors hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{link.label}</span>
                      <span className="mt-0.5 block text-sm leading-relaxed text-muted-foreground">{link.note}</span>
                    </span>
                    <ExternalLink aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section>
        <h3 className="font-display text-lg leading-snug">A rule for listening</h3>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-foreground">
          {listeningRules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        <p className="mt-4 text-sm leading-relaxed text-foreground">
          Before sleep, play one quiet hymn or Psalm, then stop the audio and pray the Jesus Prayer slowly until sleep comes.
        </p>
      </section>
    </div>
  );
}
