import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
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
import css from "./Settings.module.css";
import { PrayerReminders } from "@/components/app/PrayerReminders";
import { OtherReminders } from "@/components/app/OtherReminders";
import { PatronSaintSettings } from "@/components/app/NameDay";
import { ReaderVoiceSettings } from "@/components/app/ReaderVoiceSettings";
import { PageHead } from "@/components/app/PageHead";
import { ThemeToggle } from "@/components/app/ThemeToggle";
import { TraditionPicker } from "@/components/app/TraditionPicker";
import { getTradition, isEasternCatholic, traditionChosen } from "@/lib/tradition";
import type { CalendarMode, Jurisdiction, LanguagePref } from "@/lib/settings";

import { removeStoredItem } from "@/lib/deviceStorage";
import { setSilent, silentOn } from "@/lib/silent";
import {
  responderModeLabels,
  responderModeOrder,
  useResponderMode,
  type ResponderMode,
} from "@/lib/responderMode";
import { classes } from "@/lib/classes";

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
  const [silent, setSilentState] = useState(silentOn);
  const [responderMode, setResponderMode] = useResponderMode();
  const [offlineReady, setOfflineReady] = useState(false);
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.getRegistration().then((registration) => setOfflineReady(Boolean(registration))).catch(() => setOfflineReady(false));
  }, []);

  function saveCalendarMode(value: string) {
    if (!isCalendarMode(value)) return;
    updateSettings({ calendarMode: value });
    toast("Calendar updated", { description: "Today and the readings now follow this calendar." });
  }

  function saveJurisdiction(value: string) {
    if (!isJurisdiction(value)) return;
    updateSettings({ jurisdiction: value });
    toast("Jurisdiction updated", { description: "Church links and parish finders now follow it." });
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

  return (
    <PageContainer>
      <PageHead title="Settings" />

      <div className={css.grid}>

        <PrayerReminders />
        <OtherReminders />

        <Card id="role" className={classes(css.card, css.anchored)}>
          <div className={css.cardHead}>
            <div className={css.cardHeadText}>
              <h2 className={css.cardTitle}>Your role</h2>
              <p id="role-help" className={css.help}>
                What you do day to day. It shapes Today, the guide and the 60-second reset.
              </p>
            </div>
          </div>
          <div className={css.field}>
            <Label htmlFor="responder-mode" className={css.fieldLabel}>
              Default role
            </Label>
            <Select value={responderMode} onValueChange={saveResponderMode}>
              <SelectTrigger id="responder-mode" aria-describedby="role-help" className={classes(css.select, css.selectSoft)}>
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

        <Card className={css.card}>
          <div className={css.cardHead}>
            <div>
              <h2 className={css.cardTitle}>How you pray</h2>
              <p className={css.help}>Sets the prayers, fasting notes and church links. Your exact jurisdiction is under Advanced.</p>
            </div>
          </div>
          {!traditionChosen(settings) ? (
            <p className={css.help}>Until you choose, the app follows Orthodox (OCA) usage.</p>
          ) : null}
          <div className={css.pickerSlot}>
            <TraditionPicker />
          </div>
        </Card>

        <Card className={css.card}>
          <div className={css.cardHead}>
            <div>
              <h2 className={css.cardTitle}>Calendar</h2>
              <p id="calendar-mode-help" className={css.help}>Keep the calendar your parish keeps. If you are not sure, ask.</p>
            </div>
          </div>
          <div className={css.field}>
            <Label htmlFor="calendar-mode" className={css.fieldLabel}>Mode</Label>
            <Select value={settings.calendarMode} onValueChange={saveCalendarMode}>
              <SelectTrigger id="calendar-mode" aria-describedby="calendar-mode-help" className={css.select}>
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
            <div className={classes(css.toggleRow, css.toggleRowSplit)}>
              <div>
                <Label htmlFor="western-rite" className={css.optionLabel}>Western devotions too</Label>
                <p className={css.note}>Adds the Rosary, the Way of the Cross, Novenas and the Angelus to Pray.</p>
              </div>
              <Switch id="western-rite" checked={settings.westernRite} onCheckedChange={(checked) => updateSettings({ westernRite: checked })} />
            </div>
          ) : null}
        </Card>

        <PatronSaintSettings />

        <ReaderVoiceSettings />

        <Card className={css.card}>
          <h2 className={classes(css.cardTitle, css.cardTitleSpaced)}>Accessibility</h2>
          <div className={css.stack}>
            <ThemeToggle variant="row" />
            <ul className={css.toggleList}>
              <li className={classes(css.toggleRow, css.toggleListItem)}>
                <div>
                  <Label htmlFor="large-text" className={css.optionLabel}>Larger text</Label>
                  <p className={css.note}>Increases the base reading size.</p>
                </div>
                <Switch id="large-text" checked={settings.accessibility.largeText} onCheckedChange={(checked) => updateSettings({ accessibility: { largeText: checked } })} />
              </li>
              <li className={classes(css.toggleRow, css.toggleListItem)}>
                <div>
                  <Label htmlFor="high-contrast" className={css.optionLabel}>High contrast</Label>
                  <p className={css.note}>Strengthens text and border contrast.</p>
                </div>
                <Switch id="high-contrast" checked={settings.accessibility.highContrast} onCheckedChange={(checked) => updateSettings({ accessibility: { highContrast: checked } })} />
              </li>
              <li className={classes(css.toggleRow, css.toggleListItem)}>
                <div>
                  <Label htmlFor="reduce-motion" className={css.optionLabel}>Reduce motion</Label>
                  <p className={css.note}>Turns off animations.</p>
                </div>
                <Switch id="reduce-motion" checked={settings.accessibility.reduceMotion} onCheckedChange={(checked) => updateSettings({ accessibility: { reduceMotion: checked } })} />
              </li>
              <li className={classes(css.toggleRow, css.toggleListItem)}>
                <div>
                  <Label htmlFor="silent" className={css.optionLabel}>Silent</Label>
                  <p className={css.note}>No vibration and no clicks or chimes anywhere in the app. Read-aloud still plays when you start it.</p>
                </div>
                <Switch
                  id="silent"
                  checked={silent}
                  onCheckedChange={(checked) => {
                    setSilent(checked);
                    setSilentState(checked);
                  }}
                />
              </li>
            </ul>
          </div>
        </Card>

        <Card className={css.card}>
          <h2 className={classes(css.cardTitle, css.cardTitleSpaced)}>Today screen</h2>
          <div className={css.inset}>
            <div className={css.toggleRow}>
              <div>
                <Label htmlFor="show-grounding" className={css.optionLabel}>Show the 60-second reset on Today</Label>
                <p className={css.note}>Keeps the reset in reach on the first screen.</p>
              </div>
              <Switch
                id="show-grounding"
                checked={settings.personalization.showGroundingOnToday}
                onCheckedChange={(checked) => updateSettings({ personalization: { showGroundingOnToday: checked } })}
              />
            </div>
          </div>
          <Button type="button" variant="outline" className={css.softButton} onClick={resetOnboarding}>
            Reset onboarding
          </Button>
        </Card>

        <Accordion type="single" collapsible className={css.advanced}>
          <AccordionItem value="advanced" className={css.advancedItem}>
            <AccordionTrigger className={css.advancedTrigger}>Advanced: offline, jurisdiction, language</AccordionTrigger>
            <AccordionContent>
              <div className={css.advancedGrid}>
              <Card className={css.card}>
                <div className={css.cardHead}>
                  <div>
                    <h2 className={css.cardTitle}>Works with no signal</h2>
                    <p id="offline-help" className={css.help}>
                      Prayers and core pages can open on a flight or in the field.
                    </p>
                  </div>
                </div>
                <div className={css.inset}>
                  <div>
                    <div>
                      <p className={css.optionLabel}>{offlineReady ? "Ready offline" : "Not ready offline yet"}</p>
                      <p className={css.help}>
                        Open the installed app once with signal to get it ready. Daily readings and saints from the web still need signal.
                      </p>
                    </div>
                  </div>
                  <Button type="button" variant="outline" className={css.softButton} onClick={checkOffline}>
                    Check again
                  </Button>
                </div>
              </Card>

              <Card className={css.card}>
                <div className={css.cardHead}>
                  <div>
                    <h2 className={css.cardTitle}>Jurisdiction</h2>
                    <p id="jurisdiction-help" className={css.help}>Changes which church websites and parish finders the app links to. Melkite and most Byzantine Catholic parishes in the U.S. keep the New Calendar, so leave the calendar above on New unless your parish says otherwise.</p>
                  </div>
                </div>
                <div className={css.field}>
                  <Label htmlFor="jurisdiction" className={css.fieldLabel}>Preferred</Label>
                  <Select value={settings.jurisdiction} onValueChange={saveJurisdiction}>
                    <SelectTrigger id="jurisdiction" aria-describedby="jurisdiction-help" className={css.select}>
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

              <Card className={css.card}>
                <div className={css.cardHead}>
                  <div>
                    <h2 className={css.cardTitle}>Preferred content language</h2>
                    <p id="language-help" className={css.help}>Links to outside content in this language when it exists. The app itself stays in English.</p>
                  </div>
                </div>
                <div className={css.field}>
                  <Label htmlFor="language" className={css.fieldLabel}>Preferred</Label>
                  <Select value={settings.language} onValueChange={saveLanguage}>
                    <SelectTrigger id="language" aria-describedby="language-help" className={css.select}>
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

      <div className={css.footer}>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button type="button" variant="outline">Reset all settings</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reset all settings?</AlertDialogTitle>
              <AlertDialogDescription>
                Reminder times, calendar, jurisdiction, language, text size and contrast go back to their defaults.
                Your prayer list, journal and groups are kept.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep my settings</AlertDialogCancel>
              <AlertDialogAction onClick={reset}>Reset</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <p className={css.note}>Settings are kept on this phone only.</p>
      </div>
    </PageContainer>
  );
}
