import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { ExternalLink, Trash } from "@/components/icons";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  cleanupStoredByPrefix,
  getStoredItem,
  removeStoredItem,
  restoreStoredSnapshot,
  setStoredItem,
  snapshotStored,
} from "@/lib/deviceStorage";
import { addCustomRuleStep, removeCustomRuleStep, restoreCustomRuleStep, useDailyRhythm } from "@/lib/dailyHabits";
import { toastUndo } from "@/lib/undoToast";
import { createSimpleIcs, downloadTextFile } from "@/lib/ics";
import { currentSeason } from "@/lib/fastingSeasons";
import { useSettings } from "@/hooks/useSettings";
import { classes } from "@/lib/classes";
import { RULE_SETTLES_LINE, daysSinceKept } from "@/lib/ruleSchedule";
import { MyPrayers } from "@/components/app/MyPrayers";
import { RuleSchedule } from "@/components/app/RuleSchedule";
import css from "./PrayerRule.module.css";

type RuleMode = "short" | "standard" | "long";

type RulePrefs = {
  mode: RuleMode;
  includeMeals: boolean;
  includeCreed: boolean;
  includePsalm50: boolean;
};

type RuleProgress = Record<string, boolean>;

const DEFAULT_PREFS: RulePrefs = {
  mode: "short",
  includeMeals: true,
  includeCreed: true,
  includePsalm50: true,
};

function prefsKey() {
  return "prayer_rule:prefs";
}

function progressKey(dayKey: string) {
  return `prayer_rule:progress:${dayKey}`;
}

function saveEnabledKey() {
  return "privacy:prayer_rule_save";
}

const PROGRESS_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days
const CLEANUP_OLDER_THAN_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

