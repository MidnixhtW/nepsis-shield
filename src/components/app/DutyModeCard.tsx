import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { responderModeOrder, useResponderMode, type ResponderMode } from "@/lib/responderMode";
import { toast } from "sonner";
import css from "./DutyModeCard.module.css";

type ResponderBrief = {
  label: string;
  badge: string;
  focus: string;
  prayer: string;
  steps: string[];
  reset: string;
  suitedFor: string[];
};

const responderModes: Record<ResponderMode, ResponderBrief> = {
  civilian: {
    label: "Everyday life",
    badge: "Everyday faithfulness",
    focus: "Build watchfulness in ordinary life: home, work, school, family, stress, rest, and the next faithful step.",
    prayer:
      "Lord Jesus Christ, steady my heart in the ordinary duties of this day. Teach me to pray simply, act faithfully, and return to peace without fear. Amen.",
    steps: [
      "Pause before the next task: breathe once and name the next faithful action.",
      "Keep one small prayer rule today rather than trying to fix everything at once.",
      "If stress rises, step back, pray the Jesus Prayer, and ask for help when needed.",
    ],
    reset: "After pressure: unclench your hands, thank God for one mercy, and return to one simple duty.",
    suitedFor: ["home", "work", "school", "everyday stress"],
  },
  law: {
    label: "Law enforcement",
    badge: "Firm without anger",
    focus: "Protect life, preserve truth, and keep command presence without contempt.",
    prayer:
      "Lord Jesus Christ, guard my mind, my words, and my hands. Make me watchful without fear, firm without anger, and merciful without weakness. Amen.",
    steps: [
      "Check your tone before contact: slower voice, fewer words, clear commands.",
      "Scan hands, exits, partners, and bystanders; do not let anger narrow your vision.",
      "Preserve dignity where possible: lawful, truthful, restrained, and accountable.",
    ],
    reset: "After the call: unclench your jaw, thank God for any life preserved, and name one truthful thing before replaying the scene.",
    suitedFor: ["police", "deputies", "security", "public safety"],
  },
  military: {
    label: "Military",
    badge: "Mission with restraint",
    focus: "Stay mission-ready while guarding humility, discipline, lawful obedience, and the souls entrusted to your left and right.",
    prayer:
      "Lord Jesus Christ, guard me in danger, steady me under orders, and keep my strength obedient to mercy, truth, and lawful duty. Protect my unit and those we are sent to defend. Amen.",
    steps: [
      "Before movement or watch: check gear, orders, buddy, and conscience.",
      "Keep discipline under stress: speak clearly, obey lawful command, and refuse needless cruelty.",
      "Remember the person beside you; courage includes checking on your team after the adrenaline drops.",
    ],
    reset: "After the mission or watch: secure your gear, thank God for preservation, pray for your unit, and hand over what you cannot carry alone.",
    suitedFor: ["active duty", "National Guard", "reserve", "veterans"],
  },
  fire: {
    label: "Fire & rescue",
    badge: "Courage with crew discipline",
    focus: "Move fast, stay humble, protect the crew, and serve the person in front of you.",
    prayer:
      "Lord of mercy, give me courage without recklessness, speed without panic, and love for every soul we are sent to protect. Amen.",
    steps: [
      "Breathe once before entry or action; courage still needs attention.",
      "Crew check: location, air, assignment, exit, and the one person most at risk.",
      "Let no adrenaline become pride; receive orders and give help cleanly.",
    ],
    reset: "After the call: wash up slowly, check on your crew, and offer the names of the injured and the rescued to God.",
    suitedFor: ["firefighters", "rescue", "wildland", "technical rescue"],
  },
  ems: {
    label: "EMS / medical",
    badge: "Clinical calm",
    focus: "Treat the patient as an icon of God while your training keeps the scene moving.",
    prayer:
      "Christ the Physician, steady my hands and clear my mind. Help me treat this person, not only the problem, with skill, patience, and mercy. Amen.",
    steps: [
      "Scene safe, gloves on, first impression; let the algorithm carry what emotion cannot.",
      "Speak one human sentence to the patient or family before the next task.",
      "When outcomes are heavy, remember: faithfulness is not the same as control.",
    ],
    reset: "After the call: hydrate, document truthfully, and release what was never yours to command.",
    suitedFor: ["EMTs", "paramedics", "ER teams", "medics"],
  },
  dispatch: {
    label: "Dispatch / comms",
    badge: "Voice in the storm",
    focus: "Be the calm line between panic and help, even when no one sees the weight you carry.",
    prayer:
      "Lord Jesus Christ, make my voice calm, my listening sharp, and my heart protected from despair. Guide the responders I cannot see. Amen.",
    steps: [
      "Lower your shoulders before answering; your breath shapes the caller’s breath.",
      "Clarify location, danger, and need; do not absorb the panic as your own identity.",
      "Between calls, let silence return before the next voice arrives.",
    ],
    reset: "After the call: stand if you can, breathe out slowly, and pray for the caller and the units by role if you do not know their names.",
    suitedFor: ["911", "dispatch", "call takers", "radio operators"],
  },
  custody: {
    label: "Corrections / custody",
    badge: "Order with restraint",
    focus: "Keep order without cruelty and remember that every confined person remains a person.",
    prayer:
      "Lord, set a guard over my mouth and my temper. Help me keep order with justice, restraint, and remembrance of every person’s dignity. Amen.",
    steps: [
      "Enter the unit with a settled face; do not let provocation choose your spirit.",
      "Use the least forceful lawful option that protects people and restores order.",
      "Watch for despair, manipulation, illness, and danger without becoming hard-hearted.",
    ],
    reset: "After the shift: leave the unit at the gate, pray for those still inside, and do one kind thing at home on purpose.",
    suitedFor: ["corrections", "detention", "jail staff", "custody teams"],
  },
  chaplain: {
    label: "Chaplain / peer support",
    badge: "Presence before answers",
    focus: "Bring prayerful presence without forcing words, fixing grief, or carrying everything alone.",
    prayer:
      "Holy Spirit, teach me when to speak, when to be silent, and when to simply remain. Make me a servant of peace and not the center of the moment. Amen.",
    steps: [
      "Arrive small: listen first, ask permission, and respect the chain of command.",
      "Offer a short prayer or blessing only when welcome; presence is already ministry.",
      "After trauma exposure, consult support instead of privately carrying every sorrow.",
    ],
    reset: "After the call: write one boundary, one grief, and one gratitude; place all three before God.",
    suitedFor: ["chaplains", "peer support", "clergy", "CISM teams"],
  },
};

