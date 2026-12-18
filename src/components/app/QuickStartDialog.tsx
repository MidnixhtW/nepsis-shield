import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useLocation, useNavigate } from "react-router";
import { ArrowLeft, Check } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { classes } from "@/lib/classes";
import { radioGroupKeyDown, radioTabIndex } from "@/lib/radioGroupKeys";
import { getStoredItem, setStoredItem } from "@/lib/deviceStorage";
import {
  getStoredResponderMode,
  responderModeLabels,
  responderModeOrder,
  setStoredResponderMode,
  type ResponderMode,
} from "@/lib/responderMode";

import {
  MAX_VIGILANCE_NEEDS,
  buildRuleOfVigilance,
  needLabels,
  setStoredRuleOfVigilance,
  type RuleOfVigilance,
  type VigilanceNeed,
  type VigilanceRhythm,
} from "@/lib/ruleOfVigilance";
import { RuleVariantPicker } from "@/components/app/RuleVariantPicker";
import { Switch } from "@/components/ui/switch";
import { Capacitor } from "@capacitor/core";
import { toast } from "sonner";
import { BrandMark } from "@/components/app/BrandMark";
import { useSettings } from "@/hooks/useSettings";
import type { CalendarMode } from "@/lib/settings";
import { TraditionPicker } from "@/components/app/TraditionPicker";
import { getTradition, isEasternCatholic, traditionChosen } from "@/lib/tradition";
import { useTheme } from "next-themes";
import { DEFAULT_THEME, THEME_CHOSEN_KEY } from "@/components/app/ThemeProvider";
import { ThemeSwatch, themeChoices } from "@/components/app/ThemeSwatch";
import { ONBOARDING_KEY } from "@/lib/appEvents";
import { RULE_SETTLES_LINE, ruleReminderTime } from "@/lib/ruleSchedule";
import css from "./QuickStartDialog.module.css";

// The key lives in appEvents so pages can read it without loading this dialog; it is re-exported for older imports.
export { ONBOARDING_KEY };
// Skipping setup waits until the next visit, and SetupRuleCard on Today brings it back.
const DEFERRED_KEY = "onboarding:deferred";

function isDeferred() {
  try {
    return window.sessionStorage.getItem(DEFERRED_KEY) === "1";
  } catch {
    return false;
  }
}

function defer() {
  try {
    window.sessionStorage.setItem(DEFERRED_KEY, "1");
  } catch {
    // Without session storage the setup simply shows again on the next page.
  }
}
export const START_TUTORIAL_EVENT = "nepsis:start-tutorial";

// Eight short screens. Church comes first because the prayers, fasting notes and calendar follow it. The calendar
// has a screen of its own, so nobody passes it without seeing it, then the calling, then the theme.
type OnboardingStep = "welcome" | "church" | "calendar" | "about" | "look" | "need" | "rhythm" | "rule";

type NeedOption = {
  id: VigilanceNeed;
  description: string;
};

type RhythmOption = {
  id: VigilanceRhythm;
  title: string;
  description: string;
};

const steps: OnboardingStep[] = ["welcome", "church", "calendar", "about", "look", "need", "rhythm", "rule"];

const calendarOptions: Array<{ id: CalendarMode; title: string; description: string }> = [
  {
    id: "gregorian",
    title: "New Calendar",
    description: "Nativity on December 25. Most parishes of the OCA, Greek, Antiochian, Romanian, and Bulgarian churches.",
  },
  {
    id: "julian",
    title: "Old Calendar",
    description: "Nativity on January 7. The Russian (including ROCOR), Serbian, Georgian, and Jerusalem churches, and Mount Athos.",
  },
];

// Offered only to Eastern Catholics: Orthodox parishes all keep the Orthodox Pascha.
const westernCalendarOption: { id: CalendarMode; title: string; description: string } = {
  id: "western",
  title: "New Calendar, Pascha with Rome",
  description: "Nativity on December 25 and Pascha on the Western date.",
};

