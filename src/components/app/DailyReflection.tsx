import { useEffect, useMemo, useState } from "react";
import { useDailyCalendar } from "@/hooks/useDailyCalendar";
import { DailyContentStatus } from "@/components/app/DailyContentStatus";
import { format } from "date-fns";
import { ExternalLink } from "@/components/icons";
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
  restoreStoredSnapshot,
  setStoredItem,
  snapshotStored,
} from "@/lib/deviceStorage";
import { toastUndo } from "@/lib/undoToast";
import type { EncryptedBlob } from "@/lib/cryptoVault";
import { decryptString, encryptString } from "@/lib/cryptoVault";
import { isStrongPassphrase, strongPassphraseMessage } from "@/lib/passphraseStrength";
import { toast } from "sonner";
import { PassphraseMeter } from "@/components/app/PassphraseMeter";
import { classes } from "@/lib/classes";
import css from "./DailyReflection.module.css";

function keyForDay(dayKey: string) {
  return `reflection:${dayKey}`;
}

function saveEnabledKey() {
  return "privacy:reflection_save";
}

const NOTE_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

// While saving is off, the text being typed is kept in this tab's session storage so it
// survives leaving the page. The browser drops it when the app is closed.
function draftKey(dayKey: string) {
  return `nepsis-shield:journal-draft:${dayKey}`;
}

function readDraft(dayKey: string): string {
  try {
    return window.sessionStorage.getItem(draftKey(dayKey)) ?? "";
  } catch {
    return "";
  }
}

function writeDraft(dayKey: string, text: string) {
  try {
    if (text) window.sessionStorage.setItem(draftKey(dayKey), text);
    else window.sessionStorage.removeItem(draftKey(dayKey));
  } catch {
    // ignore (storage disabled)
  }
}

type StoredNote = string | { enc: 1; blob: EncryptedBlob };

