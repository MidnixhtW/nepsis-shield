import { useRef, useState, type FormEvent } from "react";
import { format } from "date-fns";
import { Trash } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { nextMemorial, parseDay } from "@/lib/memorials";
import { LampButton } from "@/components/app/LampButton";
import { useLitLamps } from "@/lib/vigilLamps";
import { classes } from "@/lib/classes";
import { insertAt, toastUndo } from "@/lib/undoToast";
import css from "./CommemorationList.module.css";
import { useSettings } from "@/hooks/useSettings";
import { getTradition, traditionWord } from "@/lib/tradition";
import {
  getCommemorations,
  setCommemorations,
  type CommemorationEntry,
  type Commemorations,
} from "@/lib/commemorations";

type ListKey = keyof Commemorations;

const lists: Array<{ key: ListKey; title: string; printTitle: string; hint: string; placeholder: string }> = [
  {
    key: "living",
    title: "For the health of",
    printTitle: "For health and salvation",
    hint: "The living: family, friends, your priest, anyone who asked for prayer.",
    placeholder: "Name, e.g. John",
  },
  {
    key: "departed",
    title: "For the repose of",
    printTitle: "For the repose of the departed",
    hint: "The departed, whom the Church remembers with “Memory eternal.”",
    placeholder: "Name, e.g. Anna",
  },
];

// "Reposed Nov 2, 2026 · next: 40th day, Fri Dec 11"
function MemorialLine({ name, reposed, today }: { name: string; reposed: string; today: Date }) {
  const date = parseDay(reposed);
  if (!date) return null;
  const next = nextMemorial(name, reposed, today);
  return (
    <span className={css.memorial}>
      Reposed {format(date, "MMM d, yyyy")}
      {next ? `, next: ${next.label}, ${format(next.date, "EEE MMM d")}` : ""}
    </span>
  );
}

