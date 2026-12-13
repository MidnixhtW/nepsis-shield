import { useMemo, useState } from "react";
import { Link } from "react-router";
import { BookOpen, Crosshair, ExternalLink, Hand, Search, SearchX, ShieldCheck } from "lucide-react";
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

function practicalToolFor(item: QA) {
  const text = `${item.category} ${item.q}`.toLowerCase();

  if (text.includes("confession") || text.includes("repent")) {
    return { label: "Open confession prep", to: "/pray?tab=prep", icon: <ShieldCheck className="h-4 w-4" /> };
  }

  if (text.includes("bible") || text.includes("scripture") || text.includes("liturgy") || text.includes("service")) {
    return { label: "Open readings", to: "/read?read=daily", icon: <BookOpen className="h-4 w-4" /> };
  }

  if (text.includes("fast") || text.includes("daily") || text.includes("service") || text.includes("field")) {
    return { label: "Open the life and service guide", to: "/field-manual", icon: <Crosshair className="h-4 w-4" /> };
  }

  return { label: "Open prayer tools", to: "/pray?tab=prayers", icon: <Hand className="h-4 w-4" /> };
}

// One question: the answer, a way to put it into practice in the app, and the OCA page it comes from.
function QAItem({ item, value }: { item: QA; value: string }) {
  const tool = practicalToolFor(item);

  return (
    <AccordionItem value={value}>
      <AccordionTrigger className="text-left">
        <span className="pr-3">{item.q}</span>
      </AccordionTrigger>
      <AccordionContent>
        <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{item.a}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button asChild size="sm">
            <Link to={tool.to}>
              {tool.icon}
              {tool.label}
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="btn-wrap">
            <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
              {item.sourceLabel} <ExternalLink aria-hidden className="h-4 w-4" />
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
    <div className="grid gap-4">
      <Card className="py-5">
        <h2 className="text-xl font-semibold tracking-tight">Questions and answers</h2>
        <p className="mt-1 text-sm text-muted-foreground">Short answers from the OCA, each with a link to the full page.</p>

        <div className="mt-4 grid gap-3 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div className="grid gap-2">
            <Label htmlFor="qa-search" className="text-sm font-medium text-foreground">
              Search
            </Label>
            <div className="relative">
              <Search aria-hidden className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="qa-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Confession, icons, fasting"
                className="h-11 pl-10"
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="qa-category" className="text-sm font-medium text-foreground">
              Category
            </Label>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Select value={category} onValueChange={selectCategory}>
                <SelectTrigger id="qa-category" className="h-11">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent className="max-h-[60vh]">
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

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "question" : "questions"}
          </p>
          <a
            href="https://www.oca.org/questions"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 text-sm text-foreground underline decoration-border underline-offset-[3px] hover:decoration-foreground"
          >
            All OCA questions <ExternalLink aria-hidden className="h-3.5 w-3.5" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </Card>

      {!filtered.length ? (
        <EmptyState
          icon={<SearchX className="h-5 w-5" />}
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
            <Card key={c} className="py-5">
              <h3 className="text-base font-semibold tracking-tight">{c}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {group.length} {group.length === 1 ? "question" : "questions"}
              </p>
              <Accordion type="multiple" className="mt-2 w-full">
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
