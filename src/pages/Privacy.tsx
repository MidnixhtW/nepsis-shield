import { useEffect, useState } from "react";
import { Link } from "react-router";
import { LOOK_AROUND_STATE } from "@/lib/appEvents";

import { Download, Shield, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

import {
  hasAnyLegacyPlaintextSensitiveNotes,
  hasLegacyPlaintextSensitiveData,
} from "@/lib/deviceStorage";
import { recordBackup } from "@/lib/backupReminder";

import { decryptJson, encryptJson, type EncryptedBlob } from "@/lib/cryptoVault";
import { downloadTextFile } from "@/lib/ics";
import { toast } from "sonner";
import { PassphraseMeter } from "@/components/app/PassphraseMeter";
import { PageContainer } from "@/components/app/PageContainer";
import { PageHead } from "@/components/app/PageHead";
import { isStrongPassphrase, strongPassphraseMessage } from "@/lib/passphraseStrength";

function safeKeys(): string[] {
  try {
    return Object.keys(window.localStorage);
  } catch {
    return [];
  }
}

function safeGetRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetRaw(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // ignore
  }
}

type ExportPayload = {
  v: 1;
  exportedAt: number;
  items: Record<string, string>;
};

const ALLOWED_PREFIXES = [
  "reflection:",
  "jesus_prayer_count:",
  "prayer_rule:",
  "bible:",
  "confess:",
  "plans:",
  "prep_checklist:",
  "young:micro:",
] as const;

const ALLOWED_PRIVACY_KEYS = new Set([
  "privacy:reflection_save",
  "privacy:counter_save",
  "privacy:prayer_rule_save",
  "privacy:bible_save",
  "privacy:confess_save",
]);

// App data saved through setStoredItem (wrapped values), so a backup carries the whole rule of life.
const ALLOWED_APP_KEYS = new Set([
  "app:settings",
  "onboarding:quickstart_done",
  "nepsis:rule-of-vigilance",
  "nepsis:responder-mode",
  "daily_rhythm:v1",
  "daily_prayer_flow:prefs",
  "daily_prayer_flow:reminders",
  "prayer-challenges:v1",
  "personalized-path:v1",
  "sleep-mode:v1",
  "jesus_prayer_goal",
  "fasting-journeys:v1",
  "commemorations:v1",
  "patron-saint:v1",
  "prayer-groups:v1",
  "favorites:v1",
  "recent-places:v1",
  "read-aloud:voice",
  "learn-by-heart:v1",
  "journey:becoming-orthodox:v1",
  "rosary:pattern",
  "services:font-size",
  "jesus_prayer_pulse",
  "jesus_prayer_view",
  "jesus_prayer_marker_pause",
  "parish:v1",
  "app-reminders:v1",
  "ison:on",
]);

// A few keys are written as raw strings rather than wrapped values; each gets its own strict check.
const RAW_APP_KEYS: Record<string, (raw: string) => boolean> = {
  "orthodox-app:nicene-creed-progress:v1": (raw) => {
    const parsed = parseJsonSafe(raw) as { completedLines?: unknown } | null;
    return !!parsed && typeof parsed === "object" && Array.isArray(parsed.completedLines);
  },
  "nepsis-shield:philokalia-guide-unlocked": (raw) => raw === "true",
  "ortho-companion:tactical-appearance": (raw) => ["seasonal", "seasonal-light", "dark", "parchment", "red-dark", "blue-cream", "lenten", "midnight", "paschal", "night-watch"].includes(raw),
};
function parseJsonSafe(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

type WrappedValue<T = unknown> = {
  __wrapped: 1;
  v: T;
  ts: number;
  exp?: number;
};

function isWrappedValue(x: unknown): x is WrappedValue {
  return (
    typeof x === "object" &&
    x !== null &&
    (x as { __wrapped?: unknown }).__wrapped === 1 &&
    "v" in (x as Record<string, unknown>) &&
    typeof (x as Record<string, unknown>).ts === "number"
  );
}

function isAllowedKey(key: string): boolean {
  if (ALLOWED_PRIVACY_KEYS.has(key) || ALLOWED_APP_KEYS.has(key) || key in RAW_APP_KEYS) return true;
  return ALLOWED_PREFIXES.some((p) => key.startsWith(p));
}

function isSensitiveNoteKey(key: string) {
  return key.startsWith("reflection:") || key.startsWith("confess:note:");
}

function isSensitiveConfessionSelectsKey(key: string) {
  return key.startsWith("confess:selects:");
}

function isSensitiveStoredKey(key: string) {
  return isSensitiveNoteKey(key) || isSensitiveConfessionSelectsKey(key);
}

function isEncryptedNoteValue(value: unknown) {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as { enc?: unknown }).enc === 1 &&
    typeof (value as { blob?: unknown }).blob === "object" &&
    (value as { blob?: unknown }).blob !== null
  );
}

