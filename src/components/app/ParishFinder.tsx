import { ExternalLink } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { classes } from "@/lib/classes";
import css from "./ParishFinder.module.css";
import { useSettings } from "@/hooks/useSettings";
import { getTradition, isEasternCatholic } from "@/lib/tradition";
import { Link } from "react-router";

type Locator = {
  label: string;
  url: string;
  hint?: string;
};

function uniqueByUrl(items: Locator[]) {
  const seen = new Set<string>();
  return items.filter((i) => {
    if (seen.has(i.url)) return false;
    seen.add(i.url);
    return true;
  });
}

const ASSEMBLY_US: Locator = {
  label: "Assembly of Bishops (US): parish directory",
  url: "https://www.assemblyofbishops.org/directories/parishes",
  hint: "Pan-Orthodox directory (US)",
};

const MORE_JURISDICTIONS: Locator[] = [
  ASSEMBLY_US,
  {
    label: "ACROD: parish directory",
    url: "https://www.acrod.org/directories/search/parishes",
    hint: "American Carpatho-Russian Orthodox Diocese",
  },
  {
    label: "Romanian Metropolia: parish directory",
    url: "https://www.mitropolia.us/index.php/en/structure/parish-directory",
    hint: "Romanian Orthodox Metropolia of the Americas",
  },
  {
    label: "UOC of USA: parish directory",
    url: "https://www.uocofusa.org/directories_parishes",
    hint: "Ukrainian Orthodox Church of the USA",
  },
  {
    label: "Albanian Orthodox Diocese: Parishes",
    url: "https://albaniandiocese-ep.org/who-we-are/parishes",
    hint: "Albanian Orthodox Diocese of the Americas",
  },
  {
    label: "Bulgarian Diocese: official site",
    url: "https://www.bulgariandiocese.org/",
    hint: "Bulgarian Eastern Orthodox Diocese (USA/Canada/Australia)",
  },
  {
    label: "Bulgarian Diocese: Parish list (OCA directory)",
    url: "https://www.oca.org/parishes/diocese/BU",
    hint: "Useful listing if the diocese site is hard to use",
  },
  {
    label: "Georgian parishes (US): via Assembly",
    url: "https://www.assemblyofbishops.org/directories/parishes?jur=geo&searchType=jurisdiction",
    hint: "Jurisdiction filter on Assembly directory",
  },
];

function primaryLocatorsFor(jurisdiction: string, ukrainian = false): Locator[] {
  // Keep this intentionally simple: official directories where we can.
  if (jurisdiction === "goarch") {
    return [
      {
        label: "GOARCH parish directory",
        url: "https://www.goarch.org/parishes/",
        hint: "Greek Orthodox Archdiocese of America",
      },
      {
        label: "GOARCH parish directory search",
        url: "https://parishdirectory.goarch.org/",
        hint: "Alternate directory",
      },
      ASSEMBLY_US,
    ];
  }

  if (jurisdiction === "antiochian") {
    return [
      {
        label: "Antiochian: diocese directory",
        url: "https://www.antiochian.org/parishes/diocesedirectory",
        hint: "Antiochian Orthodox Christian Archdiocese",
      },
      {
        label: "Antiochian: parish map",
        url: "https://www.antiochian.org/parishes/map",
        hint: "Interactive map",
      },
      {
        label: "Antiochian Directory",
        url: "https://antiochiandirectory.org/",
        hint: "antiochiandirectory.org",
      },
      ASSEMBLY_US,
    ];
  }

  if (jurisdiction === "rocor") {
    return [
      {
        label: "ROCOR: parish and clergy directory",
        url: "https://directory.stinnocentpress.com/",
        hint: "Russian Orthodox Church Outside Russia",
      },
      ASSEMBLY_US,
    ];
  }

  const EASTERN_CATHOLIC_DIRECTORY: Locator = {
    label: "Eastern Catholic parish directory",
    url: "https://www.byzcath.org/index.php/resources/directories/find-a-parish-mainmenu-112",
    hint: "Byzantine, Melkite, Ukrainian and other Eastern Catholic parishes",
  };

  if (jurisdiction === "melkite") {
    return [
      { label: "Melkite Eparchy of Newton", url: "https://melkite.org/", hint: "Melkite Greek Catholic Church in the U.S." },
      EASTERN_CATHOLIC_DIRECTORY,
    ];
  }

  if (jurisdiction === "ruthenian" && ukrainian) {
    return [
      { label: "Ukrainian Catholic Archeparchy of Philadelphia", url: "https://ukrarcheparchy.us/", hint: "Ukrainian Greek Catholic Church in the U.S." },
      EASTERN_CATHOLIC_DIRECTORY,
    ];
  }

  if (jurisdiction === "ruthenian") {
    return [
      { label: "Byzantine Catholic Archeparchy of Pittsburgh", url: "https://www.archpitt.org/", hint: "Byzantine Catholic Metropolitan Church (Ruthenian)" },
      EASTERN_CATHOLIC_DIRECTORY,
    ];
  }

  // Default / OCA
  return [
    {
      label: "OCA parish directory",
      url: "https://www.oca.org/parishes",
      hint: "Orthodox Church in America",
    },
    ASSEMBLY_US,
  ];
}

