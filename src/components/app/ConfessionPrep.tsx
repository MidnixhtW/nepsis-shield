import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { ExternalLink } from "@/components/icons";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  cleanupStoredByPrefix,
  getLegacyPlaintextSensitiveNote,
  getLegacyPlaintextSensitiveValue,
  getStoredItem,
  removeStoredItem,
  restoreStoredSnapshot,
  setStoredItem,
  snapshotStored,
} from "@/lib/deviceStorage";
import { toastUndo } from "@/lib/undoToast";
import type { EncryptedBlob } from "@/lib/cryptoVault";
import { decryptJson, decryptString, encryptJson } from "@/lib/cryptoVault";
import { isStrongPassphrase, strongPassphraseMessage } from "@/lib/passphraseStrength";
import { toast } from "sonner";
import { PassphraseMeter } from "@/components/app/PassphraseMeter";
import { classes } from "@/lib/classes";
import css from "./ConfessionPrep.module.css";

type MapBool = Record<string, boolean>;
type StoredPrep = { enc: 1; blob: EncryptedBlob };
type ConfessionPrepPayload = { v: 1; checks: MapBool; note: string };

const PROMPTS: Array<{ id: string; label: string }> = [
  { id: "pride", label: "Pride, vanity, self-justification" },
  { id: "anger", label: "Anger, harsh words, impatience" },
  { id: "resent", label: "Resentment, keeping a record of wrongs" },
  { id: "envy", label: "Envy, comparison" },
  { id: "impurity", label: "Impurity in thought or action" },
  { id: "dishonesty", label: "Dishonesty, deceit, cutting corners" },
  { id: "gossip", label: "Gossip, slander" },
  { id: "negligence", label: "Negligence in prayer, inattention" },
  { id: "greed", label: "Greed, withholding mercy" },
  { id: "gluttony", label: "Gluttony, intemperance" },
  { id: "sloth", label: "Sloth, laziness in doing good" },
];

function weekKey() {
  const d = new Date();
  return `${format(d, "yyyy")}-W${format(d, "II")}`;
}

function selectsKey(wk: string) {
  return `confess:selects:${wk}`;
}
function noteKey(wk: string) {
  return `confess:note:${wk}`;
}
function saveEnabledKey() {
  return "privacy:confess_save";
}

const NOTE_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

function isMapBool(value: unknown): value is MapBool {
  return (
    typeof value === "object" &&
    value !== null &&
    Object.values(value).every((v) => typeof v === "boolean")
  );
}

function isPrepPayload(value: unknown): value is ConfessionPrepPayload {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as { v?: unknown }).v === 1 &&
    isMapBool((value as { checks?: unknown }).checks) &&
    typeof (value as { note?: unknown }).note === "string"
  );
}

function legacyChecksForWeek(wk: string): MapBool {
  const legacy = getLegacyPlaintextSensitiveValue(selectsKey(wk));
  return isMapBool(legacy) ? legacy : {};
}