const needOptions: NeedOption[] = [
  { id: "discipline", description: "From the prayer book, at the start and end of each day." },
  { id: "peace", description: "Said slowly through the day, with attention to the words." },
  { id: "sleep", description: "Small Compline, or part of it, before bed." },
  { id: "scripture", description: "The readings the Church appoints for each day." },
  { id: "confession", description: "An examination of conscience before you go." },
  { id: "anger", description: "Restraint and slower speech when you are pressed." },
  { id: "fasting", description: "The fasting rule for each day of the Church calendar." },
  { id: "exploring", description: "A first prayer and a short reading each day." },
];

const rhythmOptions: RhythmOption[] = [
  {
    id: "morning",
    title: "Morning prayer",
    description: "A few minutes when you wake.",
  },
  {
    id: "midday",
    title: "Midday",
    description: "A few Jesus Prayers on the prayer rope.",
  },
  {
    id: "evening",
    title: "Evening prayer",
    description: "A few minutes before bed.",
  },
  {
    id: "small",
    title: "Two minutes, three times a day",
    description: "For commutes, shifts, classes and busy weeks.",
  },
];

function StepDots({ index }: { index: number }) {
  return (
    <div className={css.dots} role="img" aria-label={`Setup progress: step ${index + 1} of ${steps.length}`}>
      {steps.map((step, i) => (
        <span
          key={step}
          className={css.dot}
          data-reached={i <= index || undefined}
        />
      ))}
    </div>
  );
}

function SelectionCard({
  selected,
  title,
  description,
  onClick,
  order,
  multiple = false,
  tabIndex,
}: {
  selected: boolean;
  title: string;
  description: string;
  onClick: () => void;
  /** 1-based position among multiple selections, shown in place of the check mark. */
  order?: number;
  /** Several may be chosen (a toggle button); otherwise one of a radio group. */
  multiple?: boolean;
  tabIndex?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      role={multiple ? undefined : "radio"}
      aria-checked={multiple ? undefined : selected}
      aria-pressed={multiple ? selected : undefined}
      tabIndex={tabIndex}
      className={css.choice}
      data-selected={selected || undefined}
    >
      <span className={css.choiceHead}>
        <span className={css.choiceMark}>
          {order ? <span className={css.choiceOrder}>{order}</span> : <Check className={css.choiceCheck} />}
        </span>
      </span>
      <span className={css.choiceTitle}>{title}</span>
      <span className={css.choiceDescription}>{description}</span>
    </button>
  );
}

// The four themes, Iconostasis checked until another is picked. Each pick applies at once, so the app changes behind
// the dialog.
function ThemeChoices({ label }: { label: string }) {
  const { theme, setTheme } = useTheme();
  const options = themeChoices;
  const current = options.some((item) => item.value === theme) ? theme : DEFAULT_THEME;

  function choose(value: string) {
    setStoredItem(THEME_CHOSEN_KEY, true);
    setTheme(value);
  }

  return (
    // eslint-disable-next-line jsx-a11y/interactive-supports-focus -- Roving tab stop: focus sits on the radios and the group only handles arrow keys (WAI-ARIA radio group).
    <div role="radiogroup" aria-label={label} className={css.looks} onKeyDown={radioGroupKeyDown}>
      {options.map((option, index) => {
        const selected = option.value === current;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={radioTabIndex(selected, index, true)}
            onClick={() => choose(option.value)}
            className={css.look}
          >
            <ThemeSwatch colours={option.colours} size="large" />
            <span className={css.lookHead}>
              <span className={css.lookName}>{option.label}</span>
              <Check aria-hidden className={css.lookCheck} />
            </span>
            <span className={css.lookDescription}>{option.description}</span>
          </button>
        );
      })}
    </div>
  );
}

// The pressure line is written "Under pressure: ...", which repeats the row's own label.
function withoutLabel(text: string) {
  const rest = text.replace(/^Under pressure:\s*/i, "");
  return rest.charAt(0).toUpperCase() + rest.slice(1);
}