export function PrayerRule() {
  const dayKey = useMemo(() => format(new Date(), "yyyy-MM-dd"), []);
  const rhythm = useDailyRhythm();
  const { settings } = useSettings();
  // The Prayer of St. Ephraim with bows belongs to Great Lent weekdays only.
  const lentenWeekday = useMemo(() => {
    const today = new Date();
    const weekday = today.getDay();
    return currentSeason(today, settings.calendarMode)?.season.id === "great-lent" && weekday >= 1 && weekday <= 5;
  }, [settings.calendarMode]);

  const [prefs, setPrefs] = useState<RulePrefs>(DEFAULT_PREFS);
  const [progress, setProgress] = useState<RuleProgress>({});
  const [saveEnabled, setSaveEnabled] = useState(true);
  const [customStepText, setCustomStepText] = useState("");

  useEffect(() => {
    cleanupStoredByPrefix("prayer_rule:progress:", CLEANUP_OLDER_THAN_MS);

    const saved = getStoredItem<boolean>(saveEnabledKey());
    setSaveEnabled(saved ?? true);

    const savedPrefs = getStoredItem<RulePrefs>(prefsKey());
    if (savedPrefs) setPrefs({ ...DEFAULT_PREFS, ...savedPrefs });

    const savedProgress = getStoredItem<RuleProgress>(progressKey(dayKey));
    if (savedProgress) setProgress(savedProgress);
  }, [dayKey]);

  useEffect(() => {
    setStoredItem(saveEnabledKey(), saveEnabled);
    if (!saveEnabled) {
      removeStoredItem(prefsKey());
      cleanupStoredByPrefix("prayer_rule:progress:", 0);
    }
  }, [saveEnabled]);

  useEffect(() => {
    if (!saveEnabled) return;
    setStoredItem(prefsKey(), prefs);
  }, [prefs, saveEnabled]);

  useEffect(() => {
    if (!saveEnabled) return;
    setStoredItem(progressKey(dayKey), progress, { ttlMs: PROGRESS_TTL_MS });
  }, [progress, dayKey, saveEnabled]);

  const steps = useMemo(() => {
    const base = [
      { id: "opening", label: "Opening prayers and Trisagion" },
      { id: "morning", label: "Morning prayer" },
      { id: "readings", label: "Epistle and Gospel" },
      { id: "rope", label: "Jesus Prayer rope" },
      { id: "work", label: "Offer today's work to Christ" },
      { id: "evening", label: "Evening thanksgiving and confession of sins" },
    ];

    const modeExtras: Array<{ id: string; label: string }> = [];
    if (prefs.mode === "standard" || prefs.mode === "long") {
      modeExtras.push({ id: "intercessions", label: "Intercessions for family, parish, enemies, sick, and departed" });
      modeExtras.push({ id: "mercy", label: "One act of mercy or reconciliation" });
      modeExtras.push({ id: "night", label: "Before sleep: Theotokos and guardian angel" });
    }
    if (prefs.mode === "long") {
      if (lentenWeekday) modeExtras.push({ id: "ephraim", label: "Prayer of St. Ephraim with bows" });
      modeExtras.push({ id: "silence", label: "Five minutes of stillness before God" });
    }

    const extras = [] as Array<{ id: string; label: string }>;

    if (prefs.includePsalm50) extras.push({ id: "psalm50", label: "Psalm 50 (51)" });
    if (prefs.includeCreed) extras.push({ id: "creed", label: "The Nicene Creed" });
    if (prefs.includeMeals) {
      extras.push({ id: "before_meals", label: "Before meals" });
      extras.push({ id: "after_meals", label: "After meals" });
    }

    const custom = rhythm.customRuleSteps.map((step) => ({
      id: `custom:${step.id}`,
      label: step.label,
    }));

    return [base[0], ...extras, ...custom, ...base.slice(1), ...modeExtras];
  }, [prefs, rhythm.customRuleSteps, lentenWeekday]);

  // After a few days away the rule opens with "Begin again", never with what was not prayed.
  const away = (daysSinceKept(rhythm.log, rhythm.todayKey) ?? 0) >= 2;

  function addCustomStep() {
    if (!addCustomRuleStep(customStepText)) return;
    setCustomStepText("");
  }

  return (
    <>
      <Card className={css.card}>
        <div className={css.header}>
          <div>
            <h2 className={css.title}>Rule of prayer</h2>
            <p className={css.intro}>
              Begin with a rule you can keep on your worst day. Add to it only with your priest's blessing.
            </p>
            <p className={css.intro}>{RULE_SETTLES_LINE}</p>
            {away ? <p className={css.beginAgain}>Begin again today. There is nothing to make up.</p> : null}
          </div>
        </div>

        <Separator className={css.separator} />

        <div className={css.body}>
          <div className={css.modeBox}>
            <p id="rule-length-label" className={css.modeLabel}>Length</p>
            <ToggleGroup
              type="single"
              aria-labelledby="rule-length-label"
              value={prefs.mode}
              onValueChange={(value) => value && setPrefs((p) => ({ ...p, mode: value as RuleMode }))}
              className={css.modes}
            >
              <ToggleGroupItem value="short" className={css.mode}>
                Short
              </ToggleGroupItem>
              <ToggleGroupItem value="standard" className={css.mode}>
                Standard
              </ToggleGroupItem>
              <ToggleGroupItem value="long" className={css.mode}>
                Longer
              </ToggleGroupItem>
            </ToggleGroup>
          </div>

          <div className={css.steps}>
            {steps.map((s) => (
              <label
                key={s.id}
                className={css.step}
              >
                <span className={css.stepLabel}>{s.label}</span>
                <Checkbox
                  checked={!!progress[s.id]}
                  onCheckedChange={(v) =>
                    setProgress((p) => ({ ...p, [s.id]: Boolean(v) }))
                  }
                />
              </label>
            ))}
            {!saveEnabled ? (
              <p className={css.muted}>
                Saving is off, so your ticks are not kept.
              </p>
            ) : null}
          </div>

          <div className={css.actions}>
            <Button
              variant="outline"
              className={css.outlined}
              onClick={() => {
                const before = progress;
                setProgress({});
                if (Object.values(before).some(Boolean)) toastUndo("Today's ticks were cleared.", () => setProgress(before));
              }}
            >
              Clear today's ticks
            </Button>
          </div>

          <Accordion type="multiple" className={css.accordion}>
            <AccordionItem value="customize" className={css.accordionItem}>
              <AccordionTrigger className={css.customizeTrigger}>
                Change the steps
              </AccordionTrigger>
              <AccordionContent className={css.panelBody}>
                <div className={css.panel}>
                  <div className={css.custom}>
                    <p className={css.optionLabel}>Custom steps</p>
                    <div className={css.addRow}>
                      <Input
                        value={customStepText}
                        onChange={(event) => setCustomStepText(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") addCustomStep();
                        }}
                        placeholder="Add a prayer or intention"
                        aria-label="Custom step"
                        className={css.addInput}
                      />
                      <Button type="button" onClick={addCustomStep}>
                        Add
                      </Button>
                    </div>
                    {rhythm.customRuleSteps.length ? (
                      <div className={css.customList}>
                        {rhythm.customRuleSteps.map((step) => (
                          <div key={step.id} className={css.customStep}>
                            <span className={css.customStepLabel}>{step.label}</span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className={css.removeStep}
                              onClick={() => {
                                const removed = removeCustomRuleStep(step.id);
                                if (removed) toastUndo(`${step.label} was removed.`, () => restoreCustomRuleStep(removed.step, removed.index));
                              }}
                            >
                              <Trash />
                              <span className="sr-only">Remove custom step</span>
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  <div className={css.option}>
                    <div>
                      <p className={css.optionLabel}>Include Before/After Meals</p>
                      <p className={css.muted}>Common prayers</p>
                    </div>

                    <Switch
                      aria-label="Include before and after meals"
                      checked={prefs.includeMeals}
                      onCheckedChange={(checked) =>
                        setPrefs((p) => ({ ...p, includeMeals: checked }))
                      }
                    />
                  </div>

                  <div className={css.option}>
                    <div>
                      <p className={css.optionLabel}>Include Psalm 50 (51)</p>
                      <p className={css.muted}>Optional</p>
                    </div>
                    <Switch
                      aria-label="Include Psalm 50 (51)"
                      checked={prefs.includePsalm50}
                      onCheckedChange={(checked) =>
                        setPrefs((p) => ({ ...p, includePsalm50: checked }))
                      }
                    />
                  </div>

                  <div className={css.option}>
                    <div>
                      <p className={css.optionLabel}>Include the Creed</p>
                      <p className={css.muted}>Optional</p>
                    </div>
                    <Switch
                      aria-label="Include the Creed"
                      checked={prefs.includeCreed}
                      onCheckedChange={(checked) =>
                        setPrefs((p) => ({ ...p, includeCreed: checked }))
                      }
                    />
                  </div>

                  <div className={css.links}>
                    <Button
                      type="button"
                      variant="outline"
                      className={classes("btn-wrap", css.outlined)}
                      onClick={() => {
                        const now = new Date();
                        const start = new Date(
                          Date.UTC(
                            now.getUTCFullYear(),
                            now.getUTCMonth(),
                            now.getUTCDate(),
                            7,
                            0,
                            0,
                          ),
                        );
                        const end = new Date(
                          Date.UTC(
                            now.getUTCFullYear(),
                            now.getUTCMonth(),
                            now.getUTCDate(),
                            7,
                            15,
                            0,
                          ),
                        );
                        const ics = createSimpleIcs({
                          title: "Morning prayer (Nepsis Shield)",
                          description: "Prayer, Scripture, repentance, work, intercession and mercy.",
                          start,
                          end,
                        });
                        downloadTextFile("morning-prayer.ics", ics, "text/calendar");
                      }}
                    >
                      Add morning prayer to calendar
                    </Button>

                    <Button
                      asChild
                      variant="outline"
                      className={classes("btn-wrap", css.outlined)}
                    >
                      <a
                        href="https://www.oca.org/orthodoxy/prayers"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Browse OCA prayer texts <ExternalLink className={css.trailingIcon} />
                      </a>
                    </Button>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="privacy" className={classes(css.accordionItem, css.privacyItem)}>
              <AccordionTrigger className={css.privacyTrigger}>Privacy and saving</AccordionTrigger>
              <AccordionContent className={css.panelBody}>
                <div className={css.privacyBox}>
                  <p className={css.muted}>
                    When this is on, your ticks and choices are kept on this device for 14 days.
                  </p>

                  <div className={css.rememberRow}>
                    <div>
                      <p className={css.optionLabel}>Remember on this device</p>
                      <p className={css.muted}>On by default</p>
                    </div>
                    <Switch aria-label="Remember on this device" checked={saveEnabled} onCheckedChange={setSaveEnabled} />
                  </div>

                  {saveEnabled ? (
                    <div className={css.clear}>
                      <Button
                        type="button"
                        variant="outline"
                        className={css.outlined}
                        onClick={() => {
                          const saved = snapshotStored(["prayer_rule:progress:"], [prefsKey()]);
                          const before = { prefs, progress };
                          removeStoredItem(prefsKey());
                          cleanupStoredByPrefix("prayer_rule:progress:", 0);
                          setPrefs(DEFAULT_PREFS);
                          setProgress({});
                          toastUndo("Saved rule settings and ticks were cleared.", () => {
                            restoreStoredSnapshot(saved);
                            setPrefs(before.prefs);
                            setProgress(before.progress);
                          });
                        }}
                      >
                        Clear saved data
                      </Button>
                    </div>
                  ) : null}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

        </div>
      </Card>
      {/* After the rule and its word about the priest's blessing: the prayers added to it, then when it is prayed. */}
      <MyPrayers />
      <RuleSchedule ruleSteps={steps} />
    </>
  );
}