import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useLocation, useNavigate } from "react-router";
import { ArrowLeft, Check, ChevronRight } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { classes } from "@/lib/classes";
import { openHelpPanel } from "@/lib/appEvents";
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
  setStoredRuleOfVigilance,
  type RuleOfVigilance,
  type VigilanceNeed,
  type VigilanceRhythm,
} from "@/lib/ruleOfVigilance";
import { RuleVariantPicker } from "@/components/app/RuleVariantPicker";
import { Switch } from "@/components/ui/switch";
import { nativeRemindersAvailable } from "@/lib/systemPrayerReminders";
import { turnOnPrayerReminder } from "@/lib/prayerReminderPrefs";
import { toast } from "sonner";
import { BrandMark } from "@/components/app/BrandMark";
import { useSettings } from "@/hooks/useSettings";
import type { CalendarMode } from "@/lib/settings";
import { TraditionPicker } from "@/components/app/TraditionPicker";
import { getTradition, isEasternCatholic, traditionChosen } from "@/lib/tradition";
import css from "./QuickStartDialog.module.css";

export const ONBOARDING_KEY = "onboarding:quickstart_done";
// "Look around first": setup waits until the next visit, and a small button on Today brings it back.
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

// Six short screens. Church comes first because the prayers, fasting notes and calendar follow it. Theme lives in the
// menu, and the calendar shares a screen with the calling.
type OnboardingStep = "welcome" | "church" | "about" | "need" | "rhythm" | "rule";

type NeedOption = {
  id: VigilanceNeed;
  title: string;
  description: string;
};

type RhythmOption = {
  id: VigilanceRhythm;
  title: string;
  description: string;
};

const steps: OnboardingStep[] = ["welcome", "church", "about", "need", "rhythm", "rule"];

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
  {
    id: "peace",
    title: "Peace from anxiety",
    description: "A quiet rule for returning to prayer when the heart is restless.",
  },
  {
    id: "discipline",
    title: "Discipline in prayer",
    description: "A daily rule small enough to keep.",
  },
  {
    id: "anger",
    title: "Help with anger",
    description: "Restraint and slower speech when you are pressed.",
  },
  {
    id: "sleep",
    title: "Sleep and evening stillness",
    description: "Compline before bed, then rest without the phone.",
  },
  {
    id: "scripture",
    title: "Scripture habit",
    description: "A short reading each day, read slowly.",
  },
  {
    id: "confession",
    title: "Confession preparation",
    description: "Questions to bring to confession.",
  },
  {
    id: "fasting",
    title: "Fasting support",
    description: "Practical help for keeping the fast with humility.",
  },
  {
    id: "exploring",
    title: "Just exploring",
    description: "A first step into prayer, reading and watchfulness (nepsis).",
  },
];

const rhythmOptions: RhythmOption[] = [
  {
    id: "morning",
    title: "Morning prayer",
    description: "Begin before the noise gathers.",
  },
  {
    id: "midday",
    title: "Midday return",
    description: "Use the chotki when the day is already moving.",
  },
  {
    id: "evening",
    title: "Evening prayer",
    description: "Let the day settle into prayer before sleep.",
  },
  {
    id: "small",
    title: "Two-minute rule",
    description: "Three short check-ins for commutes, shifts, classes, and busy weeks.",
  },
];

