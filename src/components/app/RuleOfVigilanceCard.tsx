import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { ChevronDown } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RuleVariantPicker } from "@/components/app/RuleVariantPicker";
import { getStoredResponderMode } from "@/lib/responderMode";
import {
  RULE_OF_VIGILANCE_CHANGED_EVENT,
  buildRuleOfVigilance,
  getStoredRuleOfVigilance,
  ruleNeeds,
  setStoredRuleOfVigilance,
  type RuleOfVigilance,
  type RuleTarget,
} from "@/lib/ruleOfVigilance";
import type { AppSection } from "@/components/app/AppShell";
import css from "./RuleOfVigilanceCard.module.css";

function defaultRule() {
  return buildRuleOfVigilance({
    need: "peace",
    rhythm: "morning",
    role: getStoredResponderMode(),
  });
}

function RuleRow({ label, body }: { label: string; body: string }) {
  return (
    <div className={css.row}>
      <dt className={css.rowLabel}>{label}</dt>
      <dd className={css.rowBody}>{body}</dd>
    </div>
  );
}

export function RuleOfVigilanceCard({
  onNavigate,
  compact = false,
}: {
  onNavigate?: (to: { section: AppSection; tab?: string; read?: string }) => void;
  /** During a fasting season the journey leads, so the rule starts collapsed to one line. */
  compact?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [storedRule, setStoredRule] = useState<RuleOfVigilance | null>(() => getStoredRuleOfVigilance());

  useEffect(() => {
    function refreshRule() {
      setStoredRule(getStoredRuleOfVigilance());
    }

    window.addEventListener(RULE_OF_VIGILANCE_CHANGED_EVENT, refreshRule);
    window.addEventListener("storage", refreshRule);
    window.addEventListener("focus", refreshRule);
    return () => {
      window.removeEventListener(RULE_OF_VIGILANCE_CHANGED_EVENT, refreshRule);
      window.removeEventListener("storage", refreshRule);
      window.removeEventListener("focus", refreshRule);
    };
  }, []);

  const [choosingVersion, setChoosingVersion] = useState(false);
  // Rebuild so rules saved before versions existed gain their practice and destination.
  const rule = useMemo(() => {
    const base = storedRule ?? defaultRule();
    return buildRuleOfVigilance({ needs: ruleNeeds(base), rhythm: base.rhythm, role: base.role, variant: base.variant });
  }, [storedRule]);

  function chooseVersion(variant: string) {
    const next = buildRuleOfVigilance({ needs: ruleNeeds(rule), rhythm: rule.rhythm, role: rule.role, variant });
    setStoredRuleOfVigilance(next);
    setStoredRule(next);
  }

  function begin() {
    const target: RuleTarget = rule.target ?? { section: "pray", tab: "daily" };
    onNavigate?.(target);
  }

  if (compact && !expanded) {
    return (
      <Card className={css.compact}>
        <p className={css.compactText}>
          <span className={css.strong}>{rule.title}</span>
          {rule.variantLabel ? <span className={css.muted}> ({rule.variantLabel})</span> : null}
        </p>
        {/* Pray now above already begins the prayers, so this line only opens the rule. */}
        <Button type="button" variant="outline" size="sm" aria-expanded={false} onClick={() => setExpanded(true)}>
          Show rule
        </Button>
      </Card>
    );
  }

  return (
    <Card className={css.card}>
      <div className={css.layout}>
        <div className={css.main}>
          <h2 className={css.title}>Rule of prayer</h2>
          <p className={css.subtitle}>{rule.title}</p>
          <button
            type="button"
            aria-expanded={choosingVersion}
            onClick={() => setChoosingVersion((open) => !open)}
            className={css.versionToggle}
          >
            Change version ({rule.variantLabel})
            <ChevronDown className={css.chevron} data-open={choosingVersion || undefined} />
          </button>
          {choosingVersion ? (
            <RuleVariantPicker need={rule.need} value={rule.variant} onChange={chooseVersion} className={css.variantPicker} />
          ) : null}
          <p className={css.note}>{rule.pastoralNote}</p>
          {onNavigate ? (
            <Button type="button" className={css.begin} onClick={begin}>
              {rule.primaryAction}
            </Button>
          ) : (
            <div className={css.beginPlaceholder}>
              {rule.primaryAction}
            </div>
          )}
          {/* The rule lives in one place, under Me. */}
          <p className={css.changeLine}>
            <Link to="/me?tab=rule" className={css.changeLink}>Change your rule</Link>
          </p>
        </div>

        <dl className={css.rows}>
          <RuleRow label="Morning" body={rule.morning} />
          <RuleRow label="Midday" body={rule.midday} />
          <RuleRow label="Evening" body={rule.evening} />
          <RuleRow label="Pressure" body={rule.underPressure} />
          {rule.practice ? <RuleRow label="Focus" body={rule.practice} /> : null}
          {(rule.also ?? []).map((item) => (
            <RuleRow key={item.need} label={`Also: ${item.label}`} body={item.body} />
          ))}
        </dl>
      </div>
    </Card>
  );
}