export function ConfessionPrep() {
  const wk = useMemo(() => weekKey(), []);

  const [checks, setChecks] = useState<MapBool>({});
  const [note, setNote] = useState("");
  const [saveEnabled, setSaveEnabled] = useState(false);
  const [locked, setLocked] = useState(false);
  const [pass, setPass] = useState("");
  const [legacyPlaintextNote, setLegacyPlaintextNote] = useState<string | null>(null);
  const [legacyPlaintextChecks, setLegacyPlaintextChecks] = useState<MapBool | null>(null);

  useEffect(() => {
    cleanupStoredByPrefix("confess:", NOTE_TTL_MS);

    const s = getStoredItem<boolean>(saveEnabledKey());
    setSaveEnabled(s ?? false);
  }, []);

  useEffect(() => {
    if (!saveEnabled) return;

    const legacyNote = getLegacyPlaintextSensitiveNote(noteKey(wk));
    const legacyChecks = legacyChecksForWeek(wk);
    const hasLegacyChecks = Object.keys(legacyChecks).length > 0;

    if (legacyNote !== null || hasLegacyChecks) {
      setLegacyPlaintextNote(legacyNote ?? "");
      setLegacyPlaintextChecks(hasLegacyChecks ? legacyChecks : {});
      setChecks({});
      setNote("");
      setLocked(true);
      return;
    }

    setLegacyPlaintextNote(null);
    setLegacyPlaintextChecks(null);
    const savedPrep = getStoredItem<StoredPrep>(noteKey(wk));
    if (savedPrep?.enc === 1) setLocked(true);
  }, [wk, saveEnabled]);

  useEffect(() => {
    setStoredItem(saveEnabledKey(), saveEnabled);
    if (!saveEnabled) {
      cleanupStoredByPrefix("confess:", 0);
      setChecks({});
      setNote("");
      setLegacyPlaintextNote(null);
      setLegacyPlaintextChecks(null);
      setLocked(false);
    } else {
      setLocked(true);
    }
  }, [saveEnabled]);

  useEffect(() => {
    if (!saveEnabled) return;
    (async () => {
      if (locked) return;
      if (!pass) return;
      if (!isStrongPassphrase(pass)) return;

      const blob = await encryptJson(
        { v: 1, checks, note } satisfies ConfessionPrepPayload,
        pass,
      );
      setStoredItem(noteKey(wk), { enc: 1, blob } satisfies StoredPrep, {
        ttlMs: NOTE_TTL_MS,
      });
      removeStoredItem(selectsKey(wk));
    })().catch(() => toast.error("Couldn't encrypt and save. The text is still here, unsaved."));
  }, [checks, note, wk, saveEnabled, pass, locked]);

  async function migrateLegacyPlaintextPrep() {
    if (!saveEnabled || legacyPlaintextNote === null || legacyPlaintextChecks === null) return;

    if (!isStrongPassphrase(pass)) {
      toast.error(strongPassphraseMessage);
      return;
    }

    try {
      const payload = {
        v: 1,
        checks: legacyPlaintextChecks,
        note: legacyPlaintextNote,
      } satisfies ConfessionPrepPayload;
      const blob = await encryptJson(payload, pass);
      setStoredItem(noteKey(wk), { enc: 1, blob } satisfies StoredPrep, {
        ttlMs: NOTE_TTL_MS,
      });
      removeStoredItem(selectsKey(wk));
      setChecks(payload.checks);
      setNote(payload.note);
      setLegacyPlaintextNote(null);
      setLegacyPlaintextChecks(null);
      setLocked(false);
    } catch {
      toast.error("Couldn't encrypt the older notes.");
    }
  }

  async function unlock() {
    if (!saveEnabled) return;

    if (!isStrongPassphrase(pass)) {
      toast.error(strongPassphraseMessage);
      return;
    }

    if (legacyPlaintextNote !== null && legacyPlaintextChecks !== null) {
      await migrateLegacyPlaintextPrep();
      return;
    }

    const savedPrep = getStoredItem<StoredPrep>(noteKey(wk));
    if (!savedPrep?.enc) {
      setLocked(false);
      return;
    }

    try {
      try {
        const payload = await decryptJson<ConfessionPrepPayload>(savedPrep.blob, pass);
        if (!isPrepPayload(payload)) throw new Error("bad payload");
        setChecks(payload.checks);
        setNote(payload.note);
      } catch {
        const legacyNote = await decryptString(savedPrep.blob, pass);
        const migratedPayload = {
          v: 1,
          checks: legacyChecksForWeek(wk),
          note: legacyNote,
        } satisfies ConfessionPrepPayload;
        const blob = await encryptJson(migratedPayload, pass);
        setStoredItem(noteKey(wk), { enc: 1, blob } satisfies StoredPrep, {
          ttlMs: NOTE_TTL_MS,
        });
        removeStoredItem(selectsKey(wk));
        setChecks(migratedPayload.checks);
        setNote(migratedPayload.note);
      }
      setLocked(false);
    } catch {
      toast.error("That passphrase does not open these notes.");
    }
  }

  const doneCount = PROMPTS.filter((p) => checks[p.id]).length;
  const isSavedLocked = saveEnabled && locked;
  const saveStatus = !saveEnabled ? "Not saved" : locked ? "Locked" : "Encrypted";
  const saveStatusClass = !saveEnabled ? css.statusOff : locked ? css.statusLocked : css.statusSaved;

  return (
    <Card className={css.card}>
      <div className={css.header}>
        <div>
          <h3 className={css.title}>Confession preparation</h3>
          <p className={css.lead}>A short examination each week, with private notes.</p>
        </div>
        <p className={classes(css.status, saveStatusClass)}>{saveStatus}</p>
      </div>

      <div className={css.prompts}>
        {PROMPTS.map((p) => (
          <label
            key={p.id}
            className={css.prompt}
          >
            <span className={css.promptLabel}>{p.label}</span>
            <Checkbox
              checked={!!checks[p.id]}
              disabled={isSavedLocked}
              onCheckedChange={(v) => setChecks((c) => ({ ...c, [p.id]: Boolean(v) }))}
            />
          </label>
        ))}
        <p className={css.hint}>
          {doneCount} of {PROMPTS.length} marked. This is only for your preparation.
        </p>
      </div>

      <div className={css.notes}>
        <p className={css.fieldLabel}>Notes (private)</p>
        <Textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Short and concrete. Names are not needed."
          className={css.noteField}
          disabled={isSavedLocked}
        />
        <p className={css.hint}>
          {!saveEnabled
            ? "Not saved. This text is lost if you leave or refresh."
            : locked
              ? "Locked. Enter a strong passphrase below to view or edit saved notes."
              : "Checklist and notes are saved together in one encrypted record on this device."}
        </p>
      </div>

      <div className={css.actions}>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            const before = { checks, note };
            setChecks({});
            setNote("");
            if (before.note || Object.values(before.checks).some(Boolean)) {
              toastUndo("The checklist and notes were cleared.", () => {
                setChecks(before.checks);
                setNote(before.note);
              });
            }
          }}
          disabled={isSavedLocked}
        >
          Reset
        </Button>
        <Button
          type="button"
          variant="ghost"
          className={css.quiet}
          onClick={() => {
            const saved = snapshotStored(["confess:"]);
            const before = { checks, note, legacyPlaintextNote, legacyPlaintextChecks, locked };
            cleanupStoredByPrefix("confess:", 0);
            setChecks({});
            setNote("");
            setLegacyPlaintextNote(null);
            setLegacyPlaintextChecks(null);
            setLocked(false);
            toastUndo("Confession notes deleted.", () => {
              restoreStoredSnapshot(saved);
              setChecks(before.checks);
              setNote(before.note);
              setLegacyPlaintextNote(before.legacyPlaintextNote);
              setLegacyPlaintextChecks(before.legacyPlaintextChecks);
              setLocked(before.locked);
            });
          }}
        >
          Delete saved notes
        </Button>
      </div>

      <Accordion type="single" collapsible className={css.more}>
        <AccordionItem value="privacy">
          <AccordionTrigger className={css.trigger}>Privacy and saving</AccordionTrigger>
          <AccordionContent>
            <div className={css.privacy}>
              <div className={css.switchRow}>
                <div>
                  <p className={css.switchLabel}>Save on this device (encrypted)</p>
                  <p className={css.muted}>
                    Off by default. Checklist selections and notes are encrypted together when enabled.
                  </p>
                </div>
                <Switch aria-label="Save confession preparation encrypted on this device" checked={saveEnabled} onCheckedChange={setSaveEnabled} />
              </div>
              {saveEnabled ? (
                <div className={css.passphrase}>
                  {legacyPlaintextNote !== null && legacyPlaintextChecks !== null ? (
                    <p className={css.warning}>
                      Notes from an older version of the app were found unencrypted. They stay hidden until you enter a strong passphrase and encrypt them.
                    </p>
                  ) : null}
                  <p className={css.fieldLabel}>Passphrase, kept only while the app is open</p>
                  <div className={css.passRow}>
                    <Input
                      type="password"
                      value={pass}
                      onChange={(e) => setPass(e.target.value)}
                      aria-label="Confession preparation passphrase"
                      placeholder="Enter a strong passphrase"
                      className={css.passControl}
                    />
                    <Button
                      type="button"
                      className={css.passControl}
                      onClick={unlock}
                      disabled={!pass}
                    >
                      {legacyPlaintextNote !== null ? "Encrypt older notes" : "Unlock"}
                    </Button>
                  </div>
                  <PassphraseMeter passphrase={pass} />
                  <p className={css.muted}>
                    Use at least 12 characters. A short or common passphrase can be guessed by anyone who gets this device's storage or a backup.
                  </p>
                </div>
              ) : null}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="links" className={css.lastItem}>
          <AccordionTrigger className={css.trigger}>From the OCA</AccordionTrigger>
          <AccordionContent>
            <div className={css.links}>
              <Button asChild variant="outline" className="btn-wrap">
                <a
                  href="https://www.oca.org/questions/sacramentconfession/confessing-in-the-presence-of-a-priest"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Confessing in the presence of a priest <ExternalLink aria-hidden />
                </a>
              </Button>
              <Button asChild variant="outline" className="btn-wrap">
                <a
                  href="https://www.oca.org/questions/sevensacraments/questions-on-the-sacraments"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Questions on the sacraments <ExternalLink aria-hidden />
                </a>
              </Button>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
  );
}