function RulePreview({ rule, onVariantChange }: { rule: RuleOfVigilance; onVariantChange: (variant: string) => void }) {
  const rows = [
    ...(rule.practice ? [[rule.variantLabel ?? "Focus", rule.practice]] : []),
    ["Morning", rule.morning],
    ["Midday", rule.midday],
    ["Evening", rule.evening],
    ["Under pressure", withoutLabel(rule.underPressure)],
    ...(rule.also ?? []).map((item) => [`Also: ${item.label}`, item.body]),
  ];

  return (
    <div className={css.preview}>
      <Dialog.Title asChild>
        <h1 className={css.previewTitle}>Rule of prayer</h1>
      </Dialog.Title>
      <p className={css.previewSubtitle}>{rule.title}</p>
      <p className={css.previewNote}>{rule.pastoralNote}</p>
      <p className={css.previewLabel}>Choose a version</p>
      <RuleVariantPicker need={rule.need} value={rule.variant} onChange={onVariantChange} className={css.previewPicker} />
      <dl className={css.previewRows}>
        {rows.map(([label, body]) => (
          <div key={label} className={css.previewRow}>
            <dt className={css.previewRowLabel}>{label}</dt>
            <dd className={css.previewRowBody}>{body}</dd>
          </div>
        ))}
      </dl>
      <p className={css.previewNote}>{RULE_SETTLES_LINE}</p>
    </div>
  );
}

