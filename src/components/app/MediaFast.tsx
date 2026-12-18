import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { setMediaFast, useMediaFast } from "@/lib/mediaFast";
import css from "./MediaFast.module.css";

// "Keep a media fast", on each fast's page. Off by default. While it is on, Today leaves out its suggestions and only
// the rule's reminders come; the line under the switch says so in plain words.
export function MediaFast() {
  const on = useMediaFast();
  return (
    <div className={css.row}>
      <div className={css.text}>
        <Label htmlFor="media-fast" className={css.label}>Keep a media fast</Label>
        <p id="media-fast-hint" className={css.hint}>
          The app goes quieter. Today leaves out its suggestions, and only your rule&rsquo;s reminders come.
        </p>
        {on ? <p className={css.on}>Use screens less this fast. Leave the phone in another room for part of each evening.</p> : null}
      </div>
      <Switch id="media-fast" checked={on} aria-describedby="media-fast-hint" onCheckedChange={setMediaFast} />
    </div>
  );
}
