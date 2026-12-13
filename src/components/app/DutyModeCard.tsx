import type { LucideIcon } from "lucide-react";
import {
  Ambulance,
  Flag,
  Flame,
  HeartHandshake,
  HeartPulse,
  Radio,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import { responderModeOrder, useResponderMode, type ResponderMode } from "@/lib/responderMode";
import { toast } from "sonner";

type ResponderBrief = {
  label: string;
  badge: string;
  icon: LucideIcon;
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
    icon: Users,
    focus: "Build watchfulness in ordinary life: home, work, school, family, stress, rest, and the next faithful step.",
    prayer:
      "Lord Jesus Christ, steady my heart in the ordinary duties of this day. Teach me to pray simply, act faithfully, and return to peace without fear. Amen.",
    steps: [
      "Pause before the next task: breathe once and name the next faithful action.",
      "Keep one small prayer rule today rather than trying to fix everything at once.",
      "If stress rises, step back, pray the Jesus Prayer, and ask for help when needed.",
    ],
    reset: "After pressure: unclench your hands, thank God for one mercy, and return to one simple duty.",
    suitedFor: ["Home", "Work", "School", "Everyday stress"],

  },
  law: {
    label: "Law enforcement",
    badge: "Firm without anger",
    icon: ShieldCheck,
    focus: "Protect life, preserve truth, and keep command presence without contempt.",
    prayer:
      "Lord Jesus Christ, guard my mind, my words, and my hands. Make me watchful without fear, firm without anger, and merciful without weakness. Amen.",
    steps: [
      "Check your tone before contact: slower voice, fewer words, clear commands.",
      "Scan hands, exits, partners, and bystanders; do not let anger narrow your vision.",
      "Preserve dignity where possible: lawful, truthful, restrained, and accountable.",
    ],

    reset: "After the call: unclench your jaw, thank God for any life preserved, and name one truthful thing before replaying the scene.",
    suitedFor: ["Police", "Deputies", "Security", "Public safety"],
  },
  military: {
    label: "Military",
    badge: "Mission with restraint",
    icon: Flag,
    focus: "Stay mission-ready while guarding humility, discipline, lawful obedience, and the souls entrusted to your left and right.",
    prayer:
      "Lord Jesus Christ, guard me in danger, steady me under orders, and keep my strength obedient to mercy, truth, and lawful duty. Protect my unit and those we are sent to defend. Amen.",
    steps: [
      "Before movement or watch: check gear, orders, buddy, and conscience.",
      "Keep discipline under stress: speak clearly, obey lawful command, and refuse needless cruelty.",
      "Remember the person beside you; courage includes checking on your team after the adrenaline drops.",
    ],
    reset: "After the mission or watch: secure your gear, thank God for preservation, pray for your unit, and hand over what you cannot carry alone.",
    suitedFor: ["Active duty", "Guard", "Reserve", "Veterans"],
  },
  fire: {
    label: "Fire & rescue",
    badge: "Courage with crew discipline",
    icon: Flame,
    focus: "Move fast, stay humble, protect the crew, and serve the person in front of you.",
    prayer:
      "Lord of mercy, give me courage without recklessness, speed without panic, and love for every soul we are sent to protect. Amen.",
    steps: [
      "Breathe once before entry or action; courage still needs attention.",
      "Crew check: location, air, assignment, exit, and the one person most at risk.",
      "Let no adrenaline become pride; receive orders and give help cleanly.",
    ],
    reset: "After the call: wash up slowly, check on your crew, and offer the names of the injured and the rescued to God.",
    suitedFor: ["Firefighters", "Rescue", "Wildland", "Technical rescue"],
  },
  ems: {
    label: "EMS / medical",
    badge: "Clinical calm",
    icon: Ambulance,
    focus: "Treat the patient as an icon of God while your training keeps the scene moving.",
    prayer:
      "Christ the Physician, steady my hands and clear my mind. Help me treat this person, not only the problem, with skill, patience, and mercy. Amen.",
    steps: [
      "Scene safe, gloves on, first impression; let the algorithm carry what emotion cannot.",
      "Speak one human sentence to the patient or family before the next task.",
      "When outcomes are heavy, remember: faithfulness is not the same as control.",
    ],
    reset: "After the call: hydrate, document truthfully, and release what was never yours to command.",
    suitedFor: ["EMT", "Paramedic", "ER teams", "Medics"],
  },
  dispatch: {
    label: "Dispatch / comms",
    badge: "Voice in the storm",
    icon: Radio,
    focus: "Be the calm line between panic and help, even when no one sees the weight you carry.",
    prayer:
      "Lord Jesus Christ, make my voice calm, my listening sharp, and my heart protected from despair. Guide the responders I cannot see. Amen.",
    steps: [
      "Lower your shoulders before answering; your breath shapes the caller’s breath.",
      "Clarify location, danger, and need; do not absorb the panic as your own identity.",
      "Between calls, let silence return before the next voice arrives.",
    ],
    reset: "After the call: stand if you can, breathe out slowly, and pray for the caller and the units by role if you do not know their names.",
    suitedFor: ["911", "Dispatch", "Call takers", "Radio operators"],
  },
  custody: {
    label: "Corrections / custody",
    badge: "Order with restraint",
    icon: Users,
    focus: "Keep order without cruelty and remember that every confined person remains a person.",
    prayer:
      "Lord, set a guard over my mouth and my temper. Help me keep order with justice, restraint, and remembrance of every person’s dignity. Amen.",
    steps: [
      "Enter the unit with a settled face; do not let provocation choose your spirit.",
      "Use the least forceful lawful option that protects people and restores order.",
      "Watch for despair, manipulation, illness, and danger without becoming hard-hearted.",
    ],
    reset: "After the shift: leave the unit at the gate, pray for those still inside, and do one gentle thing at home on purpose.",
    suitedFor: ["Corrections", "Detention", "Jail staff", "Custody teams"],
  },
  chaplain: {
    label: "Chaplain / peer support",
    badge: "Presence before answers",
    icon: HeartHandshake,
    focus: "Bring prayerful presence without forcing words, fixing grief, or carrying everything alone.",
    prayer:
      "Holy Spirit, teach me when to speak, when to be silent, and when to simply remain. Make me a servant of peace and not the center of the moment. Amen.",
    steps: [
      "Arrive small: listen first, ask permission, and respect the chain of command.",
      "Offer a short prayer or blessing only when welcome; presence is already ministry.",
      "After trauma exposure, consult support instead of privately carrying every sorrow.",
    ],
    reset: "After the call: write one boundary, one grief, and one gratitude; place all three before God.",
    suitedFor: ["Chaplains", "Peer support", "Clergy", "CISM teams"],
  },
};