function listOf(items: string[]) {
  return items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}` : items.join("");
}

export function DutyModeCard({ onOpenFieldManual }: { onOpenFieldManual?: () => void }) {
  const [mode, setMode] = useResponderMode();
  const active = responderModes[mode];

  async function copyPrayer() {
    try {
      await navigator.clipboard.writeText(active.prayer);
      toast.success(`${active.label} prayer copied.`);
    } catch {
      toast.error("Couldn't copy prayer.");
    }
  }

  async function copyBrief() {
    const brief = `${active.label}\n${active.focus}\n\nPrayer:\n${active.prayer}\n\nSteps:\n${active.steps
      .map((step, index) => `${index + 1}. ${step}`)
      .join("\n")}\n\nReset:\n${active.reset}`;

    try {
      await navigator.clipboard.writeText(brief);
      toast.success(`${active.label} brief copied.`);
    } catch {
      toast.error("Couldn't copy brief.");
    }
  }

  return (
    <Card className={css.card}>
      <div className={css.layout}>
        <div>
          <h2 className={css.title}>Life and service modes</h2>
          <p className={css.intro}>
            Prayer, focus and reset language for ordinary life, public safety and service work.
          </p>

          <div className={css.modes}>
            {responderModeOrder.map((key) => {
              const item = responderModes[key];
              const selected = mode === key;
              return (
                <Button
                  key={key}
                  type="button"
                  variant="outline"
                  aria-pressed={selected}
                  className={css.mode}
                  onClick={() => setMode(key)}
                >
                  <span className={css.modeText}>
                    <span className={css.modeLabel}>{item.label}</span>
                    <span className={css.modeBadge}>{item.badge}</span>
                  </span>
                </Button>
              );
            })}
          </div>
        </div>

        <div className={css.brief}>
          <h3 className={css.briefTitle}>
            {active.label}
          </h3>

          <p className={css.focus}>{active.focus}</p>

          <blockquote className={cn("scripture-text", css.prayer)}>{active.prayer}</blockquote>

          <ol className={css.steps}>
            {active.steps.map((step, index) => (
              <li key={step} className={css.step}>
                <span className={cn("numeral", css.stepNumber)}>{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>

          <p className={css.reset}>
            {active.reset}
          </p>

          <p className={css.suited}>For {listOf(active.suitedFor)}.</p>

          <div className={css.actions}>
            <Button type="button" size="sm" variant="outline" onClick={copyPrayer}>
              Copy prayer
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={copyBrief}>
              Copy brief
            </Button>
            {onOpenFieldManual ? (
              <Button type="button" size="sm" variant="outline" onClick={onOpenFieldManual}>
                Life and service guide
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </Card>
  );
}
