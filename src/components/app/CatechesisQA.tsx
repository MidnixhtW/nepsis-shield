import { useMemo, useState } from "react";
import { Link } from "react-router";
import { ExternalLink, Search } from "@/components/icons";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { EmptyState } from "@/components/app/EmptyState";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { QA_ITEMS, type Category, type QA } from "@/content/catechesisQuestions";
import { useSettings } from "@/hooks/useSettings";
import { getTradition, isEasternCatholic } from "@/lib/tradition";
import css from "./CatechesisQA.module.css";

function practicalToolFor(item: QA) {
  const text = `${item.category} ${item.q}`.toLowerCase();

  if (text.includes("confession") || text.includes("repent")) {
    return { label: "Open confession prep", to: "/pray?tab=prep" };
  }

  if (text.includes("bible") || text.includes("scripture") || text.includes("liturgy") || text.includes("service")) {
    return { label: "Open readings", to: "/read?read=daily" };
  }

  if (text.includes("fast") || text.includes("daily") || text.includes("service") || text.includes("field")) {
    return { label: "Open the life and service guide", to: "/field-manual" };
  }

  return { label: "Open prayer tools", to: "/pray?tab=prayers" };
}

// One question: the answer, a way to put it into practice in the app, and the OCA page it comes from.
function QAItem({ item, value }: { item: QA; value: string }) {
  const tool = practicalToolFor(item);

  return (
    <AccordionItem value={value}>
      <AccordionTrigger className={css.questionTrigger}>
        <span className={css.question}>{item.q}</span>
      </AccordionTrigger>
      <AccordionContent>
        <p className={css.answer}>{item.a}</p>
        <div className={css.answerActions}>
          <Button asChild size="sm">
            <Link to={tool.to}>
              {tool.label}
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="btn-wrap">
            <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
              {item.sourceLabel} <ExternalLink aria-hidden />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </Button>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

function normalize(s: string) {
  return s.trim().toLowerCase();
}

function categoryOrder(c: Exclude<Category, "All">) {
  const order: Array<Exclude<Category, "All">> = [
    "Daily life",
    "Prayer",
    "Worship",
    "Sacraments",
    "Scripture",
    "Saints & icons",
    "Parish life",
    "Liturgical year",
    "Liturgical arts",
    "Church history",
    "Other Christians",
    "Priesthood & monasticism",
    "Death & funerals",
  ];
  return order.indexOf(c) === -1 ? 999 : order.indexOf(c);
}

export function CatechesisQA() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("All");
  const { settings } = useSettings();
  const easternCatholic = isEasternCatholic(getTradition(settings));
  // Answers written for an Orthodox reader are left out for Eastern Catholics.
  const items = useMemo(
    () => (easternCatholic ? QA_ITEMS.filter((item) => item.audience !== "orthodox") : QA_ITEMS),
    [easternCatholic],
  );

  const categories = useMemo(() => {
    const set = new Set<Exclude<Category, "All">>();
    for (const item of items) set.add(item.category);
    return Array.from(set).sort((a, b) => categoryOrder(a) - categoryOrder(b));
  }, [items]);

  const countsByCategory = useMemo(() => {
    const counts = new Map<Category, number>();
    counts.set("All", items.length);
    for (const c of categories) counts.set(c, 0);
    for (const item of items) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return counts;
  }, [categories, items]);

  const filtered = useMemo(() => {
    const q = normalize(query);
    return items.filter((item) => {
      const categoryOk = category === "All" ? true : item.category === category;
      if (!categoryOk) return false;
      if (!q) return true;
      const hay = `${item.q}\n${item.a}\n${item.sourceLabel}\n${item.sourceUrl}`.toLowerCase();
      return hay.includes(q);
    });
  }, [query, category, items]);

  const grouped = useMemo(() => {
    const map = new Map<Exclude<Category, "All">, QA[]>();
    for (const c of categories) map.set(c, []);
    for (const item of filtered) map.get(item.category)?.push(item);
    return map;
  }, [filtered, categories]);

  function selectCategory(value: string) {
    if (value === "All") {
      setCategory("All");
      return;
    }

    if (categories.includes(value as Exclude<Category, "All">)) {
      setCategory(value as Exclude<Category, "All">);
    }
  }

  function clear() {
    setQuery("");
    setCategory("All");
  }

  return (
    <div className={css.root}>
      <Card className={css.card}>
        <h2 className={css.title}>Questions and answers</h2>
        <p className={css.meta}>Short answers from the OCA, each with a link to the full page.</p>

        <div className={css.filters}>
          <div className={css.field}>
            <Label htmlFor="qa-search" className={css.label}>
              Search
            </Label>
            <div className={css.searchBox}>
              <Search aria-hidden className={css.searchIcon} />
              <Input
                id="qa-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Confession, icons, fasting"
                className={css.searchInput}
              />
            </div>
          </div>

          <div className={css.field}>
            <Label htmlFor="qa-category" className={css.label}>
              Category
            </Label>
            <div className={css.categoryRow}>
              <Select value={category} onValueChange={selectCategory}>
                <SelectTrigger id="qa-category" className={css.categoryTrigger}>
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent className={css.categoryMenu}>
                  <SelectItem value="All">All ({countsByCategory.get("All") ?? 0})</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c} ({countsByCategory.get(c) ?? 0})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button type="button" variant="outline" onClick={clear}>
                Clear
              </Button>
            </div>
          </div>
        </div>

        <div className={css.summary}>
          <p className={css.count} aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "question" : "questions"}
          </p>
          <a
            href="https://www.oca.org/questions"
            target="_blank"
            rel="noopener noreferrer"
            className={css.allLink}
          >
            All OCA questions <ExternalLink aria-hidden />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </Card>

      {!filtered.length ? (
        <EmptyState
          icon={<Search />}
          title="No matching questions"
          description="Try a shorter word, or choose All."
          action={
            <Button type="button" variant="outline" onClick={clear}>
              Clear filters
            </Button>
          }
        />
      ) : (
        (category === "All" ? categories : [category as Exclude<Category, "All">]).map((c) => {
          const group = grouped.get(c) ?? [];
          if (!group.length) return null;
          return (
            <Card key={c} className={css.card}>
              <h3 className={css.groupTitle}>{c}</h3>
              <p className={css.meta}>
                {group.length} {group.length === 1 ? "question" : "questions"}
              </p>
              <Accordion type="multiple" className={css.group}>
                {group.map((item, idx) => (
                  <QAItem key={`${c}:${item.q}:${idx}`} item={item} value={`${c}:${idx}`} />
                ))}
              </Accordion>
            </Card>
          );
        })
      )}
    </div>
  );
}