export function DutyModeCard({ onOpenFieldManual }: { onOpenFieldManual?: () => void }) {
  const [mode, setMode] = useResponderMode();
  const active = responderModes[mode];
  const Icon = active.icon;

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
    <Card className="py-5 sm:py-6">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,22rem),1fr))] items-start gap-6">
        <div>
          <h2 className="font-display text-2xl">Life and service modes</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Prayer, focus and reset language for ordinary life, public safety and service work.
          </p>

          <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-2">
            {responderModeOrder.map((key) => {
              const item = responderModes[key];
              const ItemIcon = item.icon;
              const selected = mode === key;
              return (
                <Button
                  key={key}
                  type="button"
                  variant="outline"
                  aria-pressed={selected}
                  className={cn(
                    "h-auto min-h-16 justify-start whitespace-normal px-3 py-2 text-left leading-tight",
                    selected && "border-foreground bg-hover",
                  )}
                  onClick={() => setMode(key)}
                >
                  <ItemIcon aria-hidden className="shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1 break-words">
                    <span className="block text-sm font-semibold leading-tight">{item.label}</span>
                    <span className="block text-xs font-normal leading-tight text-muted-foreground">{item.badge}</span>
                  </span>
                </Button>
              );
            })}
          </div>
        </div>

        <div className="min-w-0 break-words">
          <h3 className="flex items-center gap-2 font-display text-xl">
            <Icon aria-hidden className="h-5 w-5 shrink-0 text-accent" />
            {active.label}
          </h3>

          <p className="mt-3 text-sm leading-relaxed">{active.focus}</p>

          <blockquote className="scripture-text mt-3 border-l-2 border-border pl-4 leading-relaxed">{active.prayer}</blockquote>

          <ol className="mt-4 grid gap-2 text-sm leading-relaxed">
            {active.steps.map((step, index) => (
              <li key={step} className="flex gap-3">
                <span className="numeral w-4 shrink-0 text-right text-muted-foreground">{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>

          <p className="mt-4 flex items-start gap-2 text-sm leading-relaxed">
            <HeartPulse aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <span>{active.reset}</span>
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {active.suitedFor.map((item) => (
              <Badge key={item} variant="secondary">
                {item}
              </Badge>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" onClick={copyPrayer}>
              <Radio aria-hidden /> Copy prayer
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={copyBrief}>
              <Search aria-hidden /> Copy brief
            </Button>
            {onOpenFieldManual ? (
              <Button type="button" size="sm" variant="outline" onClick={onOpenFieldManual}>
                <HeartHandshake aria-hidden /> Life and service guide
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </Card>
  );
}
