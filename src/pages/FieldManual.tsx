import { Link, useSearchParams } from "react-router";
import { useEffect, useState } from "react";
import { Search } from "@/components/icons";
import { CrisisResources } from "@/components/app/CrisisResources";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { responderModeLabels, useResponderMode } from "@/lib/responderMode";
import { manualEntries as entries, roleSections } from "@/content/fieldManual";
import { toast } from "sonner";
import { PageContainer } from "@/components/app/PageContainer";
import { PageHead } from "@/components/app/PageHead";
import { classes } from "@/lib/classes";
import { useSettings } from "@/hooks/useSettings";
import { getTradition, isEasternCatholic } from "@/lib/tradition";
import css from "./FieldManual.module.css";
import { AddToMyPrayers } from "@/components/app/AddToMyPrayers";
import { ListenButton } from "@/components/app/ListenButton";
import { roleTitle } from "@/lib/myPrayers";
import { GUIDE_FITS, ROLE_BRIEF_FIT } from "@/lib/prayerPlacement";

async function copyText(label: string, text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${label} copied.`);
  } catch {
    toast.error("Couldn't copy text.");
  }
}

// Text a search can match, so "angry", "night shift" or "after a call" finds the right card.
function haystack(...parts: Array<string | string[]>) {
  return parts.flat().join(" ").toLowerCase();
}

export default function FieldManual() {
  const [query, setQuery] = useState("");
  const [mode] = useResponderMode();
  const { settings } = useSettings();
  const easternCatholic = isEasternCatholic(getTradition(settings));
  // ?open= opens one situation or role brief, as the prayer search links to it.
  const [params] = useSearchParams();
  const open = params.get("open") ?? "";
  const openEntry = entries.some((entry) => entry.id === open) ? open : undefined;
  const openRole = roleSections.some((section) => section.mode === open) ? open : undefined;
  useEffect(() => {
    if (open) document.getElementById(`manual-${open}`)?.scrollIntoView({ block: "start" });
  }, [open]);
  const q = query.trim().toLowerCase();
  const shownEntries = q ? entries.filter((e) => haystack(e.title, e.subtitle, e.prayer, e.practice).includes(q)) : entries;
  const shownRoles = q
    ? roleSections.filter((r) => haystack(r.title, r.focus, r.prayer, r.checklist, r.after, responderModeLabels[r.mode]).includes(q))
    : roleSections;
  const nothing = q && !shownEntries.length && !shownRoles.length;

  return (
    <PageContainer width="wide">
      <PageHead
        title="Life and service guide"
        parent={{ to: "/learn", label: "Learn" }}
        actions={
          <Button asChild variant="outline" size="sm"><Link to="/pray?tab=prayers">Open prayer book</Link></Button>
        }
      />

      <p className={css.intro}>
        Short prayers and checklists for ordinary life, families, military, first responders, public safety, medical
        teams and chaplains.
      </p>

      <div className={css.cards}>
        {/* Search first: someone under pressure should reach their card in two taps, not by scrolling. */}
        <Card className={css.searchCard}>
          <label htmlFor="manual-search" className={css.searchLabel}>Search the guide</label>
          <div className={css.searchField}>
            <Search className={css.searchIcon} />
            <Input
              id="manual-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try: anger, fear, grief"
              className={css.searchInput}
              autoComplete="off"
            />
          </div>
          {q ? (
            <p role="status" className={css.status}>
              {nothing ? "Nothing matches. Try a simpler word, or open the prayer book." : `${shownEntries.length + shownRoles.length} found`}
            </p>
          ) : null}
        </Card>

        {shownEntries.length ? (
          <Card className={css.card}>
            <h2 className={css.cardTitle}>Situations</h2>
            <p className={css.cardLead}>Open the one you are in for a prayer and what to do next.</p>
            <Accordion type="single" collapsible className={css.accordion} defaultValue={q && shownEntries.length === 1 ? shownEntries[0].id : openEntry} key={`entries-${q}-${open}`}>
              {shownEntries.map((entry) => (
                <AccordionItem key={entry.id} value={entry.id} id={`manual-${entry.id}`}>
                  <AccordionTrigger className={css.trigger}>
                    <span>{entry.title}</span>
                  </AccordionTrigger>
                  <AccordionContent className={css.content}>
                    <div className={css.entry}>
                      <div>
                        <p className={css.subtitle}>{entry.subtitle}</p>
                        <ListenButton name={entry.title} lines={[entry.prayer]} />
                        <p className={classes("scripture-text", css.prayer)}>{entry.prayer}</p>
                        {GUIDE_FITS[entry.id] ? (
                          <AddToMyPrayers prayer={{ id: `guide:${entry.id}`, title: entry.title, fit: GUIDE_FITS[entry.id] }} className={css.addToPrayers} />
                        ) : null}
                      </div>
                      <div>
                        <h3 className={css.subheading}>Practice</h3>
                        <ol className={classes(css.steps, css.practice)}>
                          {entry.practice.map((item) => <li key={item}>{item}</li>)}
                        </ol>
                      </div>
                      <Button type="button" variant="outline" className={css.copy} onClick={() => copyText(entry.title, `${entry.title}\n\n${entry.prayer}\n\nPractice:\n${entry.practice.map((item, i) => `${i + 1}. ${item}`).join("\n")}`)}>
                        Copy prayer
                      </Button>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Card>
        ) : null}

        {shownRoles.length ? (
          <Card className={css.card}>
            <h2 className={css.cardTitle}>Prayers by role</h2>
            <p className={css.cardLead}>For before a shift or after a call. Your role from Settings is open below.</p>
            <Accordion type="single" collapsible className={css.accordion} defaultValue={q && shownRoles.length === 1 ? shownRoles[0].mode : (openRole ?? mode)} key={`roles-${q}-${open}`}>
              {shownRoles.map((section) => {
                const copy = `${section.title}\n${section.focus}\n\nPrayer:\n${section.prayer}\n\nChecklist:\n${section.checklist.map((item, i) => `${i + 1}. ${item}`).join("\n")}\n\nAfter:\n${section.after}`;
                return (
                  <AccordionItem key={section.mode} value={section.mode} id={`manual-${section.mode}`}>
                    <AccordionTrigger className={css.trigger}>
                      <span>{responderModeLabels[section.mode]}</span>
                    </AccordionTrigger>
                    <AccordionContent className={css.content}>
                      <div>
                        <p className={css.focus}>{section.focus}</p>
                        <ListenButton name={roleTitle(section.title)} lines={[section.prayer]} />
                        <blockquote className={classes("scripture-text", css.briefPrayer)}>{section.prayer}</blockquote>
                        <AddToMyPrayers prayer={{ id: `role:${section.mode}`, title: roleTitle(section.title), fit: ROLE_BRIEF_FIT }} className={css.addToPrayers} />
                        <ul className={classes(css.steps, css.checklist)}>
                          {section.checklist.map((item) => <li key={item}>{item}</li>)}
                        </ul>
                        <p className={css.after}><span className={css.afterLabel}>After:</span> {section.after}</p>
                        <Button type="button" size="sm" variant="outline" className={css.copyBrief} onClick={() => copyText(section.title, copy)}>
                          Copy prayer and steps
                        </Button>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </Card>
        ) : null}

        <Card className={css.card}>
          <h2 className={css.cardTitle}>Prayer and care together</h2>
          <p className={css.careText}>
            These are original short prayers and practical prompts. They support prayer; they do not replace emergency procedures, pastoral care, or clinical support. {easternCatholic
              ? "For confession, fasting and Communion, speak with your priest."
              : "For confession, fasting, Communion or reception into Orthodoxy, speak with an Orthodox priest. If you are not Orthodox, you are welcome to use these prayers and to speak with your pastor or chaplain."}
          </p>
          <CrisisResources />
        </Card>
      </div>
    </PageContainer>
  );
}
