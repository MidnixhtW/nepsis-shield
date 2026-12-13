import { useState } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { isBackupDue, snoozeBackupReminder } from "@/lib/backupReminder";
import css from "./BackupReminderCard.module.css";

// Monthly nudge to export: all data lives only on this device and is lost with it.
export function BackupReminderCard() {
  const [due, setDue] = useState(() => isBackupDue());
  if (!due) return null;

  return (
    <Card className={css.card} role="region" aria-label="Backup reminder">
      <div className={css.body}>
        <p className={css.title}>Back up your prayer data</p>
        <p className={css.text}>
          Your rule, journal, and progress are saved only on this device. An encrypted backup keeps them safe if you change phones or clear your browser.
        </p>
      </div>
      <div className={css.actions}>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            snoozeBackupReminder();
            setDue(false);
          }}
        >
          Remind me later
        </Button>
        <Button asChild size="sm">
          <Link to="/privacy#backup">Back up now</Link>
        </Button>
      </div>
    </Card>
  );
}
