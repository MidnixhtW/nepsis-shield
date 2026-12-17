import { useState } from "react";
import { Link } from "react-router";
import { LOOK_AROUND_STATE, ONBOARDING_KEY } from "@/lib/appEvents";
import { getStoredItem } from "@/lib/deviceStorage";
import { BEEN_HERE_KEY } from "@/lib/recentPlaces";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageContainer } from "@/components/app/PageContainer";
import { PageHead } from "@/components/app/PageHead";
import { CURRENT_BUILD, CURRENT_VERSION, RELEASE_NOTES } from "@/lib/releaseInfo";
import css from "./ReleaseNotes.module.css";

export default function ReleaseNotes() {
  // Someone arriving from a search or a shared link has no app to go back to yet.
  const [newcomer] = useState(() => !getStoredItem<boolean>(ONBOARDING_KEY) && !getStoredItem<boolean>(BEEN_HERE_KEY));
  return (
    <PageContainer>
      <PageHead
        title="Release notes"
        parent={{ to: "/about", label: "About" }}
        actions={
          <>
            <Button asChild variant="outline" size="sm"><Link to="/today" state={LOOK_AROUND_STATE}>{newcomer ? "Open the app" : "Back to app"}</Link></Button>
            <Button asChild variant="outline" size="sm"><Link to="/download">Install</Link></Button>
          </>
        }
      />

      <div className={css.list}>
        {RELEASE_NOTES.map((release) => (
          <Card key={release.version} className={css.release}>
            <h2 className={css.version}>
              {release.version === CURRENT_VERSION ? `${release.version}, this version (build ${CURRENT_BUILD})` : release.version}
            </h2>
            <p className={css.date}>{release.date}</p>
            <p className={css.summary}>{release.title}</p>

            <ul className={css.changes}>
              {release.changes.map((change) => (
                <li key={change}>{change}</li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </PageContainer>
  );
}
