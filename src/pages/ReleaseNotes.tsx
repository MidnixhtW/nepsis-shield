import { Link } from "react-router";
import { LOOK_AROUND_STATE } from "@/lib/appEvents";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageContainer } from "@/components/app/PageContainer";
import { PageHead } from "@/components/app/PageHead";
import { CURRENT_BUILD, CURRENT_VERSION, RELEASE_NOTES } from "@/lib/releaseInfo";

export default function ReleaseNotes() {
  return (
    <PageContainer>
      <PageHead
        title="Release notes"
        actions={
          <>
            <Button asChild variant="outline" size="sm"><Link to="/today" state={LOOK_AROUND_STATE}>Back to app</Link></Button>
            <Button asChild variant="outline" size="sm"><Link to="/download">Install</Link></Button>
          </>
        }
      />

      <div className="grid gap-4">
        {RELEASE_NOTES.map((release) => (
          <Card key={release.version} className="py-5">
            <h2 className="font-display text-xl leading-snug">
              {release.version === CURRENT_VERSION ? `${release.version}, this version (build ${CURRENT_BUILD})` : release.version}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground tabular-nums">{release.date}</p>
            <p className="mt-3 text-base leading-relaxed">{release.title}</p>

            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-foreground">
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
