import { Download as DownloadIcon, Watch } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { APK_GITHUB_REPOSITORY, buildWearFaceUrl } from "@/lib/apkDownload";

type WearFace = {
  name: string;
  file: string;
  image: string;
  alt: string;
  summary: string;
  details: string[];
};

// Sources and build steps live in wearos/ (see wearos/README.md).
const WEAR_FACES: WearFace[] = [
  {
    name: "St Michael",
    file: "nepsis-st-michael.apk",
    image: "/watch-faces/st-michael.png",
    alt: "St Michael watch face: an icon of the Archangel in gold, with Greek numerals on a blue ring and the time below",
    summary: "An icon of St Michael the Archangel, patron of all who protect others, lit for the hour of the day.",
    details: [
      "Dawn, day, vespers and night light, with the name of the prayer hour",
      "A crimson ring on great feasts, a fish on fast days",
      "Battery in the vigil lamp, steps around the halo, heart rate in the icon",
    ],
  },
  {
    name: "Orthodox Digital",
    file: "nepsis-orthodox-digital.apk",
    image: "/watch-faces/orthodox-digital.png",
    alt: "Orthodox Digital watch face: a gold three-bar cross above large gold numerals on black, with the date below",
    summary: "A quiet digital face on true black, with today's feasts and fasts in English.",
    details: [
      "Tap the cross for the Prayer to St Michael",
      "Steps, battery and heart rate in gold arcs and figures",
      "A dim, low-power always-on screen",
    ],
  },
];

const ADB_STEPS = `adb pair <ip>:<pairing port>
adb connect <ip>:<port>
adb install nepsis-st-michael.apk`;

export function WearOsFacesCard() {
  return (
    <Card id="watch-faces" className="scroll-mt-24 rounded-3xl border-border/60 bg-card p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <Badge className="rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
          <Watch className="mr-1 h-3.5 w-3.5" /> Wear OS
        </Badge>
        <Badge className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
          Pixel Watch and other Wear OS 4+ watches
        </Badge>
      </div>

      <h2 className="mt-4 text-2xl font-semibold tracking-tight">Watch faces</h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Keep watch at a glance. Two faces for your wrist, with the Church calendar built in: no phone, account or signal needed.
      </p>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {WEAR_FACES.map((face) => {
          const url = buildWearFaceUrl(APK_GITHUB_REPOSITORY, face.file);
          return (
            <div key={face.file} className="flex flex-col rounded-2xl border border-border/60 bg-background/60 p-4">
              <img
                src={face.image}
                alt={face.alt}
                width={480}
                height={480}
                loading="lazy"
                className="mx-auto aspect-square w-44 rounded-full bg-black sm:w-48"
              />
              <h3 className="mt-4 text-base font-semibold tracking-tight">{face.name}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{face.summary}</p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-xs leading-relaxed text-muted-foreground">
                {face.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
              <div className="mt-4 pt-1 sm:mt-auto">
                {url ? (
                  <Button asChild className="w-full rounded-2xl">
                    <a href={url} download={face.file}>
                      <DownloadIcon className="mr-2 h-4 w-4" /> Download {face.name}
                    </a>
                  </Button>
                ) : (
                  <div className="rounded-2xl border border-dashed border-border/70 bg-muted/30 px-4 py-2 text-center text-sm font-semibold text-muted-foreground">
                    Not hosted yet
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Separator className="my-5" />

      <h3 className="text-base font-semibold tracking-tight">Installing on your watch</h3>
      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Wear OS doesn't open downloaded files on the watch itself, so these are installed once from a computer with Android's adb tool.
      </p>
      <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
        <li>On the watch, open Settings, System, About, Versions and tap Build number seven times.</li>
        <li>In Settings, Developer options, turn on ADB debugging and Wireless debugging, on the same Wi-Fi as your computer.</li>
        <li>Choose Pair new device, then pair, connect and install from your computer:</li>
      </ol>
      <pre className="mt-3 overflow-x-auto rounded-2xl border border-border/60 bg-muted/30 p-3 text-xs leading-relaxed"><code>{ADB_STEPS}</code></pre>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Then press and hold your watch face and choose the new one. You can turn Wireless debugging off again afterwards.
      </p>
    </Card>
  );
}
