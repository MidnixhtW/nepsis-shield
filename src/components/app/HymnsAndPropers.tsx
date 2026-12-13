import { useMemo, useState } from "react";
import { useCurrentDay } from "@/hooks/useCurrentDay";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAudio } from "@/components/app/AudioProvider";
import { useSettings } from "@/hooks/useSettings";
import { getSanctuaryTrack } from "@/lib/audioTracks";
import { buildOcaDailyUrl } from "@/lib/orthocal";
import { classes } from "@/lib/classes";
import css from "./HymnsAndPropers.module.css";
import { ExternalLink } from "@/components/icons";

type DailySource = "preferred" | "oca" | "goarch";

function formatGoarchChapelUrl(date: Date) {
  // GOARCH Online Chapel: /chapel?date=M/D/YYYY
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const y = date.getFullYear();
  return `https://www.goarch.org/chapel?date=${encodeURIComponent(`${m}/${d}/${y}`)}`;
}

function dailySourceUrl(source: DailySource, preferredJurisdiction: string, date: Date) {
  if (source === "oca") return buildOcaDailyUrl(date);
  if (source === "goarch") return formatGoarchChapelUrl(date);
  // preferred
  if (preferredJurisdiction === "goarch") return formatGoarchChapelUrl(date);
  return buildOcaDailyUrl(date);
}

export function HymnsAndPropers() {
  const today = useCurrentDay();
  const { settings } = useSettings();
  const { playTrack } = useAudio();
  const [source, setSource] = useState<DailySource>("preferred");

  const openUrl = useMemo(
    () => dailySourceUrl(source, settings.jurisdiction, today),
    [source, settings.jurisdiction, today],
  );

  return (
    <div className={css.stack}>
      <Card className={css.card}>
        <div className={css.header}>
          <div>
            <h2 className={css.title}>Hymns & propers</h2>
          </div>
        </div>

        <Separator className={css.separator} />

        <div className={css.body}>
          <div className={css.dateRow}>
            <div>
              <p className={css.date}>{format(today, "MMMM d")}</p>
            </div>

            <div className={css.sourceField}>
              <p className={css.sourceLabel}>Daily source</p>
              <Select value={source} onValueChange={(v) => setSource(v as DailySource)}>
                <SelectTrigger aria-label="Daily hymn source" className={css.sourceTrigger}>
                  <SelectValue placeholder="Choose" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="preferred">Preferred (Settings)</SelectItem>
                  <SelectItem value="oca">OCA</SelectItem>
                  <SelectItem value="goarch">GOARCH</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button asChild className="btn-wrap">
            <a href={openUrl} target="_blank" rel="noopener noreferrer"><span className="sr-only"> (opens in a new tab) </span>
              Open daily texts <ExternalLink className={css.openIcon} />
            </a>
          </Button>

          <div className={css.links}>
            <Button
              asChild
              variant="outline"
              className={classes("btn-wrap", css.linkButton)}
            >
              <a
                href="https://www.oca.org/saints/troparia"
                target="_blank"
                rel="noopener noreferrer"
              ><span className="sr-only"> (opens in a new tab) </span>
                Troparia & Kontakia (OCA) <ExternalLink />
              </a>
            </Button>

            <Button
              type="button"
              variant="outline"
              className={classes("btn-wrap", css.linkButton, css.radioButton)}
              onClick={() => playTrack(getSanctuaryTrack("afr-music"))}
            >
              Play live chant radio
            </Button>
          </div>

          <p className={css.credit}>
            Hymns are taken from the OCA, the Greek Orthodox Archdiocese and the AGES Digital Chant Stand.
          </p>
        </div>
      </Card>
    </div>
  );
}
