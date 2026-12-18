import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { shortFlows } from "@/content/dailyPrayerSteps";
import { READERS, clipUrl, useReader, type ReaderId } from "@/lib/narration";
import { spokenText } from "@/lib/narrationText";
import { canReadAloud, startNarration } from "@/lib/readAloud";
import { onOfflineAudioChange, readerClipUrls, removeReaderOffline, saveReaderOffline, savedClipCount } from "@/lib/offlineAudio";
import { classes } from "@/lib/classes";
import { radioGroupKeyDown, radioTabIndex } from "@/lib/radioGroupKeys";
import { Switch } from "@/components/ui/switch";
import { setIsonEnabled, useIsonEnabled } from "@/lib/ison";
import css from "./ReaderVoiceSettings.module.css";

// The opening of the daily prayers, as a sample of each reader.
const SAMPLE = shortFlows.morning[0].body;

// Keeps the chosen reader's recordings on the device for listening with no signal.
function OfflineReader({ reader, name }: { reader: ReaderId; name: string }) {
  const total = readerClipUrls(reader).length;
  const [saved, setSaved] = useState(0);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    const refresh = () => savedClipCount(reader).then((count) => live && setSaved(count));
    refresh();
    const stop = onOfflineAudioChange(refresh);
    return () => {
      live = false;
      stop();
    };
  }, [reader]);

  if (!total || typeof caches === "undefined") return null;
  const complete = saved >= total;

  async function save() {
    setError(null);
    setProgress(0);
    try {
      await saveReaderOffline(reader, (done) => setProgress(done));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the recordings.");
    } finally {
      setProgress(null);
    }
  }

  return (
    <div className={css.offline}>
      <p className={css.offlineTitle}>Listen with no signal</p>
      <p className={css.offlineNote}>
        {complete
          ? `${name}'s ${total} recordings are on this device and play offline.`
          : `Save ${name}'s ${total} recordings (about 25 MB) so the prayers play on a flight or in the field.${saved ? ` ${saved} saved so far.` : ""}`}
      </p>
      <div className={css.offlineActions}>
        {complete ? (
          <Button type="button" variant="outline" size="sm" onClick={() => void removeReaderOffline(reader)}>
            Remove from device
          </Button>
        ) : (
          <Button type="button" variant="outline" size="sm" disabled={progress !== null} onClick={() => void save()}>
            {progress !== null ? `Saving ${progress} of ${total}…` : `Save ${name} for offline`}
          </Button>
        )}
      </div>
      {error ? <p role="alert" className={css.error}>{error}</p> : null}
    </div>
  );
}

// Settings: who reads the prayers and stories aloud.
export function ReaderVoiceSettings() {
  const [reader, setReader] = useReader();
  const ison = useIsonEnabled();

  function sample(id: ReaderId) {
    startNarration(`Sample: ${READERS.find((item) => item.id === id)?.name}`, [{ text: spokenText(SAMPLE), audio: clipUrl(id, SAMPLE) }]);
  }

  return (
    <Card id="reader" className={css.card}>
      <div className={css.header}>
        <div>
          <h3 className={css.title}>Reader</h3>
          <p className={css.note}>
            Who reads the prayers and saint stories aloud. Anything not yet recorded is read by your device's voice.
          </p>
        </div>
      </div>
      <Separator className={css.separator} />
      {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus -- Roving tab stop: focus sits on the radios and the group only handles arrow keys (WAI-ARIA radio group). */}
      <div role="radiogroup" aria-label="Reader" className={css.readers} onKeyDown={radioGroupKeyDown}>
        {READERS.map((item, index) => {
          const selected = reader === item.id;
          // "Listen" only where that reader can be heard: a recorded sample, or the device's own voice.
          const playable = item.id === "device" ? canReadAloud() : !!clipUrl(item.id, SAMPLE, true);
          return (
            <div
              key={item.id}
              className={classes(css.reader, selected && css.readerSelected)}
            >
              <button
                type="button"
                role="radio"
                aria-checked={selected}
                tabIndex={radioTabIndex(selected, index, READERS.some((option) => option.id === reader))}
                onClick={() => setReader(item.id)}
                className={css.readerButton}
              >
                <span aria-hidden className={classes(css.radio, selected && css.radioSelected)}>
                  {selected ? <span className={css.radioDot} /> : null}
                </span>
                <span className={css.readerText}>
                  <span className={css.readerName}>{item.name}</span>
                  <span className={css.readerNote}>{item.note}</span>
                </span>
              </button>
              {playable ? (
                <Button type="button" variant="ghost" size="sm" className={css.hear} onClick={() => sample(item.id)} aria-label={`Listen to a sample of ${item.name}`}>
                  Listen
                </Button>
              ) : null}
            </div>
          );
        })}
      </div>
      <label className={css.ison}>
        <span className={css.readerText}>
          <span className={css.readerName}>Ison under the reading</span>
          <span className={css.isonNote}>
            A held note beneath the prayers read aloud, as in Byzantine chant. Made on this device, with nothing to download.
          </span>
        </span>
        <Switch aria-label="Ison under the reading" checked={ison} onCheckedChange={setIsonEnabled} />
      </label>
      {reader !== "device" ? <OfflineReader reader={reader} name={READERS.find((item) => item.id === reader)?.name ?? "Reader"} /> : null}
    </Card>
  );
}