// Campus and young adult ministries. OCF is the Assembly of Bishops' campus ministry, open to every Orthodox
// student; Y2AM is the Greek Orthodox Archdiocese's department for youth and young adults.
const OCF: Locator = { label: "Orthodox Christian Fellowship", url: "https://www.ocf.net", hint: "Chapters at many colleges" };
const Y2AM: Locator = { label: "Y2AM", url: "https://www.y2am.org", hint: "Greek Orthodox Archdiocese, youth and young adults" };

function LocatorButtons({ items }: { items: Locator[] }) {
  return (
    <div className={css.locators}>
      {items.map((l) => (
        <Button
          key={l.url}
          asChild
          variant="outline"
          className={classes("btn-wrap", css.locator)}
        >
          <a href={l.url} target="_blank" rel="noopener noreferrer">
            <span className={css.locatorText}>
              <span className={css.locatorLabel}>{l.label}</span>
              {l.hint ? (
                <span className={css.locatorHint}>{l.hint}</span>
              ) : null}
            </span>
            <ExternalLink aria-hidden />
          </a>
        </Button>
      ))}
    </div>
  );
}

export function ParishFinder() {
  const { settings } = useSettings();
  const primary = primaryLocatorsFor(settings.jurisdiction, getTradition(settings) === "ukrainian-catholic");
  const easternCatholic = isEasternCatholic(getTradition(settings));
  const more = uniqueByUrl(MORE_JURISDICTIONS.filter((l) => !primary.some((p) => p.url === l.url)));

  return (
    <div className={css.root}>
      <Card className={css.card}>
        <div className={css.header}>
          <div>
            <h2 className={css.title}>Parish finder</h2>
            <p className={css.lead}>
              Directories for the church chosen in Settings come first.
            </p>
          </div>
        </div>

        <Separator className={css.separator} />

        <div className={css.groups}>
          <div>
            <h3 className={css.groupTitle}>
              Recommended
            </h3>
            <div className={css.groupList}>
              <LocatorButtons items={primary} />
            </div>
          </div>

          <div>
            <p className={css.moreTitle}>
              More jurisdictions
            </p>
            <p className={css.lead}>
              If your parish is not listed above, try the Assembly of Bishops directory.
            </p>
            <div className={css.groupList}>
              <LocatorButtons items={more} />
            </div>
          </div>
        </div>

        <Separator className={css.separator} />

        <div className={css.groups}>
          <div>
            <h3 className={css.groupTitle}>Your first visit</h3>
            <p className={css.lead}>
              {easternCatholic
                ? "The Divine Liturgy step by step, so the service is easier to follow."
                : "What happens at a first service, where to stand, and what to say to the priest afterward."}
            </p>
            <Link to={easternCatholic ? "/learn?tab=liturgy" : "/learn?tab=welcome&stage=visit"} className={css.inlineLink}>
              {easternCatholic ? "Divine Liturgy" : "What to expect at a first visit"}
            </Link>
          </div>

          {/* Eastern Catholics get the same word without the Orthodox campus links. */}
          <div>
            <h3 className={css.groupTitle}>For students and young adults</h3>
            <p className={css.lead}>
              {easternCatholic ? "" : "Many colleges have an Orthodox Christian Fellowship chapter. "}
              After school, or after a move for work or service, ask the priest where young adults meet.
            </p>
            {easternCatholic ? null : (
              <div className={css.groupList}>
                <LocatorButtons items={settings.jurisdiction === "goarch" ? [OCF, Y2AM] : [OCF]} />
              </div>
            )}
          </div>
        </div>

        <div className={css.note}>
          <p className={css.noteText}>
            When visiting, check the parish website for service times. They often change with the season.
          </p>
        </div>
      </Card>
    </div>
  );
}