function isValidValueForKey(key: string, raw: string): boolean {
  if (key in RAW_APP_KEYS) return RAW_APP_KEYS[key](raw);

  // Everything else must be a value written by setStoredItem.
  const parsed = parseJsonSafe(raw);
  if (!isWrappedValue(parsed)) return false;

  if (ALLOWED_PRIVACY_KEYS.has(key)) {
    return typeof parsed.v === "boolean";
  }

  // Sensitive imports must already be encrypted. Legacy confess:selects plaintext is rejected.
  if (isSensitiveStoredKey(key)) return isEncryptedNoteValue(parsed.v);

  return true;
}

export default function Privacy() {
  const [legacyPlaintextDetected, setLegacyPlaintextDetected] = useState(false);
  const [exportPass, setExportPass] = useState("");
  const [importPass, setImportPass] = useState("");

  // The value each imported key had before, or null if it was new, so the last import can be undone this session.
  const [rollbackSnapshot, setRollbackSnapshot] = useState<Record<string, string | null> | null>(null);
  const [lastImportMeta, setLastImportMeta] = useState<{ at: number; sourceName?: string } | null>(null);

  useEffect(() => {
    setLegacyPlaintextDetected(hasAnyLegacyPlaintextSensitiveNotes());
  }, []);

  async function exportEncrypted() {
    if (!exportPass) {
      toast.error("Enter an export passphrase.");
      return;
    }

    if (!isStrongPassphrase(exportPass)) {
      toast.error(strongPassphraseMessage);
      return;
    }

    const items: Record<string, string> = {};
    for (const k of safeKeys()) {
      if (!isAllowedKey(k)) continue;
      if (hasLegacyPlaintextSensitiveData(k)) continue;
      const v = safeGetRaw(k);

      if (v != null) items[k] = v;
    }

    const payload: ExportPayload = { v: 1, exportedAt: Date.now(), items };

    try {
      const blob = await encryptJson(payload, exportPass);
      downloadTextFile(
        `orthocompanion-export-${new Date().toISOString().slice(0, 10)}.json`,
        JSON.stringify({ enc: 1, blob } satisfies { enc: 1; blob: EncryptedBlob }, null, 2),
        "application/json",
      );
      recordBackup();
      toast.success("Encrypted export downloaded.");
    } catch {
      toast.error("Couldn't export.");
    }
  }

  function diffPreview(importItems: Record<string, string>) {
    const accepted: Record<string, string> = {};
    const rejectedKeys: string[] = [];
    const privacyChanges: Array<{ key: string; from: string; to: string }> = [];
    let otherCount = 0;

    for (const [k, v] of Object.entries(importItems)) {
      if (!isAllowedKey(k) || !isValidValueForKey(k, v)) {
        rejectedKeys.push(k);
        continue;
      }
      accepted[k] = v;

      if (ALLOWED_PRIVACY_KEYS.has(k)) {
        const currentRaw = safeGetRaw(k);
        const currentParsed = parseJsonSafe(currentRaw);
        const newParsed = parseJsonSafe(v) as WrappedValue | null;
        const fromVal =
          currentParsed && isWrappedValue(currentParsed) ? String(currentParsed.v) : "unset";
        const toVal = newParsed && isWrappedValue(newParsed) ? String(newParsed.v) : "?";
        if (fromVal !== toVal) {
          privacyChanges.push({ key: k, from: fromVal, to: toVal });
        }
      } else {
        otherCount++;
      }
    }

    return { accepted, rejectedKeys, privacyChanges, otherCount };
  }

  async function onImportFile(file: File | null) {
    if (!file) return;
    if (!importPass) {
      toast.error("Enter the import passphrase.");
      return;
    }

    let payload: ExportPayload | null = null;
    try {
      const raw = await file.text();
      const parsed = JSON.parse(raw) as { enc?: number; blob?: EncryptedBlob };
      if (parsed?.enc !== 1 || !parsed.blob) throw new Error("bad format");
      payload = await decryptJson<ExportPayload>(parsed.blob, importPass);
      if (payload.v !== 1) throw new Error("bad version");
    } catch {
      toast.error("Couldn't import (wrong passphrase or file).");
      return;
    }

    const { accepted, privacyChanges, otherCount } = diffPreview(payload.items);
    if (Object.keys(accepted).length === 0) {
      toast.error("Nothing to import: no valid keys found.");
      return;
    }

    const privacySummary =
      privacyChanges.length > 0
        ? privacyChanges
            .map((c) => `• ${c.key.replace("privacy:", "")}: ${c.from} → ${c.to}`)
            .join("\n")
        : "No privacy setting changes.";

    const summaryLines = [
      `This will import ${otherCount} data entr${otherCount === 1 ? "y" : "ies"}.`,
      privacyChanges.length > 0 ? "Privacy changes:" : "Privacy changes: none",
      privacySummary,
      "",
      "Proceed with import?",
    ];
    const ok = window.confirm(summaryLines.join("\n"));
    if (!ok) {
      return;
    }

    const snapshot: Record<string, string | null> = {};
    for (const k of Object.keys(accepted)) {
      snapshot[k] = safeGetRaw(k);
    }

    for (const [k, v] of Object.entries(accepted)) {
      safeSetRaw(k, v);
    }
    setRollbackSnapshot(snapshot);
    setLastImportMeta({ at: Date.now(), sourceName: file.name });

    toast.success("Import complete. Refresh to see updates.");
  }

  function rollbackLastImport() {
    if (!rollbackSnapshot) {
      toast.error("No recent import to roll back.");
      return;
    }

    // Restore only the keys that were modified/created during the last import.
    for (const [k, prev] of Object.entries(rollbackSnapshot)) {
      if (prev == null) {
        try {
          window.localStorage.removeItem(k);
        } catch {
          // ignore
        }
      } else {
        safeSetRaw(k, prev);
      }
    }

    setRollbackSnapshot(null);
    setLastImportMeta(null);
    toast.success("Rolled back last import.");
  }

  return (
    <PageContainer>
      <PageHead
        title="Privacy and your data"
        actions={<Button asChild variant="outline" size="sm"><Link to="/today" state={LOOK_AROUND_STATE}>Back to app</Link></Button>}
      />
      <p className="mx-1 text-sm leading-relaxed text-foreground">
        <span className="font-semibold text-foreground">Independent project:</span> Nepsis Shield is not an official app of the Orthodox Church in America.
      </p>

      <div className="mt-5 grid gap-4">
        <Card className="py-5">
          <h2 className="text-base font-semibold tracking-tight">Outside sources</h2>
          <p className="mt-1 text-sm leading-relaxed text-foreground">
            Some content is fetched from public services. Requests are made from your browser, so these providers may see your IP
            address and what you ask for (dates and passages). Your journal and confession notes are never sent to them.
          </p>

          <dl className="mt-4 divide-y divide-border/60 border-y border-border/60 text-sm">
            <div className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr]">
              <dt className="font-semibold">orthocal.info</dt>
              <dd className="text-muted-foreground">Daily calendar: fasting, saints and readings.</dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr]">
              <dt className="font-semibold">bible-api.com</dt>
              <dd className="text-muted-foreground">Bible text for many references.</dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr]">
              <dt className="font-semibold">bolls.life</dt>
              <dd className="text-muted-foreground">Bible text, including the NKJV and Brenton&rsquo;s Septuagint.</dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr]">
              <dt className="font-semibold">github.com</dt>
              <dd className="text-muted-foreground">The newest Android build, on the Install page only.</dd>
            </div>
          </dl>

          <div className="mt-5 grid gap-5 text-sm leading-relaxed text-foreground">
            <section>
              <h3 className="font-semibold">Visit counts on the website</h3>
              <p className="mt-1">
                nepsisshield.com counts page visits with Vercel Web Analytics so we know which parts of the app are used. It uses no cookies, does not identify you, and never sees anything you write or save in the app: prayers, names, notes, and progress stay on this device. Browsers that send Do Not Track or Global Privacy Control are not counted. The Android app does not count visits.
              </p>
            </section>

            <section>
              <h3 className="font-semibold">Prayer groups and prayer partners, only if you use them</h3>
              <p className="mt-1">
                A prayer group (a prayer partner is simply a group of two) keeps these on our server: the group's name, the prayer requests you add, who marked prayer each day, and the first name you choose, shown with those. Anyone with the group's link can join and read it, so share the link only with people you trust. Requests are deleted after 30 days, daily prayer marks after 3 days, and a group left unused for 90 days is deleted. The group's creator can close it, which deletes everything in it at once. There are no accounts, and no email or phone number is ever asked for.
              </p>
            </section>

            <section>
              <h3 className="font-semibold">Prayer reminders, only if you turn them on</h3>
              <p className="mt-1">
                If you turn on prayer reminders in a browser or the web app, our server keeps what it needs to send them: the push address your browser gives us (it does not name you), your time zone, the reminder times you chose, and the date each reminder last went out. Turning every reminder off deletes it at once, and it is deleted automatically if you do not open the app for four months. The Android app's reminders never leave your phone.
              </p>
            </section>

            <section>
              <h3 className="font-semibold">Keeping a fast together, only if you tap &ldquo;I&rsquo;m keeping it&rdquo;</h3>
              <p className="mt-1">
                During a fast, Today can show how many people are keeping it with the app. If you add yourself, the app sends which fast and a random number made on this device, tied to nothing about you. Only the total is ever shown, and the numbers are deleted about four months later.
              </p>
            </section>

            <p>
              Requests are sent with <span className="font-semibold text-foreground">no-referrer</span>, and copies are kept on this device so the same thing is not asked twice. The full details are in the{" "}
              <Link to="/privacy-policy" className="font-semibold text-foreground underline underline-offset-2">Privacy Policy</Link> and{" "}
              <Link to="/cookies" className="font-semibold text-foreground underline underline-offset-2">Cookie Policy</Link>.
            </p>
          </div>
        </Card>

        <Card id="backup" className="scroll-mt-24 py-5">
          <h2 className="text-base font-semibold tracking-tight">Encrypted backup</h2>
          <p className="mt-1 text-sm leading-relaxed text-foreground">
            A backup file of your journal notes, confession preparation (checks and notes), the Jesus Prayer counter, prayer rule
            progress, Bible bookmarks, reading plans and settings, locked with a passphrase. Nothing else is included. Do not keep
            sensitive notes as copied text or screenshots.
          </p>

          {legacyPlaintextDetected ? (
            <Alert className="mt-4 rounded-lg border-destructive/30 bg-destructive/10">
              <Shield className="h-4 w-4" />
              <AlertTitle className="text-sm font-semibold">Some old notes are not encrypted</AlertTitle>
              <AlertDescription className="mt-1 text-xs text-muted-foreground">
                Old journal notes, confession notes, or confession checklist selections are still stored as plaintext on this device. They are excluded from exports and hidden in the app until you open the relevant section and encrypt them with a strong passphrase, or delete saved data.
              </AlertDescription>
            </Alert>
          ) : null}

          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            If you keep an encrypted journal or confession preparation, download a fresh backup after changes and keep the passphrase somewhere safe. The app cannot recover a forgotten passphrase.
          </p>

          <div className="mt-5 grid gap-x-8 gap-y-6 border-t border-border/60 pt-5 lg:grid-cols-2">
            <section>
              <h3 className="text-sm font-semibold">Export</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Choose a passphrase of at least 12 characters. You will need it to import later.
              </p>
              <div className="mt-3 grid gap-2">
                <Input
                  type="password"
                  value={exportPass}
                  onChange={(e) => setExportPass(e.target.value)}
                  placeholder="Export passphrase"
                  className="h-11 rounded-lg"
                />
                <PassphraseMeter passphrase={exportPass} />
                <Button className="h-11" onClick={exportEncrypted}>
                  <Download className="mr-2 h-4 w-4" /> Download encrypted backup
                </Button>
              </div>
            </section>

            <section>
              <h3 className="text-sm font-semibold">Import</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Importing replaces anything on this device that the backup also holds.
              </p>
              <div className="mt-3 grid gap-2">
                <Input
                  type="password"
                  value={importPass}
                  onChange={(e) => setImportPass(e.target.value)}
                  placeholder="Import passphrase"
                  className="h-11 rounded-lg"
                />
                <PassphraseMeter passphrase={importPass} compact />
                <div className="flex flex-wrap items-center gap-2">
                  <Button asChild variant="outline" className="h-11 border-border/60">
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept="application/json"
                        className="hidden"
                        onChange={(e) => onImportFile(e.target.files?.[0] ?? null)}
                      />
                      <span className="inline-flex items-center">
                        <Upload className="mr-2 h-4 w-4" /> Choose file
                      </span>
                    </label>
                  </Button>

                  {lastImportMeta && (
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        className="h-11 border-border/60"
                        onClick={rollbackLastImport}
                      >
                        Undo last import
                      </Button>
                      <span className="text-xs text-muted-foreground">
                        Imported {lastImportMeta.sourceName ? `“${lastImportMeta.sourceName}”` : "backup"} at{" "}
                        {new Date(lastImportMeta.at).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>

          <p className="mt-5 text-sm text-muted-foreground">
            The backup is encrypted with your passphrase (PBKDF2 and AES-GCM). A short or common passphrase can be guessed offline by anyone who gets the file or the browser&rsquo;s storage, so a strong one is required. If you forget it, the backup cannot be opened.
          </p>
        </Card>
      </div>
    </PageContainer>
  );
}
