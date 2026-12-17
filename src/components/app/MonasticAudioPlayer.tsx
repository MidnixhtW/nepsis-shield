import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronDown, Close, Pause, Play, SkipBack, SkipForward, Volume } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { classes } from "@/lib/classes";
import { useAudio } from "@/components/app/AudioProvider";
import { BrandMark } from "@/components/app/BrandMark";
import { ambientTracks, sanctuaryTracks } from "@/lib/audioTracks";
import css from "./MonasticAudioPlayer.module.css";

const TIMERS = ["Off", "15 min", "30 min", "60 min"] as const;
type TimerLabel = (typeof TIMERS)[number];

function clock(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

// Full-screen player for the recorded daily prayers and for Ancient Faith Radio.
export function MonasticAudioPlayer() {
  const {
    currentTrack,
    isPlaying,
    status,
    segmentIndex,
    position,
    duration,
    playTrack,
    pauseTrack,
    resumeTrack,
    stopTrack,
    skipSegment,
    seek,
    ambientTrack,
    setAmbientTrack,
    ambientVolume,
    setAmbientVolume,
  } = useAudio();
  const [open, setOpen] = useState(false);
  const [showMixer, setShowMixer] = useState(false);
  const [showText, setShowText] = useState(true);
  const [timer, setTimer] = useState<TimerLabel>("Off");
  const pauseRef = useRef(pauseTrack);
  // The mini bar's track button, which opens the full player; focus goes back to it when the player is minimized.
  const miniTrackRef = useRef<HTMLButtonElement>(null);
  // Built when the player opens, so it follows the reader and prayer length chosen in Settings.
  const tracks = useMemo(() => (currentTrack ? sanctuaryTracks() : []), [currentTrack]);

  useEffect(() => {
    pauseRef.current = pauseTrack;
  }, [pauseTrack]);

  useEffect(() => {
    if (currentTrack) setOpen(true);
  }, [currentTrack?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (timer === "Off") return;
    const minutes = Number.parseInt(timer, 10);
    const timeout = window.setTimeout(() => {
      pauseRef.current();
      setTimer("Off");
    }, minutes * 60 * 1000);
    return () => window.clearTimeout(timeout);
  }, [timer]);

  if (!currentTrack) return null;

  const live = currentTrack.kind === "radio";
  const segments = currentTrack.segments ?? [];
  const segment = segments[segmentIndex];
  const connecting = isPlaying && status === "loading";
  const failed = status === "error";
  const statusLine = failed
    ? live
      ? "The station did not connect. Live radio needs a signal."
      : "This recording did not load. It needs a signal."
    : connecting
      ? live ? "Connecting to the station…" : "Loading recording…"
      : null;

  function togglePlay() {
    if (isPlaying) pauseTrack();
    else resumeTrack();
  }

  // Drawn on the page itself (a portal), so the app's animated layout cannot pull it out of place.
  if (!open) {
    return createPortal(
      <div className={css.mini}>
        <div className={css.miniBar}>
          <button
            type="button"
            onClick={togglePlay}
            className={css.miniPlay}
          >
            {isPlaying ? <Pause className={css.miniIcon} /> : <Play className={css.miniIcon} />}
            <span className="sr-only">{isPlaying ? "Pause" : "Play"}</span>
          </button>
          <button ref={miniTrackRef} type="button" onClick={() => setOpen(true)} className={css.miniTrack}>
            <span className={css.miniTitle}>{currentTrack.title}</span>
            <span className={css.miniStatus}>
              {statusLine ?? (live ? "Live radio" : segment ? segment.title : currentTrack.subtitle)}
            </span>
          </button>
          <button
            type="button"
            onClick={stopTrack}
            className={css.miniClose}
          >
            <Close className={css.miniIcon} />
            <span className="sr-only">Stop and close the player</span>
          </button>
        </div>
      </div>,
      document.body,
    );
  }

  // A Radix dialog: focus moves in and stays inside, Escape minimizes, and focus returns to the mini bar.
  return (
    <Dialog.Root open onOpenChange={(next) => setOpen(next)}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          className={css.player}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            window.requestAnimationFrame(() => miniTrackRef.current?.focus());
          }}
        >
          <Dialog.Title className="sr-only">Prayers read aloud and radio</Dialog.Title>
          <div className={css.page}>
            <div className={css.topBar}>
              <Button type="button" variant="ghost" size="icon" onClick={() => setOpen(false)}>
                <ChevronDown />
                <span className="sr-only">Minimize player</span>
              </Button>
              <p className={css.topLabel}>Listen</p>
              <Button type="button" variant="ghost" size="icon" onClick={stopTrack}>
                <Close />
                <span className="sr-only">Stop and close</span>
              </Button>
            </div>

            <div className={css.main}>
              <div className={css.art}>
                <BrandMark detail="full" className={css.artMark} />
              </div>

              <section className={css.nowPlaying}>
                <h1 className={css.title}>{currentTrack.title}</h1>
                <p className={css.subtitle}>{currentTrack.subtitle}</p>
                {live ? (
                  <p className={css.live}>
                    <span aria-hidden className={css.liveDot} /> Live
                  </p>
                ) : null}
                {statusLine ? (
                  <p role="status" className={classes(css.status, failed && css.statusFailed)}>
                    {statusLine}
                  </p>
                ) : null}
              </section>

              <section className={css.controls}>
                {live ? null : (
                  <div className={css.progress}>
                    <p className={css.partTitle}>
                      {segment?.title}
                      <span className={css.partCount}>, part {segmentIndex + 1} of {segments.length}</span>
                    </p>
                    <input
                      type="range"
                      aria-label="Position in this part"
                      min={0}
                      max={duration || 0}
                      step={1}
                      value={Math.min(position, duration || 0)}
                      onChange={(event) => seek(Number(event.target.value))}
                      className={css.range}
                    />
                    <div className={css.times}>
                      <span>{clock(position)}</span>
                      <span>{clock(duration)}</span>
                    </div>
                  </div>
                )}

                <div className={css.transport}>
                  {live ? null : (
                    <Button type="button" variant="ghost" size="icon" className={css.skip} disabled={segmentIndex === 0} onClick={() => skipSegment(-1)}>
                      <SkipBack />
                      <span className="sr-only">Previous part</span>
                    </Button>
                  )}
                  <Button type="button" className={css.play} onClick={togglePlay}>
                    {isPlaying ? <Pause /> : <Play className={css.playIcon} />}
                    <span className="sr-only">{isPlaying ? "Pause" : failed ? "Play again" : "Play"}</span>
                  </Button>
                  {live ? null : (
                    <Button type="button" variant="ghost" size="icon" className={css.skip} disabled={segmentIndex >= segments.length - 1} onClick={() => skipSegment(1)}>
                      <SkipForward />
                      <span className="sr-only">Next part</span>
                    </Button>
                  )}
                </div>

                <div className={classes(css.tools, live && css.toolsLive)}>
                  <ToolButton active={showMixer} label="Ambient" onClick={() => setShowMixer((v) => !v)} />
                  {live ? null : <ToolButton active={showText} label="Text" onClick={() => setShowText((v) => !v)} />}
                  <ToolButton
                    active={timer !== "Off"}
                    label={timer === "Off" ? "Timer" : timer}
                    onClick={() => setTimer((current) => TIMERS[(TIMERS.indexOf(current) + 1) % TIMERS.length])}
                  />
                </div>

                {showMixer ? (
                  <div className={css.panel}>
                    <p className={css.panelNote}>A quiet sound under the prayer, made on your phone.</p>
                    <div className={css.ambients}>
                      {ambientTracks.map((option) => {
                        const active = ambientTrack?.id === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            aria-pressed={active}
                            className={css.ambient}
                            onClick={() => setAmbientTrack(active ? null : option)}
                          >
                            {option.title}
                          </button>
                        );
                      })}
                    </div>
                    <div className={css.volume}>
                      <Volume aria-hidden className={css.volumeIcon} />
                      <input
                        type="range"
                        aria-label="Ambient volume"
                        min="0"
                        max="1"
                        step="0.05"
                        value={ambientVolume}
                        onChange={(event) => setAmbientVolume(Number(event.target.value))}
                        className={css.range}
                      />
                      <span className={css.volumeValue}>{Math.round(ambientVolume * 100)}%</span>
                    </div>
                  </div>
                ) : null}

                {!live && showText && segment ? (
                  <div className={classes(css.panel, css.textPanel)}>
                    <p className={css.partTitle}>{segment.title}</p>
                    <div className={classes("scripture-text", css.lines)}>
                      {segment.lines.map((line, index) => (
                        <p key={index}>{line}</p>
                      ))}
                    </div>
                  </div>
                ) : null}
              </section>

              <section aria-labelledby="sanctuary-choices" className={css.choices}>
                <h2 id="sanctuary-choices" className={css.choicesTitle}>Listen to</h2>
                <ul className={css.trackList}>
                  {tracks.map((track) => {
                    const active = track.id === currentTrack.id;
                    return (
                      <li key={track.id}>
                        <button
                          type="button"
                          aria-current={active ? "true" : undefined}
                          onClick={() => (active ? togglePlay() : playTrack(track))}
                          className={css.track}
                        >
                          <span className={css.trackText}>
                            <span className={css.trackTitle}>{track.title}</span>
                            <span className={css.trackSubtitle}>{track.subtitle}</span>
                          </span>
                          {active && isPlaying ? <Pause aria-hidden className={css.trackPlaying} /> : <Play aria-hidden className={css.trackPlay} />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <p className={css.footnote}>
                  Radio is streamed live from Ancient Faith Radio and needs a signal. The prayers are the app&rsquo;s own recordings.
                </p>
              </section>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function ToolButton({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={css.tool}
    >
      <span className={css.toolLabel}>{label}</span>
    </button>
  );
}
