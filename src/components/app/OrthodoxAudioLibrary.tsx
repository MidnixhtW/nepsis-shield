import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAudio } from "@/components/app/AudioProvider";
import { getSanctuaryTrack } from "@/lib/audioTracks";
import css from "./OrthodoxAudioLibrary.module.css";
import { ExternalLink, Play } from "@/components/icons";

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
    <div className={css.library}>
      <Card>
        <h2 className={css.title}>Orthodox audio for the whole day</h2>
        <p className={css.lead}>
          Listen to the morning, evening and night prayers read aloud, with the words on screen, or to Ancient Faith Radio live: chant and hymns day and night, or talks. Add a quiet ambient sound and a sleep timer.
        </p>
        <div className={css.actions}>
          <Button type="button" variant="outline" className={css.action} onClick={openSanctuary}>
            <Play className={css.actionIcon} /> Listen
          </Button>
          <Button type="button" variant="outline" className={css.action} onClick={openRadio}>
            Live chant radio
          </Button>
        </div>
      </Card>

      <div className={css.shelves}>
        {shelves.map((shelf) => (
          <section key={shelf.title}>
            <h3 className={css.heading}>{shelf.title}</h3>
            <p className={css.shelfNote}>{shelf.description}</p>
            <ul className={css.links}>
              {shelf.links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={css.link}
                  >
                    <span className={css.linkBody}>
                      <span className={css.linkLabel}>{link.label}</span>
                      <span className={css.linkNote}>{link.note}</span>
                    </span>
                    <ExternalLink aria-hidden className={css.linkIcon} />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section>
        <h3 className={css.heading}>A rule for listening</h3>
        <ul className={css.rules}>
          {listeningRules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        <p className={css.closing}>
          Before sleep, play one quiet hymn or Psalm, then stop the audio and pray the Jesus Prayer slowly until sleep comes.
        </p>
      </section>
    </div>
  );
}
