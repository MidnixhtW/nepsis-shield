import { Link } from "react-router";
import { LOOK_AROUND_STATE } from "@/lib/appEvents";
import { ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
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
            <Button asChild variant="outline" size="sm"><Link to="/download">Download APK</Link></Button>
          </>
        }
      />

      <div className="premium-card-stack">

        {RELEASE_NOTES.map((release) => (
          <Card key={release.version} className="rounded-3xl border-border/60 bg-card p-5 shadow-sm">
            {/* The version is the heading; the date under it is data, and the summary is the first line of the body. */}
            <h2 className="font-display text-xl leading-snug">
              {release.version === CURRENT_VERSION ? `${release.version}, this version (build ${CURRENT_BUILD})` : release.version}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground tabular-nums">{release.date}</p>
            <p className="mt-3 text-base leading-relaxed">{release.title}</p>

            <Separator className="my-4" />

            <div className="rounded-2xl border border-border/60 bg-muted/20 p-4">
              <div className="flex items-center gap-2">
                <ListChecks className="h-4 w-4 text-primary" />
                <p className="text-sm font-semibold">What changed</p>
              </div>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
                {release.changes.map((change) => (
                  <li key={change}>{change}</li>
                ))}
              </ul>
            </div>
          </Card>
        ))}
      </div>
    </PageContainer>
  );
}