function newId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function NameList({
  config,
  entries,
  onAdd,
  onRemove,
}: {
  config: (typeof lists)[number];
  entries: CommemorationEntry[];
  onAdd: (name: string, note: string, reposed: string) => void;
  onRemove: (id: string) => void;
}) {
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [reposed, setReposed] = useState("");
  const [already, setAlready] = useState<string | null>(null);
  const nameField = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const departed = config.key === "departed";
  const today = new Date();
  const lit = useLitLamps();

  function submit(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    // "John" and "john " are the same name: say so rather than add it twice.
    const same = entries.find((entry) => entry.name.trim().toLowerCase() === trimmed.toLowerCase());
    if (same) {
      setAlready(`${same.name} is already on this list.`);
      return;
    }
    setAlready(null);
    onAdd(trimmed.slice(0, 60), note.trim().slice(0, 80), departed ? reposed : "");
    setName("");
    setNote("");
    setReposed("");
  }

  // After a removal, focus goes to the next name's remove button (or the one before), or to the name field when the
  // list is empty, so a keyboard user is not dropped to the top of the page.
  function remove(id: string) {
    const index = entries.findIndex((entry) => entry.id === id);
    const nextId = (entries[index + 1] ?? entries[index - 1])?.id;
    onRemove(id);
    requestAnimationFrame(() => {
      const next = nextId ? listRef.current?.querySelector<HTMLElement>(`[data-remove="${nextId}"]`) : null;
      (next ?? nameField.current)?.focus();
    });
  }

  return (
    <Card className={css.card}>
      <h3 className={css.listTitle}>{config.title}</h3>
      <p className={css.hint}>{config.hint}</p>

      <form onSubmit={submit} className={classes(css.form, departed && css.formDeparted)}>
        <Input
          ref={nameField}
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setAlready(null);
          }}
          placeholder={config.placeholder}
          aria-label={`Add a name: ${config.title}`}
          aria-describedby={already ? `${config.key}-already` : undefined}
          maxLength={60}
        />
        <Input value={note} onChange={(event) => setNote(event.target.value)} placeholder={departed ? "Note (optional), e.g. my grandmother" : "Note (optional), e.g. illness"} aria-label="Optional note" maxLength={80} />
        {departed ? (
          <div className={css.repose}>
            <Label htmlFor={`${config.key}-reposed`}>Date of repose (optional)</Label>
            <Input
              id={`${config.key}-reposed`}
              type="date"
              value={reposed}
              max={format(today, "yyyy-MM-dd")}
              onChange={(event) => setReposed(event.target.value)}
              aria-describedby={`${config.key}-reposed-hint`}
            />
            <p id={`${config.key}-reposed-hint`} className={css.reposeHint}>Adds the 3rd, 9th and 40th days and the anniversaries.</p>
          </div>
        ) : null}
        <Button type="submit" disabled={!name.trim()}>
          Add
        </Button>
      </form>
      <p id={`${config.key}-already`} role="status" className={css.hint}>{already}</p>

      {entries.length ? (
        <ul ref={listRef} className={css.names}>
          {entries.map((entry) => (
            <li key={entry.id} data-entry={entry.id} className={css.name}>
              <LampButton id={entry.id} name={entry.name} lit={lit.has(entry.id)} />
              <span className={css.nameText}>
                <span className={classes("scripture-text", css.nameLabel)}>{entry.name}</span>
                {entry.note ? <span className={css.note}>{entry.note}</span> : null}
                {departed && entry.reposed ? <MemorialLine name={entry.name} reposed={entry.reposed} today={today} /> : null}
              </span>
              <Button type="button" variant="ghost" size="icon" className={css.remove} aria-label={`Remove ${entry.name}`} data-remove={entry.id} onClick={() => remove(entry.id)}>
                <Trash />
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className={css.empty}>No names yet. Add one above and it is remembered in the daily prayers.</p>
      )}
    </Card>
  );
}

// Names of the living and departed, prayed in the daily flow and printable for church.
export function CommemorationList() {
  const [list, setList] = useState<Commemorations>(getCommemorations);
  const { settings } = useSettings();

  function update(next: Commemorations) {
    setCommemorations(next);
    setList(next);
  }

  const hasNames = list.living.length > 0 || list.departed.length > 0;

  return (
    <div className={css.page}>
      <Card className={css.card}>
        <h2 className={css.title}>Names to remember</h2>
        <p className={css.intro}>
          {traditionWord(getTradition(settings))} Christians pray by name for the living and the departed. Names here are prayed in the daily prayers. Light a lamp when you pray for someone. Kept on this device only.
        </p>
        <div className={css.printAction}>
          <Button type="button" variant="outline" disabled={!hasNames} onClick={() => window.print()}>
            Print for church
          </Button>
        </div>
      </Card>

      {lists.map((config) => (
        <NameList
          key={config.key}
          config={config}
          entries={list[config.key]}
          onAdd={(name, note, reposed) =>
            update({
              ...list,
              [config.key]: [...list[config.key], { id: newId(), name, ...(note ? { note } : {}), ...(reposed ? { reposed } : {}) }],
            })
          }
          onRemove={(id) => {
            const index = list[config.key].findIndex((entry) => entry.id === id);
            const removed = list[config.key][index];
            update({ ...list, [config.key]: list[config.key].filter((entry) => entry.id !== id) });
            if (!removed) return;
            toastUndo(`${removed.name} was removed from the list.`, () => {
              const current = getCommemorations();
              if (current[config.key].some((entry) => entry.id === removed.id)) return;
              update({ ...current, [config.key]: insertAt(current[config.key], index, removed) });
              // Focus the restored name's lamp, since the Undo button that had focus is gone with its toast.
              requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-entry="${removed.id}"] button`)?.focus());
            });
          }}
        />
      ))}

      {/* Only this sheet prints: the traditional two lists under a cross, without notes. */}
      <section className="commemoration-print" aria-hidden>
        <p className="commemoration-print-cross">☦</p>
        {lists.map((config) =>
          list[config.key].length ? (
            <div key={config.key} className="commemoration-print-list">
              <h2>{config.printTitle}</h2>
              <ul>
                {list[config.key].map((entry) => (
                  <li key={entry.id}>{entry.name}</li>
                ))}
              </ul>
            </div>
          ) : null,
        )}
      </section>
    </div>
  );
}
