import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ReaderFontSizeSlider } from "@/components/app/ReaderFontSizeSlider";
import { SERVICES, loadBookServices, type ServiceInfo } from "@/content/services";
import { useSettings } from "@/hooks/useSettings";
import type { ServiceBlock } from "@/content/services/types";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import { classes } from "@/lib/classes";
import { serviceNarration } from "@/content/services/narration";
import { clipUrl, useReader } from "@/lib/narration";
import { spokenText } from "@/lib/narrationText";
import { FavoriteStar } from "@/components/app/FavoriteStar";
import { AddToMyPrayers } from "@/components/app/AddToMyPrayers";
import { serviceTitle } from "@/lib/myPrayers";
import { placementKey, serviceFit } from "@/lib/prayerPlacement";
import css from "./ServicesLibrary.module.css";
import { ListenButton } from "@/components/app/ListenButton";

const FONT_KEY = "services:font-size";

// The Church's own services to pray at home: Compline, the Hours, the Akathist, canons and the Panikhida.
export function ServicesLibrary() {
  const [params, setParams] = useSearchParams();
  const { settings } = useSettings();
  const bookServices = useBookServices(settings.westernRite);
  const services = bookServices ? [...SERVICES, ...bookServices] : SERVICES;
  const requested = params.get("service");
  const active = services.find((service) => service.id === requested) ?? null;

  function open(id: string | null) {
    const next = new URLSearchParams(params);
    if (id) next.set("service", id);
    else next.delete("service");
    setParams(next);
    window.scrollTo({ top: 0 });
  }

  if (active) return <ServiceReader service={active} onBack={() => open(null)} />;

  return (
    <div className={css.stack}>
      <Card className={css.introCard}>
        <p className={css.body}>
          The services below are the Church's own prayer, said in monasteries and parishes every day. At home, read the parts marked for the Reader and the Choir, and leave out the priest's blessings. Your parish may use a different translation.
        </p>
      </Card>
      <div className={css.services}>
        {services.map((service) => (
          <Card key={service.id} className={css.service}>
            <h2 className={css.serviceTitle}>{service.title}</h2>
            <p className={css.serviceMeta}>
              <span>{service.when}</span>
              <span className={css.serviceMinutes}>{service.minutes}</span>
            </p>
            <p className={css.serviceSummary}>{service.summary}</p>
            <Button type="button" variant="outline" className={css.pray} onClick={() => open(service.id)} aria-label={`Pray ${service.title}`}>
              Pray
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}

// The Western Rite offices from the church prayer books, loaded only for those who pray the Western Rite.
function useBookServices(western: boolean) {
  const [list, setList] = useState<ServiceInfo[] | null>(null);
  useEffect(() => {
    if (!western) {
      setList(null);
      return;
    }
    let current = true;
    loadBookServices().then(
      (loaded) => current && setList(loaded),
      () => current && setList([]),
    );
    return () => {
      current = false;
    };
  }, [western]);
  return list;
}

function readFontSize() {
  const stored = getStoredItem<number>(FONT_KEY);
  return typeof stored === "number" && stored >= 14 && stored <= 22 ? stored : 17;
}

function ServiceReader({ service, onBack }: { service: ServiceInfo; onBack: () => void }) {
  const [blocks, setBlocks] = useState<ServiceBlock[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [fontSize, setFontSize] = useState(readFontSize);
  const [reader] = useReader();
  const narration = useMemo(
    () => serviceNarration(blocks ?? []).map((lines) => ({ text: spokenText(lines), audio: clipUrl(reader, lines) })),
    [blocks, reader],
  );

  useEffect(() => {
    let cancelled = false;
    setBlocks(null);
    setFailed(false);
    service
      .load()
      .then((module) => !cancelled && setBlocks(module.default.blocks))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [service]);

  const sections = useMemo(
    () => (blocks ?? []).flatMap((block, index) => (block.kind === "heading" ? [{ index, text: block.text }] : [])),
    [blocks],
  );

  function changeFont(next: number) {
    setFontSize(next);
    setStoredItem(FONT_KEY, next);
  }

  function goTo(index: string) {
    // A script-driven smooth scroll ignores the CSS reduced-motion rule, so check both settings here.
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("a11y-reduce-motion");
    document.getElementById(`service-part-${index}`)?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
  }

  // Read the service aloud part by part: the chosen reader's recording where there is one, the phone's voice otherwise.
  // Instructions are skipped. The player bar keeps going between screens.
  return (
    <article className={css.stack} aria-labelledby="service-title">
      <div>
        <Button type="button" variant="ghost" size="sm" onClick={onBack}>
          All services
        </Button>
      </div>
      <Card className={css.introCard}>
        <div className={css.readerHeader}>
          <h2 id="service-title" className={css.readerTitle}>{service.title}</h2>
          <FavoriteStar to={`/pray?tab=services&service=${service.id}`} label={service.title} />
        </div>
        <p className={css.readerWhen}>{service.when}</p>
        <p className={css.readerSummary}>{service.summary}</p>
        <div className={css.readerControls}>
          {sections.length > 1 ? (
            <label className={css.control}>
              Go to
              <select
                className={css.partSelect}
                defaultValue=""
                onChange={(event) => event.target.value && goTo(event.target.value)}
              >
                <option value="" disabled>Choose a part</option>
                {sections.map((section) => (
                  <option key={section.index} value={section.index}>{section.text}</option>
                ))}
              </select>
            </label>
          ) : <span />}
          <div className={css.control}>
            Text size
            <ReaderFontSizeSlider value={fontSize} onChange={changeFont} label="Service text size" />
          </div>
        </div>
        {blocks ? <ListenButton name={service.title} parts={narration} className={css.readAloud} /> : null}
      </Card>

      <Card className={css.textCard}>
        {failed ? (
          <p className={css.status}>This service did not open. It needs a signal the first time. Prayers on Pray still work offline.</p>
        ) : !blocks ? (
          <p className={css.status} role="status">Opening {service.title}…</p>
        ) : (
          <div className={css.text} style={{ fontSize }}>
            {blocks.map((block, index) => (
              <ServiceBlockView key={index} block={block} index={index} service={service} />
            ))}
          </div>
        )}
      </Card>
      <p className={css.source}>Text: {service.source}</p>
    </article>
  );
}

// A part of a service that can be said in the daily prayers (prayerPlacement.ts) has "Add to my prayers" by its heading.
function AddPart({ service, text }: { service?: ServiceInfo; text: string }) {
  const fit = service ? serviceFit(service.id, text) : null;
  if (!service || !fit) return null;
  return (
    <AddToMyPrayers
      prayer={{ id: `service:${service.id}:${placementKey(text)}`, title: serviceTitle(service.title, text), fit }}
      className={css.addPart}
    />
  );
}

/** One block of a service as the reader shows it. Without a service, no part offers "Add to my prayers". */
export function ServiceBlockView({ block, index, service }: { block: ServiceBlock; index: number; service?: ServiceInfo }) {
  switch (block.kind) {
    case "heading":
      return (
        <>
          <h3 id={`service-part-${index}`} className={css.partHeading}>
            {block.text}
          </h3>
          <AddPart service={service} text={block.text} />
        </>
      );
    case "subheading":
      return (
        <>
          <h4 className={css.partSubheading}>{block.text}</h4>
          <AddPart service={service} text={block.text} />
        </>
      );
    case "rubric":
      return <p className={classes("rubric", css.rubric)}>{block.text}</p>;
    case "refrain":
      return <p className={classes("scripture-text", css.refrain)}>{block.text}</p>;
    case "verse":
      return (
        <p className={classes("scripture-text", css.prayer)}>
          {block.text.split("\n").map((line, i) => (
            <span key={i} className={classes(css.line, i > 0 && !line.startsWith("  ") && css.lineSpaced, line.startsWith("  ") && css.lineIndented)}>{line.trim()}</span>
          ))}
        </p>
      );
    default:
      return (
        <p className={classes("scripture-text", css.prayer)}>
          {block.who ? <span className={css.who}>{block.who}</span> : null}
          {block.text}
        </p>
      );
  }
}
