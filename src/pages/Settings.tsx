import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ChevronRight } from "@/components/icons";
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
import { getTradition, isEasternCatholic, setUkrainianCatholic, traditionChosen } from "@/lib/tradition";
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
import { START_TUTORIAL_EVENT } from "@/components/app/QuickStartDialog";

const calendarModes = ["gregorian", "julian", "western"] as const;
const jurisdictions = ["oca", "goarch", "antiochian", "rocor", "melkite", "ruthenian"] as const;

// The groups at the top of the page, each a jump to its section below.
const groups = [
  { id: "reminders", label: "Reminders" },
  { id: "tradition", label: "Tradition and calendar" },
  { id: "reader-audio", label: "Reader and audio" },
  { id: "appearance", label: "Appearance" },
  { id: "data", label: "Data" },
] as const;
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
  }

  // Ukrainian Greek Catholics keep the Byzantine Catholic jurisdiction value, marked as Ukrainian on this device.
  function saveJurisdiction(value: string) {
    if (value === "ukrainian") {
      setUkrainianCatholic(true);
      updateSettings({ jurisdiction: "ruthenian" });
      return;
    }
    if (!isJurisdiction(value)) return;
    setUkrainianCatholic(false);
    updateSettings({ jurisdiction: value });
  }

  function saveLanguage(value: string) {
    if (!isLanguagePref(value)) return;
    updateSettings({ language: value });
  }

  function saveResponderMode(value: string) {
    if (!isResponder(value)) return;
    setResponderMode(value);
  }

  async function checkOffline() {
    if (!("serviceWorker" in navigator)) {
      toast.error("Offline use not available", { description: "This browser can't keep Nepsis Shield offline. Prayers open only with a signal here." });
      return;
    }

    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration) {
      setOfflineReady(false);
      return;
    }

    await registration.update();
    setOfflineReady(true);
  }

  function resetOnboarding() {
    removeStoredItem("onboarding:quickstart_done");
    toast("Setup questions will show next time");
  }

  function reset() {
    resetSettings();
  }

  const tradition = getTradition(settings);
  const easternCatholic = isEasternCatholic(tradition);

  return (
    <PageContainer>
      <PageHead title="Settings" parent={{ to: "/me", label: "Me" }} />

      <nav aria-label="Settings sections" className={css.index}>
        <ul className={css.indexList}>
          {groups.map((group) => (
            <li key={group.id}>
              <a href={`#${group.id}`} className={css.indexLink}>
                <span className={css.indexLabel}>{group.label}</span>
                <ChevronRight aria-hidden className={css.indexChevron} />
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className={css.groups}>
        <section id="reminders" aria-labelledby="reminders-title" className={css.group}>
          <h2 id="reminders-title" className={css.groupTitle}>Reminders</h2>
          <div className={css.grid}>
            <PrayerReminders />
            <OtherReminders />
          </div>
        </section>

        <section id="tradition" aria-labelledby="tradition-title" className={css.group}>
          <h2 id="tradition-title" className={css.groupTitle}>Tradition and calendar</h2>
          <div className={css.grid}>
            <Card className={css.card}>
              <div className={css.cardHead}>
                <div>
                  <h3 className={css.cardTitle}>How you pray</h3>
                  <p className={css.help}>Sets the prayers and church links for your Church. Your exact jurisdiction is under Advanced.</p>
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
                  <h3 className={css.cardTitle}>Calendar</h3>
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
              {easternCatholic ? (
                <p className={classes(css.note, css.noteSpaced)}>
                  Most Melkite and Byzantine Catholic parishes in the U.S. keep &ldquo;New Calendar, Pascha with Rome&rdquo;. Many Melkite parishes in the Middle East keep Pascha with the Orthodox. Ask your parish.
                </p>
              ) : null}
              {/* Western Rite Orthodox is a choice in "How you pray". A Melkite or Byzantine Catholic who also keeps Latin
                  devotions turns them on here, without leaving the Byzantine rhythm. */}
              {easternCatholic ? (
                <div className={classes(css.toggleRow, css.toggleRowSplit)}>
                  <div>
                    <Label htmlFor="western-rite" className={css.optionLabel}>Western devotions too</Label>
                    <p className={css.note}>Adds the Rosary, the Way of the Cross, Novenas, the Angelus and Western Compline to Pray.</p>
                  </div>
                  <Switch id="western-rite" checked={settings.westernRite} onCheckedChange={(checked) => updateSettings({ westernRite: checked })} />
                </div>
              ) : null}
            </Card>

            <PatronSaintSettings />

            <Card id="role" className={classes(css.card, css.anchored)}>
              <div className={css.cardHead}>
                <div className={css.cardHeadText}>
                  <h3 className={css.cardTitle}>Role</h3>
                  <p id="role-help" className={css.help}>
                    What you do day to day. Today and the prayer for a hard moment follow it.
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

            <Accordion type="single" collapsible className={css.advanced}>
              <AccordionItem value="advanced" className={css.advancedItem}>
                <AccordionTrigger className={css.advancedTrigger}>Advanced: jurisdiction and language</AccordionTrigger>
                <AccordionContent>
                  <div className={css.advancedGrid}>
                    <Card className={css.card}>
                      <div className={css.cardHead}>
                        <div>
                          <h3 className={css.cardTitle}>Jurisdiction</h3>
                          <p id="jurisdiction-help" className={css.help}>Changes which church websites and parish finders the app links to.</p>
                        </div>
                      </div>
                      <div className={css.field}>
                        <Label htmlFor="jurisdiction" className={css.fieldLabel}>Preferred</Label>
                        <Select value={tradition === "ukrainian-catholic" ? "ukrainian" : settings.jurisdiction} onValueChange={saveJurisdiction}>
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
                            <SelectItem value="ukrainian">Ukrainian Greek Catholic</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </Card>

                    <Card className={css.card}>
                      <div className={css.cardHead}>
                        <div>
                          <h3 className={css.cardTitle}>Preferred content language</h3>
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
        </section>

        <section id="reader-audio" aria-labelledby="reader-audio-title" className={css.group}>
          <h2 id="reader-audio-title" className={css.groupTitle}>Reader and audio</h2>
          <div className={css.grid}>
            <ReaderVoiceSettings />
            <Card className={css.card}>
              <div className={css.toggleRow}>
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
              </div>
            </Card>
          </div>
        </section>

        <section id="appearance" aria-labelledby="appearance-title" className={css.group}>
          <h2 id="appearance-title" className={css.groupTitle}>Appearance</h2>
          <div className={css.grid}>
            <Card className={css.card}>
              <ul className={css.toggleList}>
                <li className={classes(css.toggleRow, css.toggleListItem)}>
                  <span className={css.optionLabel}>Theme</span>
                  <ThemeToggle variant="row" />
                </li>
                <li className={classes(css.toggleRow, css.toggleListItem)}>
                  <div>
                    <Label htmlFor="large-text" className={css.optionLabel}>Larger text</Label>
                  </div>
                  <Switch id="large-text" checked={settings.accessibility.largeText} onCheckedChange={(checked) => updateSettings({ accessibility: { largeText: checked } })} />
                </li>
                <li className={classes(css.toggleRow, css.toggleListItem)}>
                  <div>
                    <Label htmlFor="high-contrast" className={css.optionLabel}>High contrast</Label>
                  </div>
                  <Switch id="high-contrast" checked={settings.accessibility.highContrast} onCheckedChange={(checked) => updateSettings({ accessibility: { highContrast: checked } })} />
                </li>
                <li className={classes(css.toggleRow, css.toggleListItem)}>
                  <div>
                    <Label htmlFor="reduce-motion" className={css.optionLabel}>Reduce motion</Label>
                  </div>
                  <Switch id="reduce-motion" checked={settings.accessibility.reduceMotion} onCheckedChange={(checked) => updateSettings({ accessibility: { reduceMotion: checked } })} />
                </li>
              </ul>
            </Card>

            <Card className={css.card}>
              <h3 className={classes(css.cardTitle, css.cardTitleSpaced)}>Today screen</h3>
              <div className={css.toggleRow}>
                <div>
                  <Label htmlFor="show-grounding" className={css.optionLabel}>Show the prayer for a hard moment on Today</Label>
                </div>
                <Switch
                  id="show-grounding"
                  checked={settings.personalization.showGroundingOnToday}
                  onCheckedChange={(checked) => updateSettings({ personalization: { showGroundingOnToday: checked } })}
                />
              </div>
              <div className={css.buttonRow}>
                <Button type="button" variant="outline" className={css.softButton} onClick={() => window.dispatchEvent(new Event(START_TUTORIAL_EVENT))}>
                  Take the tour again
                </Button>
                <Button type="button" variant="outline" className={css.softButton} onClick={resetOnboarding}>
                  Show setup questions again
                </Button>
              </div>
            </Card>
          </div>
        </section>

        <section id="data" aria-labelledby="data-title" className={css.group}>
          <h2 id="data-title" className={css.groupTitle}>Data</h2>
          <div className={css.grid}>
            <Card className={css.card}>
              <div className={css.cardHead}>
                <div>
                  <h3 className={css.cardTitle}>Works with no signal</h3>
                  <p className={css.help}>Prayers and core pages can open on a flight or in the field.</p>
                </div>
              </div>
              <p className={css.optionLabel}>{offlineReady ? "Ready offline" : "Not ready offline yet"}</p>
              <p className={css.help}>
                Open the installed app once with a signal to get it ready. Daily readings and saints from the web still need a signal.
              </p>
              <Button type="button" variant="outline" className={css.softButton} onClick={checkOffline}>
                Check offline status
              </Button>
            </Card>

            <Card className={css.card}>
              <h3 className={classes(css.cardTitle, css.cardTitleSpaced)}>Settings on this device</h3>
              <p className={css.note}>
                Settings are kept on this device only. To move them with your prayers and notes, use{" "}
                <Link to="/privacy" className={css.inlineLink}>Data and backup</Link>.
              </p>
              <div className={css.buttonRow}>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button type="button" variant="outline" className={css.softButton}>Reset all settings</Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Reset all settings?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Everything on this page goes back to its default. What you have written or saved elsewhere in the app stays.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Keep settings</AlertDialogCancel>
                      <AlertDialogAction onClick={reset}>Reset settings</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </Card>
          </div>
        </section>
      </div>
    </PageContainer>
  );
}
