import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  CalendarDays,
  CheckCircle2,
  Church,
  Eye,
  Globe,
  MonitorSmartphone,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { useSettings } from "@/hooks/useSettings";
import { PageContainer } from "@/components/app/PageContainer";
import { PrayerReminders } from "@/components/app/PrayerReminders";
import { OtherReminders } from "@/components/app/OtherReminders";
import { PatronSaintSettings } from "@/components/app/NameDay";
import { ReaderVoiceSettings } from "@/components/app/ReaderVoiceSettings";
import { PageHead } from "@/components/app/PageHead";
import { ThemeToggle } from "@/components/app/ThemeToggle";
import { TraditionPicker } from "@/components/app/TraditionPicker";
import { getTradition, isEasternCatholic } from "@/lib/tradition";
import type { CalendarMode, Jurisdiction, LanguagePref } from "@/lib/settings";

import { removeStoredItem } from "@/lib/deviceStorage";
import {
  responderModeAccentClasses,
  responderModeLabels,
  responderModeOrder,
  useResponderMode,
  type ResponderMode,
} from "@/lib/responderMode";
import { cn } from "@/lib/utils";

const calendarModes = ["gregorian", "julian", "western"] as const;
const jurisdictions = ["oca", "goarch", "antiochian", "rocor", "melkite", "ruthenian"] as const;
const languages = ["en", "el", "ru", "ar"] as const;

function isCalendarMode(value: string): value is CalendarMode {
  return calendarModes.includes(value as CalendarMode);
}

function isJurisdiction(value: string): value is Jurisdiction {
  return jurisdictions.includes(value as Jurisdiction);
}

function isLanguagePref(value: string): value is LanguagePref {
  return languages.includes(value as LanguagePref);
}

function isResponder(value: string): value is ResponderMode {
  return responderModeOrder.includes(value as ResponderMode);
}

