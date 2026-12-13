import { useEffect, useMemo, useState } from "react";
import { useDailyCalendar } from "@/hooks/useDailyCalendar";
import { DailyContentStatus } from "@/components/app/DailyContentStatus";
import { format } from "date-fns";
import { ExternalLink, KeyRound, PenLine, Trash2 } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  cleanupStoredByPrefix,
  clearStoredByPrefix,
  getLegacyPlaintextSensitiveNote,
  getStoredItem,
  setStoredItem,
} from "@/lib/deviceStorage";
import type { EncryptedBlob } from "@/lib/cryptoVault";
import { decryptString, encryptString } from "@/lib/cryptoVault";
import { isStrongPassphrase, strongPassphraseMessage } from "@/lib/passphraseStrength";
import { toast } from "sonner";
import { PassphraseMeter } from "@/components/app/PassphraseMeter";

function keyForDay(dayKey: string) {
  return `reflection:${dayKey}`;
}

function saveEnabledKey() {
  return "privacy:reflection_save";
}

const NOTE_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

type StoredNote = string | { enc: 1; blob: EncryptedBlob };

export function DailyReflection() {
  const { today, query: q, retry } = useDailyCalendar();
  // Keep an open journal attached to its original day when the calendar rolls over.
  const [dayKey] = useState(() => format(today, "yyyy-MM-dd"));

  const [note, setNote] = useState("");
  const [saveEnabled, setSaveEnabled] = useState(false);
  // Held in memory only, never written to storage.
  const [passphrase, setPassphrase] = useState("");
  const [locked, setLocked] = useState(false);
  const [legacyPlaintextNote, setLegacyPlaintextNote] = useState<string | null>(null);

  useEffect(() => {
    cleanupStoredByPrefix("reflection:", NOTE_TTL_MS);

    const saved = getStoredItem<boolean>(saveEnabledKey());
    setSaveEnabled(saved ?? false);
  }, []);

  useEffect(() => {
    setStoredItem(saveEnabledKey(), saveEnabled);
    if (saveEnabled) setLocked(true);
  }, [saveEnabled]);

  useEffect(() => {
    if (!saveEnabled) return;

    const legacy = getLegacyPlaintextSensitiveNote(keyForDay(dayKey));
    if (legacy !== null) {
      setLegacyPlaintextNote(legacy);
      setNote("");
      setLocked(true);
      return;
    }

    setLegacyPlaintextNote(null);
    if (getStoredItem<StoredNote>(keyForDay(dayKey))) setLocked(true);
  }, [dayKey, saveEnabled]);

  async function migrateLegacyPlaintextNote() {
    if (!saveEnabled || legacyPlaintextNote === null) return;

    if (!isStrongPassphrase(passphrase)) {
      toast.error(strongPassphraseMessage);
      return;
    }

    try {
      const blob = await encryptString(legacyPlaintextNote, passphrase);

      setStoredItem(
        keyForDay(dayKey),
        { enc: 1, blob } satisfies StoredNote,
        { ttlMs: NOTE_TTL_MS },
      );
      setNote(legacyPlaintextNote);
      setLegacyPlaintextNote(null);
      setLocked(false);
      toast.success("Older note encrypted.");
    } catch {
      toast.error("Couldn't encrypt the older note.");
    }
  }

  async function unlockAndLoad() {
    if (!saveEnabled) return;

    if (legacyPlaintextNote !== null) {
      await migrateLegacyPlaintextNote();
      return;
    }

    if (!isStrongPassphrase(passphrase)) {
      toast.error(strongPassphraseMessage);
      return;
    }

    const stored = getStoredItem<StoredNote>(keyForDay(dayKey));

    if (!stored || typeof stored === "string") {
      setLocked(false);
      return;
    }

    try {
      const raw = await decryptString(stored.blob, passphrase);
      setNote(raw);
      setLocked(false);
      toast.success("Journal unlocked for this session.");
    } catch {
      toast.error("Couldn't unlock. Check your passphrase.");
    }
  }

  useEffect(() => {
    if (!saveEnabled) return;

    (async () => {
      try {
        // While locked, the stored note is ciphertext this session cannot read, so leave it alone.
        if (locked) return;
        if (!passphrase || !isStrongPassphrase(passphrase)) return;

        const blob = await encryptString(note, passphrase);

        setStoredItem(
          keyForDay(dayKey),
          { enc: 1, blob } satisfies StoredNote,
          { ttlMs: NOTE_TTL_MS },
        );
      } catch {
        toast.error("Couldn't save securely.");
      }
    })();
  }, [note, dayKey, saveEnabled, passphrase, locked]);

  const saveStatus = !saveEnabled ? "Not saved" : locked ? "Locked" : "Encrypted";
  const saveStatusClass = !saveEnabled
    ? "text-muted-foreground"
    : locked
      ? "text-accent"
      : "text-success";

  const prompt = useMemo(() => {
    if (!q.data) return "";

    const isFast = !q.data.fasting.description.toLowerCase().includes("no fast");
    const saint = q.data.saints[0];
    if (isFast) {
      return `How can I practice mercy today, in my words, my attention, and my meals?${saint ? ` (Remembering: ${saint})` : ""}`;
    }
    return `Where do I need to slow down and pray today?${saint ? ` (Remembering: ${saint})` : ""}`;
  }, [q.data]);

  return (
    <Card className="py-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Reflection</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            One question for the day and a few honest sentences. Journal date: {dayKey}.
            {dayKey !== format(today, "yyyy-MM-dd") ? " Your open note stays on this date; reopen Reflection to start today’s note." : ""}
          </p>
        </div>
        <p className={`shrink-0 text-sm font-medium ${saveStatusClass}`}>{saveStatus}</p>
      </div>

      <Separator className="my-4" />
      <DailyContentStatus date={today} data={q.data} failed={q.isError} refreshing={q.isFetching} onRetry={retry} />

      {q.isLoading ? (
        <p className="text-sm text-muted-foreground">Loading today…</p>
      ) : q.data ? (
        <div className="grid gap-4">
          <p className="text-base leading-relaxed">{prompt}</p>

          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="privacy">
              <AccordionTrigger className="text-left">Privacy and saving</AccordionTrigger>
              <AccordionContent>
                <p className="text-sm leading-relaxed">
                  Journal notes are private. If you turn saving on, notes are encrypted and kept on this device. Your passphrase is needed to read them and is never stored.
                </p>

                <div className="mt-3 flex min-h-11 items-center justify-between gap-3 border-y border-border py-3">
                  <div>
                    <p className="text-sm font-medium">Save on this device (encrypted)</p>
                    <p className="text-sm text-muted-foreground">Off unless you turn it on.</p>
                  </div>
                  <Switch aria-label="Save reflection encrypted on this device" checked={saveEnabled} onCheckedChange={setSaveEnabled} />
                </div>

                {saveEnabled ? (
                  <div className="mt-4">
                    {legacyPlaintextNote !== null ? (
                      <p className="mb-3 text-sm leading-relaxed text-destructive">
                        A note from an older version of the app was found unencrypted. It stays hidden until you enter a passphrase and encrypt it.
                      </p>
                    ) : null}
                    <p className="text-sm font-medium text-foreground">Passphrase, kept only while the app is open</p>
                    <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
                      <div className="relative flex-1">
                        <KeyRound aria-hidden className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          type="password"
                          aria-label="Reflection encryption passphrase"
                          value={passphrase}
                          onChange={(e) => setPassphrase(e.target.value)}
                          placeholder="Enter a strong passphrase"
                          className="h-11 pl-10"
                        />
                      </div>
                      <Button type="button" className="h-11" onClick={unlockAndLoad} disabled={!passphrase}>
                        {legacyPlaintextNote !== null ? "Encrypt older note" : "Unlock"}
                      </Button>
                    </div>
                    <PassphraseMeter passphrase={passphrase} className="mt-3" />
                    <p className="mt-2 text-sm text-muted-foreground">
                      Use at least 12 characters. A short or common passphrase can be guessed by anyone who gets this phone&rsquo;s storage or a backup.
                    </p>
                  </div>
                ) : null}

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => {
                      clearStoredByPrefix("reflection:");
                      setNote("");
                      setLegacyPlaintextNote(null);
                      setLocked(false);
                      toast.success("Saved reflections deleted.");
                    }}
                  >
                    <Trash2 className="h-4 w-4" /> Delete saved notes
                  </Button>
                  <p className="text-sm text-muted-foreground">Notes are deleted after 30 days.</p>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <div>
            <p className="text-sm font-medium text-foreground">Journal</p>
            <Textarea
              aria-label={`Reflection journal for ${dayKey}`}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Two or three honest sentences is enough."
              className="mt-2 min-h-32"
              disabled={saveEnabled && locked}
            />
            <p className="mt-2 text-sm text-muted-foreground">
              {!saveEnabled
                ? "Not saved. This text is lost if you leave or refresh."
                : locked
                  ? "Locked. Enter your passphrase to view or edit saved notes."
                  : "Saved, encrypted, on this device."}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={() => {
                if (legacyPlaintextNote !== null) {
                  toast.error("Encrypt the older note before writing.");
                  return;
                }
                setNote((n) => (n ? n : `${prompt}\n\n` + "• "));
                if (saveEnabled) setLocked(false);
              }}
            >
              <PenLine className="h-4 w-4" /> Start writing
            </Button>
            <Button asChild variant="outline">
              <a href={q.data.sources.ocaDailyUrl} target="_blank" rel="noopener noreferrer">
                The day on oca.org <ExternalLink aria-hidden className="h-4 w-4" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Button>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