function StepDots({ index }: { index: number }) {
  return (
    <div className={css.dots} aria-label="Onboarding progress">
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
}: {
  selected: boolean;
  title: string;
  description: string;
  onClick: () => void;
  /** 1-based position among multiple selections, shown in place of the check mark. */
  order?: number;
  multiple?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={multiple ? selected : undefined}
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

// The pressure line is written "Under pressure: ...", which repeats the row's own label.
function withoutLabel(text: string) {
  return text.replace(/^Under pressure:\s*/i, "");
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
      <h2 id="onboarding-title" className={css.previewTitle}>Your daily prayer plan</h2>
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
    <aside aria-label="Your rule so far" aria-live="polite" className={css.soFar}>
      <p className={css.soFarLabel}>Your rule so far</p>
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
  // Opens by itself on a first visit unless setup was put off with "Look around first".
  const [open, setOpen] = useState(() => {
    if (done()) return false;
    if ((location.state as { lookAround?: boolean } | null)?.lookAround) defer();
    return !isDeferred();
  });
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedRole, setSelectedRole] = useState<ResponderMode>(() => getStoredResponderMode());
  const { settings, updateSettings } = useSettings();
  const easternCatholic = traditionChosen(settings) && isEasternCatholic(getTradition(settings));
  // Starts empty so the first tap becomes the lead need; the rule falls back to peace if none is chosen.
  const [selectedNeeds, setSelectedNeeds] = useState<VigilanceNeed[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(undefined);
  const [selectedRhythm, setSelectedRhythm] = useState<VigilanceRhythm>("morning");
  // Android only. Off until turned on.
  const canRemind = nativeRemindersAvailable();
  const [remind, setRemind] = useState(false);
  const reminderKey = selectedRhythm === "evening" ? "night" : "morning";
  const [remindAt, setRemindAt] = useState<Record<"morning" | "night", string>>({ morning: "07:00", night: "21:30" });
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
    // Every role keeps the same look; the role only tints its accent color (see seasonal.css).
    setStoredResponderMode(role);
  }

  function finish() {
    setStoredResponderMode(selectedRole);
    setStoredRuleOfVigilance(rule);
    setStoredItem(ONBOARDING_KEY, true);
    if (canRemind && remind) {
      const time = remindAt[reminderKey];
      void turnOnPrayerReminder(reminderKey, time).then((result) => {
        if (result.ok) toast.success(`${reminderKey === "night" ? "Night" : "Morning"} prayer reminder set for ${time}.`);
      });
    }
    setOpen(false);
    navigate("/today");
  }

  function skip() {
    setStoredResponderMode(selectedRole);
    setStoredRuleOfVigilance(rule);
    setStoredItem(ONBOARDING_KEY, true);
    setOpen(false);
  }

  // The header (and its Help panel) only mounts once the dialog closes, hence the wait.
  function helpNow() {
    skip();
    navigate("/today");
    window.requestAnimationFrame(() => window.setTimeout(openHelpPanel, 0));
  }

  function next() {
    if (step === "rule") {
      finish();
      return;
    }
    setStepIndex((current) => Math.min(current + 1, steps.length - 1));
  }

  // SetupRuleCard on Today brings setup back.
  function lookAround() {
    defer();
    setOpen(false);
  }

  if (!open) return <>{children}</>;

  return (
    <Dialog.Root open={open} onOpenChange={(nextOpen) => { if (!nextOpen) skip(); }}>
      <Dialog.Portal>
        <Dialog.Content
          className={css.dialog}
          aria-describedby={undefined}
          onInteractOutside={(event) => event.preventDefault()}
        >
          <Dialog.Title className="sr-only">Set up your daily rule, Step {stepIndex + 1} of {steps.length}</Dialog.Title>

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
            {stepIndex === 0 ? (
              <Button type="button" variant="ghost" className={css.quiet} onClick={lookAround}>
                Look around first
              </Button>
            ) : (
              <Button type="button" variant="ghost" className={css.quiet} onClick={skip}>
                Begin later
              </Button>
            )}
          </div>
        </header>

        <div ref={scrollArea} className={css.scroll}>
          <div className={classes(css.steps, step === "welcome" && css.stepsCentered)}>
          {step === "welcome" ? (
            <section className={css.narrow}>
              <BrandMark detail="full" title="Nepsis Shield" className={css.brand} />
              <h1 id="onboarding-title" className={classes(css.pageTitle, css.welcomeTitle)}>
                A small rule of prayer you can keep
              </h1>
              <p className={css.welcomeLead}>
                Answer a few short questions and we&rsquo;ll set out morning and evening prayers that fit your day. You can change them any
                time.
              </p>
              <button
                type="button"
                onClick={helpNow}
                className={classes("tap", css.helpNow)}
              >
                                <span className={css.helpText}>
                  <span className={css.helpTitle}>Need a moment of quiet right now?</span>
                  <span className={css.helpHint}>Skip setup and go straight to prayer. You can set up your rule later.</span>
                </span>
                <ChevronRight className={css.helpChevron} />
              </button>
            </section>
          ) : null}

          {step === "church" ? (
            <section>
              <div className={css.narrow}>
                <h1 id="onboarding-title" className={css.pageTitle}>
                  How do you pray?
                </h1>
                <p className={css.lead}>
                  The prayers, fasting notes and church links follow your answer. Not sure yet? Continue, and the app asks again on Today.
                </p>
              </div>
              <div className={css.traditions}>
                <TraditionPicker quiet />
              </div>
            </section>
          ) : null}

          {step === "about" ? (
            <section>
              <div className={css.narrow}>
                <h1 id="onboarding-title" className={css.pageTitle}>
                  Your calling
                </h1>
                <p className={css.lead}>
                  Most people choose Everyday life. If you serve in the military, police, fire, EMS, dispatch, corrections, or as a chaplain, choose it and the app adds support for your work.
                </p>
              </div>
              <div className={css.choices}>
                {responderModeOrder.map((role) => {
                  const selected = selectedRole === role;
                  return (
                    <SelectionCard
                      key={role}
                      selected={selected}
                      title={responderModeLabels[role]}
                      description={roleDescriptions[role]}
                      onClick={() => chooseRole(role)}
                    />
                  );
                })}
              </div>

              {/* Eastern Catholics get the Western Pascha option too; choosing their church already selected it. */}
              <h2 className={css.sectionTitle}>Which calendar does your parish keep?</h2>
              <p className={css.sectionLead}>
                {easternCatholic
                  ? "Most Melkite and Ruthenian parishes in the Americas keep the New Calendar with Pascha on the Western date. Ask your parish."
                  : "Fasts, feasts, and readings follow it. Nativity on December 25 is New Calendar; on January 7, Old Calendar. Not sure? Keep New Calendar."}
              </p>
              <div className={css.calendarChoices}>
                {(easternCatholic ? [westernCalendarOption, ...calendarOptions] : calendarOptions).map((option) => (
                  <SelectionCard
                    key={option.id}
                    selected={settings.calendarMode === option.id}
                    title={option.title}
                    description={option.description}
                    onClick={() => updateSettings({ calendarMode: option.id })}
                  />
                ))}
              </div>
            </section>
          ) : null}

          {step === "need" ? (
            <section>
              <div className={css.narrow}>
                <h1 id="onboarding-title" className={css.pageTitle}>
                  Where you most need watchfulness
                </h1>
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
                      title={option.title}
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
                <h1 id="onboarding-title" className={css.pageTitle}>
                  When you can pray
                </h1>
                <p className={css.lead}>
                  Choose a rhythm you can keep. A small rule kept in peace is a good beginning.
                </p>
              </div>
              <div className={css.choices}>
                {rhythmOptions.map((option) => (
                  <SelectionCard
                    key={option.id}
                    selected={selectedRhythm === option.id}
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
            {step === "rule" ? "Seal this Daily Rule" : "Continue"}
          </Button>
        </div>
      </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