export default function Settings() {
  const { settings, updateSettings, resetSettings } = useSettings();
  const [responderMode, setResponderMode] = useResponderMode();
  const [offlineReady, setOfflineReady] = useState(false);
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.getRegistration().then((registration) => setOfflineReady(Boolean(registration))).catch(() => setOfflineReady(false));
  }, []);

  function saveCalendarMode(value: string) {
    if (!isCalendarMode(value)) return;
    updateSettings({ calendarMode: value });
    toast("Calendar updated", { description: "Daily guidance will use your selected calendar." });
  }

  function saveJurisdiction(value: string) {
    if (!isJurisdiction(value)) return;
    updateSettings({ jurisdiction: value });
    toast("Jurisdiction updated", { description: "Source links and parish suggestions were adjusted." });
  }

  function saveLanguage(value: string) {
    if (!isLanguagePref(value)) return;
    updateSettings({ language: value });
    toast("Content language updated", { description: "Link suggestions will prefer that language when available. The interface remains in English." });
  }

  function saveResponderMode(value: string) {
    if (!isResponder(value)) return;
    setResponderMode(value);
    toast("Role updated", { description: `${responderModeLabels[value]} mode is now your default.` });
  }

  async function checkOffline() {
    if (!("serviceWorker" in navigator)) {
      toast.error("Not available here", { description: "This browser can't keep the app for offline use." });
      return;
    }

    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration) {
      setOfflineReady(false);
      toast("Not ready yet", { description: "Open the installed app once while you have signal, then check again." });
      return;
    }

    await registration.update();
    setOfflineReady(true);
    toast("Ready offline", { description: "Prayers and core pages will open with no signal." });
  }

  function resetOnboarding() {
    removeStoredItem("onboarding:quickstart_done");
    toast("Onboarding reset", { description: "The quick-start role picker will show again next time." });
  }

  function reset() {
    resetSettings();
    toast("Settings reset", { description: "Preferences are back to their defaults." });
  }

  const roleTheme = responderModeAccentClasses[responderMode];

  return (
    <PageContainer>
      <PageHead
        title="Settings"
        actions={<Button asChild variant="outline" size="sm"><Link to="/today">Back to app</Link></Button>}
      />

      <div className="premium-card-stack mt-5 lg:grid-cols-2">

        <PrayerReminders />
        <OtherReminders />

        <Card id="role" className={cn("scroll-mt-24 rounded-3xl p-5 shadow-sm", roleTheme.card)}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 break-words">
              <h2 className="text-base font-semibold tracking-tight">Your role</h2>
              <p id="role-help" className="mt-1 text-sm text-muted-foreground">
                What you do day to day. It shapes Today, the guide and Ground Me Now.
              </p>

            </div>
            <SlidersHorizontal className="h-5 w-5 shrink-0 text-muted-foreground" />
          </div>
          <Separator className="my-4" />
          <div className="grid gap-2">
            <Label htmlFor="responder-mode" className="text-xs font-semibold tracking-wide text-muted-foreground">
              Default role
            </Label>
            <Select value={responderMode} onValueChange={saveResponderMode}>
              <SelectTrigger id="responder-mode" aria-describedby="role-help" className="h-11 rounded-2xl bg-background/70">
                <SelectValue placeholder="Choose role" />
              </SelectTrigger>
              <SelectContent>
                {responderModeOrder.map((mode) => (
                  <SelectItem key={mode} value={mode}>{responderModeLabels[mode]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </Card>

        <Card className="rounded-3xl border-border/60 bg-card p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold tracking-tight">How you pray</h2>
              <p className="mt-1 text-sm text-muted-foreground">Sets the prayers, fasting notes and church links. Your exact jurisdiction is under Advanced.</p>
            </div>
            <Church className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="mt-4">
            <TraditionPicker />
          </div>
        </Card>

        <Card className="rounded-3xl border-border/60 bg-card p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold tracking-tight">Calendar</h2>
              <p id="calendar-mode-help" className="mt-1 text-sm text-muted-foreground">Keep the calendar your parish keeps. If you are not sure, ask.</p>
            </div>
            <CalendarDays className="h-5 w-5 text-muted-foreground" />
          </div>
          <Separator className="my-4" />
          <div className="grid gap-2">
            <Label htmlFor="calendar-mode" className="text-xs font-semibold tracking-wide text-muted-foreground">Mode</Label>
            <Select value={settings.calendarMode} onValueChange={saveCalendarMode}>
              <SelectTrigger id="calendar-mode" aria-describedby="calendar-mode-help" className="h-11 rounded-2xl">
                <SelectValue placeholder="Choose calendar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gregorian">New Calendar, Orthodox Pascha</SelectItem>
                <SelectItem value="julian">Old Calendar (Julian)</SelectItem>
                <SelectItem value="western">New Calendar, Pascha with Rome</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {/* Western Rite Orthodox is a choice in "How you pray". A Melkite or Byzantine Catholic who also keeps Latin
              devotions turns them on here, without leaving the Byzantine rhythm. */}
          {isEasternCatholic(getTradition(settings)) ? (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-muted/20 px-4 py-3">
              <div>
                <Label htmlFor="western-rite" className="text-sm font-medium">Western devotions too</Label>
                <p className="text-sm text-muted-foreground">Adds the Rosary, the Way of the Cross, Novenas and the Angelus to Pray.</p>
              </div>
              <Switch id="western-rite" checked={settings.westernRite} onCheckedChange={(checked) => updateSettings({ westernRite: checked })} />
            </div>
          ) : null}
        </Card>

        <PatronSaintSettings />

        <ReaderVoiceSettings />

        <Card className="rounded-3xl border-border/60 bg-card p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold tracking-tight">Accessibility</h2>
              <p id="accessibility-help" className="mt-1 text-sm text-muted-foreground">
                Adjust readability and motion across the app.
              </p>
            </div>
            <Eye className="h-5 w-5 text-muted-foreground" />
          </div>
          <Separator className="my-4" />
          <div className="grid gap-3">
            {/* The theme picker used to sit in every page header; it lives here and in the menu. */}
            <ThemeToggle variant="row" />
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-muted/20 px-4 py-3">
              <div>
                <Label htmlFor="large-text" className="text-sm font-medium">Larger text</Label>
                <p className="text-sm text-muted-foreground">Increases the base reading size.</p>
              </div>
              <Switch id="large-text" checked={settings.accessibility.largeText} onCheckedChange={(checked) => updateSettings({ accessibility: { largeText: checked } })} />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-muted/20 px-4 py-3">
              <div>
                <Label htmlFor="high-contrast" className="text-sm font-medium">High contrast</Label>
                <p className="text-sm text-muted-foreground">Strengthens text and border contrast.</p>
              </div>
              <Switch id="high-contrast" checked={settings.accessibility.highContrast} onCheckedChange={(checked) => updateSettings({ accessibility: { highContrast: checked } })} />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-muted/20 px-4 py-3">
              <div>
                <Label htmlFor="reduce-motion" className="text-sm font-medium">Reduce motion</Label>
                <p className="text-sm text-muted-foreground">Minimizes animations and transitions.</p>
              </div>
              <Switch id="reduce-motion" checked={settings.accessibility.reduceMotion} onCheckedChange={(checked) => updateSettings({ accessibility: { reduceMotion: checked } })} />
            </div>
          </div>
        </Card>

        <Card className="rounded-3xl border-border/60 bg-card p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold tracking-tight">Today screen</h2>
              <p id="personalization-help" className="mt-1 text-sm text-muted-foreground">
                Choose what appears on your main dashboard.
              </p>
            </div>
            <Sparkles className="h-5 w-5 text-muted-foreground" />
          </div>
          <Separator className="my-4" />
          <div className="rounded-2xl border border-border/60 bg-muted/20 px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <Label htmlFor="show-grounding" className="text-sm font-medium">Show Ground Me Now on Today</Label>
                <p className="text-sm text-muted-foreground">Keep the emergency reset visible on the dashboard.</p>
              </div>
              <Switch
                id="show-grounding"
                aria-describedby="personalization-help"
                checked={settings.personalization.showGroundingOnToday}
                onCheckedChange={(checked) => updateSettings({ personalization: { showGroundingOnToday: checked } })}
              />
            </div>
          </div>
          <Button type="button" variant="outline" className="mt-3 rounded-2xl border-border/60" onClick={resetOnboarding}>
            <RotateCcw className="mr-2 h-4 w-4" /> Reset onboarding
          </Button>
        </Card>

        <Accordion type="single" collapsible className="rounded-3xl border border-border/60 bg-card px-5 shadow-sm lg:col-span-2">
          <AccordionItem value="advanced" className="border-b-0">
            <AccordionTrigger className="text-base font-semibold tracking-tight">Advanced: offline, jurisdiction, language</AccordionTrigger>
            <AccordionContent>
              <div className="grid gap-4 pb-2 lg:grid-cols-2">
              <Card className="rounded-3xl border-border/60 bg-card p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold tracking-tight">Works with no signal</h2>
                    <p id="offline-help" className="mt-1 text-sm text-muted-foreground">
                      Prayers and core pages can open on a flight or in the field.
                    </p>
                  </div>
                  <MonitorSmartphone className="h-5 w-5 text-muted-foreground" />
                </div>
                <Separator className="my-4" />
                <div className="rounded-2xl border border-border/60 bg-muted/20 px-4 py-3">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className={cn("mt-0.5 h-4 w-4", offlineReady ? "text-primary" : "text-muted-foreground")} />
                    <div>
                      <p className="text-sm font-medium">{offlineReady ? "Ready offline" : "Not ready offline yet"}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Open the installed app once with signal to get it ready. Daily readings and saints from the web still need signal.
                      </p>
                    </div>
                  </div>
                  <Button type="button" variant="outline" className="mt-3 rounded-2xl border-border/60" onClick={checkOffline}>
                    Check again
                  </Button>
                </div>
              </Card>

              <Card className="rounded-3xl border-border/60 bg-card p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold tracking-tight">Jurisdiction</h2>
                    <p id="jurisdiction-help" className="mt-1 text-sm text-muted-foreground">Changes which church websites and parish finders the app links to. Melkite and most Byzantine Catholic parishes in the U.S. keep the New Calendar, so leave the calendar above on New unless your parish says otherwise.</p>
                  </div>
                  <Church className="h-5 w-5 text-muted-foreground" />
                </div>
                <Separator className="my-4" />
                <div className="grid gap-2">
                  <Label htmlFor="jurisdiction" className="text-xs font-semibold tracking-wide text-muted-foreground">Preferred</Label>
                  <Select value={settings.jurisdiction} onValueChange={saveJurisdiction}>
                    <SelectTrigger id="jurisdiction" aria-describedby="jurisdiction-help" className="h-11 rounded-2xl">
                      <SelectValue placeholder="Choose jurisdiction" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="oca">OCA</SelectItem>
                      <SelectItem value="goarch">GOARCH</SelectItem>
                      <SelectItem value="antiochian">Antiochian</SelectItem>
                      <SelectItem value="rocor">ROCOR</SelectItem>
                      <SelectItem value="melkite">Melkite Greek Catholic</SelectItem>
                      <SelectItem value="ruthenian">Byzantine Catholic (Ruthenian)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </Card>

              <Card className="rounded-3xl border-border/60 bg-card p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold tracking-tight">Preferred content language</h2>
                    <p id="language-help" className="mt-1 text-sm text-muted-foreground">Links to outside content in this language when it exists. The app itself stays in English.</p>
                  </div>
                  <Globe className="h-5 w-5 text-muted-foreground" />
                </div>
                <Separator className="my-4" />
                <div className="grid gap-2">
                  <Label htmlFor="language" className="text-xs font-semibold tracking-wide text-muted-foreground">Preferred</Label>
                  <Select value={settings.language} onValueChange={saveLanguage}>
                    <SelectTrigger id="language" aria-describedby="language-help" className="h-11 rounded-2xl">
                      <SelectValue placeholder="Choose language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="el">Greek</SelectItem>
                      <SelectItem value="ru">Russian</SelectItem>
                      <SelectItem value="ar">Arabic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </Card>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-5">
        <Button type="button" variant="outline" onClick={reset}><RotateCcw className="h-4 w-4" /> Reset</Button>
        <p className="text-sm text-muted-foreground">Settings are kept on this phone only.</p>
      </div>
    </PageContainer>
  );
}