export function DailyReflection() {
  const { today, query: q, retry } = useDailyCalendar();
  // Keep an open journal attached to its original day when the calendar rolls over.
  const [dayKey] = useState(() => format(today, "yyyy-MM-dd"));
  const rolledOver = dayKey !== format(today, "yyyy-MM-dd");
  const longDate = format(new Date(`${dayKey}T12:00:00`), "MMMM d, yyyy");

  const [saveEnabled, setSaveEnabled] = useState(() => getStoredItem<boolean>(saveEnabledKey()) ?? false);
  const [note, setNote] = useState(() => (saveEnabled ? "" : readDraft(dayKey)));
  const [privacyOpen, setPrivacyOpen] = useState("");
  // Held in memory only, never written to storage.
  const [passphrase, setPassphrase] = useState("");
  const [locked, setLocked] = useState(false);
  const [legacyPlaintextNote, setLegacyPlaintextNote] = useState<string | null>(null);
  // Shown under the passphrase field and read with it, instead of a toast that disappears.
  const [passError, setPassError] = useState<string | null>(null);

  useEffect(() => {
    cleanupStoredByPrefix("reflection:", NOTE_TTL_MS);
  }, []);

  useEffect(() => {
    // Once saving is on, the encrypted copy takes over; until then keep the draft.
    if (!saveEnabled) writeDraft(dayKey, note);
  }, [note, dayKey, saveEnabled]);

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
      setPassError(strongPassphraseMessage);
      return;
    }
    setPassError(null);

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
      setPassError(strongPassphraseMessage);
      return;
    }
    setPassError(null);

    const stored = getStoredItem<StoredNote>(keyForDay(dayKey));

    if (!stored || typeof stored === "string") {
      setLocked(false);
      return;
    }

    try {
      const raw = await decryptString(stored.blob, passphrase);
      setNote(raw);
      setLocked(false);
    } catch {
      setPassError("That passphrase does not open these notes. Check it and try again, or delete saved notes below to start over.");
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
        writeDraft(dayKey, "");
      } catch {
        toast.error("Couldn't encrypt and save. The text is still here, unsaved.");
      }
    })();
  }, [note, dayKey, saveEnabled, passphrase, locked]);

  const saveStatus = !saveEnabled ? "Not saved" : locked ? "Locked" : "Encrypted";
  const saveStatusClass = !saveEnabled
    ? css.statusOff
    : locked
      ? css.statusLocked
      : css.statusOn;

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
    <Card className={css.card}>
      <div className={css.top}>
        <div>
          <p className={css.muted}>
            One question for today, and a few lines in answer.
            {rolledOver ? ` This note stays on ${longDate}. Reopen Journal to start today’s note.` : ""}
          </p>
        </div>
        <p className={classes(css.status, saveStatusClass)}>{saveStatus}</p>
      </div>

      <Separator className={css.separator} />
      <DailyContentStatus date={today} data={q.data} failed={q.isError} refreshing={q.isFetching} onRetry={retry} />

      {q.isLoading ? (
        <p className={css.muted}>Loading today&rsquo;s prompt…</p>
      ) : (
        // The journal does not need the calendar; only the day's question and the oca.org link do.
        <div className={css.body}>
          {prompt ? <p className={css.prompt}>{prompt}</p> : null}

          <Accordion type="single" collapsible className={css.privacy} value={privacyOpen} onValueChange={setPrivacyOpen}>
            <AccordionItem value="privacy">
              <AccordionTrigger className={css.privacyTrigger}>Privacy and saving</AccordionTrigger>
              <AccordionContent>
                <p className={css.privacyNote}>
                  Journal notes are private. If you turn saving on, notes are encrypted and kept on this device. Your passphrase is needed to read them and is never stored.
                </p>

                <div className={css.saveRow}>
                  <div>
                    <p className={css.label}>Save on this device (encrypted)</p>
                    <p className={css.muted}>Off unless you turn it on.</p>
                  </div>
                  <Switch id="journal-save-switch" aria-label="Save journal encrypted on this device" checked={saveEnabled} onCheckedChange={setSaveEnabled} />
                </div>

                {saveEnabled ? (
                  <div className={css.passphraseBlock}>
                    {legacyPlaintextNote !== null ? (
                      <p className={css.legacy}>
                        A note from an older version of the app was found unencrypted. It stays hidden until you enter a passphrase and encrypt it.
                      </p>
                    ) : null}
                    <p className={css.label}>Passphrase, kept only while the app is open</p>
                    <div className={css.passphraseRow}>
                      <div className={css.passphraseField}>
                        <Input
                          type="password"
                          aria-label="Journal encryption passphrase"
                          value={passphrase}
                          onChange={(e) => {
                            setPassphrase(e.target.value);
                            setPassError(null);
                          }}
                          aria-invalid={passError ? true : undefined}
                          aria-describedby={passError ? "journal-pass-error" : undefined}
                          placeholder="Enter a strong passphrase"
                          className={css.passphraseInput}
                        />
                      </div>
                      <Button type="button" className={css.unlock} onClick={unlockAndLoad} disabled={!passphrase}>
                        {legacyPlaintextNote !== null ? "Encrypt older note" : "Unlock"}
                      </Button>
                    </div>
                    {passError ? <p id="journal-pass-error" role="alert" className={css.passError}>{passError}</p> : null}
                    <PassphraseMeter passphrase={passphrase} className={css.meter} />
                    <p className={classes(css.muted, css.spaced)}>
                      Use at least 12 characters. A short or common passphrase can be guessed by anyone who gets this device&rsquo;s storage or a backup.
                    </p>
                  </div>
                ) : null}

                <div className={css.deleteRow}>
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => {
                      const saved = snapshotStored(["reflection:"]);
                      const before = { note, legacyPlaintextNote, locked };
                      clearStoredByPrefix("reflection:");
                      writeDraft(dayKey, "");
                      setNote("");
                      setLegacyPlaintextNote(null);
                      setLocked(false);
                      toastUndo("Journal notes deleted.", () => {
                        restoreStoredSnapshot(saved);
                        setNote(before.note);
                        if (!saveEnabled) writeDraft(dayKey, before.note);
                        setLegacyPlaintextNote(before.legacyPlaintextNote);
                        setLocked(before.locked);
                      });
                    }}
                  >
                    Delete saved notes
                  </Button>
                  <p className={css.muted}>Saved notes are deleted after 30 days.</p>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <div>
            <p className={css.label}>{rolledOver ? `Note for ${longDate}` : "Today’s note"}</p>
            <Textarea
              aria-label={rolledOver ? `Note for ${longDate}` : "Today’s note"}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Two or three sentences"
              className={css.journal}
              disabled={saveEnabled && locked}
            />
            {!saveEnabled ? (
              <p className={classes(css.muted, css.spaced)}>
                Saving is off, so entries are not kept on this device. What you type stays here until you close the app.{" "}
                <Button type="button" variant="link" className={css.keepLink} onClick={() => {
                    setPrivacyOpen("privacy");
                    // Move focus to the switch once the section has opened.
                    window.setTimeout(() => document.getElementById("journal-save-switch")?.focus(), 0);
                  }}>
                  Keep entries on this device
                </Button>
              </p>
            ) : (
              <p className={classes(css.muted, css.spaced)}>
                {locked
                  ? "Locked. Enter your passphrase to view or edit saved notes."
                  : "Saved, encrypted, on this device."}
              </p>
            )}
          </div>

          {q.data ? (
            <div className={css.actions}>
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
                Add today&rsquo;s prompt
              </Button>
              <Button asChild variant="outline">
                <a href={q.data.sources.ocaDailyUrl} target="_blank" rel="noopener noreferrer">
                  The day on oca.org <ExternalLink />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </Button>
            </div>
          ) : null}
        </div>
      )}
    </Card>
  );
}