function RuleSoFar({ rule }: { rule: RuleOfVigilance }) {
  const rows = [
    ["Morning", rule.morning],
    ["Evening", rule.evening],
    ["Under pressure", withoutLabel(rule.underPressure)],
  ];
  return (
    <aside aria-label="Rule so far" className={css.soFar}>
      <p className={css.soFarLabel}>Rule so far</p>
      <p className={css.soFarTitle}>{rule.title}</p>
      <dl className={css.soFarRows}>
        {rows.map(([label, body]) => (
          <div key={label} className={css.soFarRow}>
            <dt className={css.soFarRowLabel}>{label}</dt>
            <dd className={css.soFarRowBody}>{body}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

// Who each choice is for, in plain words, so people can find themselves in the list.
const roleDescriptions: Record<ResponderMode, string> = {
  military: "Active duty, Guard, reserve and veterans",
  law: "Police, deputies and security",
  fire: "Firefighters and rescue crews",
  ems: "Medics, nurses and emergency care",
  dispatch: "911 and emergency communications",
  custody: "Corrections and detention",
  chaplain: "Chaplains and pastoral care",
  civilian: "Home, work and school",
};

export function QuickStartDialog({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const done = () => Boolean(getStoredItem<boolean>(ONBOARDING_KEY));
  // Opens by itself on a first visit to Today unless setup was skipped earlier in this visit. A shared link to any
  // other screen opens that screen; SetupRuleCard on Today offers setup later.
  const [open, setOpen] = useState(() => {
    if (done()) return false;
    const onToday = (location.pathname === "/" || location.pathname === "/today") && !location.search;
    if (!onToday) return false;
    if ((location.state as { lookAround?: boolean } | null)?.lookAround) defer();
    return !isDeferred();
  });
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedRole, setSelectedRole] = useState<ResponderMode>(() => getStoredResponderMode());
  const { settings, updateSettings } = useSettings();
  const easternCatholic = traditionChosen(settings) && isEasternCatholic(getTradition(settings));
  const calendarChoices = easternCatholic ? [westernCalendarOption, ...calendarOptions] : calendarOptions;
  // Starts empty so the first tap becomes the lead need; the rule falls back to peace if none is chosen.
  const [selectedNeeds, setSelectedNeeds] = useState<VigilanceNeed[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(undefined);
  const [selectedRhythm, setSelectedRhythm] = useState<VigilanceRhythm>("morning");
  // Android only (the same test as nativeRemindersAvailable, whose module loads only when a reminder is set). Off until turned on.
  const canRemind = Capacitor.isNativePlatform() && Capacitor.isPluginAvailable("LocalNotifications");
  const [remind, setRemind] = useState(false);
  const reminderKey = selectedRhythm === "evening" ? "night" : "morning";
  const [remindAt, setRemindAt] = useState<Record<"morning" | "night", string>>(() => ({ morning: ruleReminderTime("morning"), night: ruleReminderTime("night") }));
  const scrollArea = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [open]);

  useEffect(() => {
    scrollArea.current?.scrollTo(0, 0);
    const heading = scrollArea.current?.querySelector<HTMLElement>("h1, h2");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus();
    }
  }, [stepIndex]);

  useEffect(() => {
    function startTutorial() {
      setStepIndex(0);
      setSelectedRole(getStoredResponderMode());
      setOpen(true);
    }

    window.addEventListener(START_TUTORIAL_EVENT, startTutorial);
    return () => window.removeEventListener(START_TUTORIAL_EVENT, startTutorial);
  }, []);

  const step = steps[stepIndex];
  const rule = useMemo(
    () => buildRuleOfVigilance({ needs: selectedNeeds, rhythm: selectedRhythm, role: selectedRole, variant: selectedVariant }),
    [selectedNeeds, selectedRhythm, selectedRole, selectedVariant],
  );

  // Several needs may be chosen; the first stays the lead.
  function toggleNeed(need: VigilanceNeed) {
    let next = selectedNeeds;
    if (selectedNeeds.includes(need)) {
      next = selectedNeeds.filter((item) => item !== need);
    } else if (selectedNeeds.length < MAX_VIGILANCE_NEEDS) {
      next = [...selectedNeeds, need];
    }
    // A different lead need has different versions, so start again from its first one.
    if (next[0] !== selectedNeeds[0]) setSelectedVariant(undefined);
    setSelectedNeeds(next);
  }

  function chooseRole(role: ResponderMode) {
    setSelectedRole(role);
    // Every role keeps the same look and colours; the role shapes settings such as 24-hour times, not the theme.
    setStoredResponderMode(role);
  }

  function finish() {
    setStoredResponderMode(selectedRole);
    setStoredRuleOfVigilance(rule);
    setStoredItem(ONBOARDING_KEY, true);
    if (canRemind && remind) {
      const time = remindAt[reminderKey];
      void import("@/lib/prayerReminderPrefs")
        .then(({ turnOnPrayerReminder }) => turnOnPrayerReminder(reminderKey, time))
        .then((result) => {
          if (result.ok) toast.success(`${reminderKey === "night" ? "Night" : "Morning"} prayer reminder set for ${time}.`);
        })
        .catch(() => {});
    }
    setOpen(false);
    navigate("/today");
  }

  // Closing setup keeps what was chosen. A rule is saved only once a need was picked, so Today never shows a rule the
  // person did not choose.
  function skip() {
    setStoredResponderMode(selectedRole);
    if (selectedNeeds.length) setStoredRuleOfVigilance(rule);
    setStoredItem(ONBOARDING_KEY, true);
    setOpen(false);
  }

  function next() {
    if (step === "rule") {
      finish();
      return;
    }
    setStepIndex((current) => Math.min(current + 1, steps.length - 1));
  }

  // Skipping stays on the current screen. SetupRuleCard on Today brings setup back.
  function skipForNow() {
    defer();
    setOpen(false);
  }

  // Start on the step's heading rather than the first button, so Skip does not look like the default.
  function focusHeading(event: Event) {
    const heading = scrollArea.current?.querySelector<HTMLElement>("h1, h2");
    if (!heading) return;
    event.preventDefault();
    heading.tabIndex = -1;
    heading.focus();
  }

  // Nothing opened setup when it shows by itself, so give focus to the page that appears behind it.
  function focusPage(event: Event) {
    event.preventDefault();
    document.getElementById("main-content")?.focus();
  }

  if (!open) return <>{children}</>;

  return (
    <Dialog.Root open={open} onOpenChange={(nextOpen) => { if (!nextOpen) skip(); }}>
      <Dialog.Portal>
        <Dialog.Content
          className={css.dialog}
          aria-describedby={undefined}
          onInteractOutside={(event) => event.preventDefault()}
          onOpenAutoFocus={focusHeading}
          onCloseAutoFocus={focusPage}
        >

      <div className={css.frame}>
        <header className={css.header}>
          <div className={css.headerStart}>
            {stepIndex > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setStepIndex((current) => current - 1)}
              >
                <ArrowLeft />
                <span className="sr-only">Back</span>
              </Button>
            ) : null}
            <StepDots index={stepIndex} />
          </div>
          <div className={css.headerEnd}>
            <Button type="button" variant="ghost" className={css.quiet} onClick={skipForNow}>
              Skip for now
            </Button>
          </div>
        </header>

        <div ref={scrollArea} className={css.scroll}>
          <div className={classes(css.steps, step === "welcome" && css.stepsCentered)}>
          {step === "welcome" ? (
            <section className={css.narrow}>
              <BrandMark detail="full" title="Nepsis Shield" className={css.brand} />
              <Dialog.Title asChild>
                <h1 className={classes(css.pageTitle, css.welcomeTitle)}>
                  A small rule of prayer you can keep
                </h1>
              </Dialog.Title>
              <p className={css.welcomeLead}>
                Answer a few short questions and we&rsquo;ll set out morning and evening prayers that fit your day. You can change them any
                time.
              </p>
            </section>
          ) : null}

          {step === "church" ? (
            <section>
              <div className={css.narrow}>
                <Dialog.Title asChild>
                  <h1 className={css.pageTitle}>
                    How do you pray?
                  </h1>
                </Dialog.Title>
                <p className={css.lead}>
                  The prayers, fasting notes and church links follow your answer. Not sure yet? Continue, and the app asks again on Today.
                </p>
              </div>
              <div className={css.traditions}>
                <TraditionPicker />
              </div>
            </section>
          ) : null}

          {step === "calendar" ? (
            <section>
              <div className={css.narrow}>
                <Dialog.Title asChild>
                  <h1 className={css.pageTitle}>
                    Which calendar does your parish keep?
                  </h1>
                </Dialog.Title>
                {/* Eastern Catholics get the Western Pascha option too; choosing their church already selected it. */}
                <p className={css.lead}>
                  {easternCatholic
                    ? "Most Melkite and Byzantine Catholic parishes in the U.S. keep \"New Calendar, Pascha with Rome\". Many Melkite parishes in the Middle East keep Pascha with the Orthodox. Ask your parish."
                    : "Fasts, feasts, and readings follow it. Nativity on December 25 is New Calendar; on January 7, Old Calendar. Not sure? Keep New Calendar."}
                </p>
              </div>
              {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus -- Roving tab stop: focus sits on the radios and the group only handles arrow keys (WAI-ARIA radio group). */}
              <div role="radiogroup" aria-label="Calendar" className={css.choices} onKeyDown={radioGroupKeyDown}>
                {calendarChoices.map((option, index) => {
                  const selected = settings.calendarMode === option.id;
                  return (
                    <SelectionCard
                      key={option.id}
                      selected={selected}
                      tabIndex={radioTabIndex(selected, index, calendarChoices.some((item) => item.id === settings.calendarMode))}
                      title={option.title}
                      description={option.description}
                      onClick={() => updateSettings({ calendarMode: option.id })}
                    />
                  );
                })}
              </div>
            </section>
          ) : null}

          {step === "about" ? (
            <section>
              <div className={css.narrow}>
                <Dialog.Title asChild>
                  <h1 className={css.pageTitle}>
                    What is your work?
                  </h1>
                </Dialog.Title>
                <p className={css.lead}>
                  Most people choose Everyday life. If you serve in the military, police, fire, EMS, dispatch, corrections, or as a chaplain, choose it and the app adds support for your work.
                </p>
              </div>
              {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus -- Roving tab stop: focus sits on the radios and the group only handles arrow keys (WAI-ARIA radio group). */}
              <div role="radiogroup" aria-label="What is your work?" className={css.choices} onKeyDown={radioGroupKeyDown}>
                {responderModeOrder.map((role, index) => {
                  const selected = selectedRole === role;
                  return (
                    <SelectionCard
                      key={role}
                      selected={selected}
                      tabIndex={radioTabIndex(selected, index, responderModeOrder.includes(selectedRole))}
                      title={responderModeLabels[role]}
                      description={roleDescriptions[role]}
                      onClick={() => chooseRole(role)}
                    />
                  );
                })}
              </div>

            </section>
          ) : null}

          {step === "look" ? (
            <section>
              <div className={css.narrow}>
                <Dialog.Title asChild>
                  <h1 className={css.pageTitle}>
                    How should it look?
                  </h1>
                </Dialog.Title>
                <p className={css.lead}>
                  Tap a theme to see it now. You can change this later in Settings.
                </p>
              </div>
              <ThemeChoices label="How should it look?" />
            </section>
          ) : null}

          {step === "need" ? (
            <section>
              <div className={css.narrow}>
                <Dialog.Title asChild>
                  <h1 className={css.pageTitle}>
                    Where you most need watchfulness
                  </h1>
                </Dialog.Title>
                <p className={css.lead}>
                  Pick up to {MAX_VIGILANCE_NEEDS}. Your first choice leads your rule; the others add a practice each.
                </p>
                <p role="status" className={css.needCount}>
                  {selectedNeeds.length ? `${selectedNeeds.length} of ${MAX_VIGILANCE_NEEDS} chosen` : "Choose at least one"}
                </p>
              </div>
              <div className={classes(css.choices, css.choicesNear)}>
                {needOptions.map((option) => {
                  const position = selectedNeeds.indexOf(option.id);
                  return (
                    <SelectionCard
                      key={option.id}
                      multiple
                      selected={position >= 0}
                      order={position >= 0 ? position + 1 : undefined}
                      title={needLabels[option.id]}
                      description={option.description}
                      onClick={() => toggleNeed(option.id)}
                    />
                  );
                })}
              </div>
              {selectedNeeds.length ? <div className={css.soFarWrap}><RuleSoFar rule={rule} /></div> : null}
            </section>
          ) : null}

          {step === "rhythm" ? (
            <section>
              <div className={css.narrow}>
                <Dialog.Title asChild>
                  <h1 className={css.pageTitle}>
                    When you can pray
                  </h1>
                </Dialog.Title>
                <p className={css.lead}>
                  Choose a rhythm you can keep. A small rule kept in peace is a good beginning.
                </p>
              </div>
              {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus -- Roving tab stop: focus sits on the radios and the group only handles arrow keys (WAI-ARIA radio group). */}
              <div role="radiogroup" aria-label="When you can pray" className={css.choices} onKeyDown={radioGroupKeyDown}>
                {rhythmOptions.map((option, index) => (
                  <SelectionCard
                    key={option.id}
                    selected={selectedRhythm === option.id}
                    tabIndex={radioTabIndex(selectedRhythm === option.id, index, true)}
                    title={option.title}
                    description={option.description}
                    onClick={() => setSelectedRhythm(option.id)}
                  />
                ))}
              </div>
              {canRemind ? (
                <div className={css.remind}>
                  <Switch id="setup-remind" checked={remind} onCheckedChange={setRemind} />
                  <label htmlFor="setup-remind" className={css.remindLabel}>
                    Remind me for {reminderKey === "night" ? "night prayers" : "morning prayers"} at
                  </label>
                  <input
                    type="time"
                    value={remindAt[reminderKey]}
                    disabled={!remind}
                    aria-label="Reminder time"
                    onChange={(event) => setRemindAt((current) => ({ ...current, [reminderKey]: event.target.value || current[reminderKey] }))}
                    className={css.time}
                  />
                </div>
              ) : null}
              <div className={css.soFarWrap}><RuleSoFar rule={rule} /></div>
            </section>
          ) : null}

          {step === "rule" ? (
            <section className={css.ruleStep}>
              <RulePreview rule={rule} onVariantChange={setSelectedVariant} />
            </section>
          ) : null}
          </div>
        </div>
      </div>

      <div className={css.footer}>
        <div className={css.footerInner}>
          <div className={css.footerStatus}>
            <p className={css.footerText}>
              {step === "rule" ? rule.title : `Step ${stepIndex + 1} of ${steps.length}. You can change any of this later.`}
            </p>
          </div>
          <Button
            type="button"
            className={css.continue}
            onClick={next}
            disabled={step === "need" && selectedNeeds.length === 0}
          >
            {step === "rule" ? "Save this rule" : "Continue"}
          </Button>
        </div>
      </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
