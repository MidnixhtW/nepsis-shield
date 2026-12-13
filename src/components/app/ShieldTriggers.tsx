import { useNavigate } from "react-router";
import { openHelpPanel } from "@/lib/appEvents";
import { helpItems, rememberHelpChoice, targetPath } from "@/lib/shieldTriggers";
import css from "./ShieldTriggers.module.css";

// Five shield triggers on the first screen of Today, under Begin and in thumb reach: one tap to the prayer that
// answers the moment. Anger, anxiety, temptation, weariness (acedia) and pride. "More" opens the Help panel with the
// rest and the crisis lines. One swipeable row, so it never pushes Begin off the screen.
const ON_TODAY = ["angry", "anxious", "tempted", "tired", "proud"];

export function ShieldTriggers() {
  const navigate = useNavigate();
  const items = ON_TODAY.map((key) => helpItems.find((item) => item.key === key)).filter((item) => item !== undefined);

  return (
    <ul aria-label="What is happening right now" className={css.row}>
      {items.map((item) => {
        return (
          <li key={item.key} className={css.item}>
            <button
              type="button"
              className={css.chip}
              aria-label={`${item.label}: ${item.line}`}
              onClick={() => {
                rememberHelpChoice(item);
                navigate(targetPath(item.target));
              }}
            >
              {item.label}
            </button>
          </li>
        );
      })}
      <li className={css.item}>
        <button type="button" className={css.chip} onClick={openHelpPanel}>
          More
        </button>
      </li>
    </ul>
  );
}
