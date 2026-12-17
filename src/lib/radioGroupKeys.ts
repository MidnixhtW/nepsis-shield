import type { KeyboardEvent } from "react";

const NEXT = new Set(["ArrowDown", "ArrowRight"]);
const PREVIOUS = new Set(["ArrowUp", "ArrowLeft"]);

/**
 * Arrow keys for a hand-built radio group (role="radiogroup" holding role="radio" buttons), as the ARIA radio group
 * pattern expects: arrows move to the next or previous radio and wrap, Home and End go to the ends. With
 * `select` (the default) the radio reached is also chosen; pass false where choosing does more than mark a choice.
 */
export function radioGroupKeyDown(event: KeyboardEvent<HTMLElement>, select = true) {
  const { key } = event;
  if (!NEXT.has(key) && !PREVIOUS.has(key) && key !== "Home" && key !== "End") return;
  const group = event.currentTarget;
  const radios = Array.from(group.querySelectorAll<HTMLElement>('[role="radio"]')).filter(
    (radio) => radio.closest('[role="radiogroup"]') === group && !radio.hasAttribute("disabled"),
  );
  const index = radios.indexOf(document.activeElement as HTMLElement);
  if (index < 0 || !radios.length) return;
  event.preventDefault();
  const last = radios.length - 1;
  const target =
    key === "Home" ? 0 : key === "End" ? last : NEXT.has(key) ? (index === last ? 0 : index + 1) : index === 0 ? last : index - 1;
  const radio = radios[target];
  radio.focus();
  if (select) radio.click();
}

/** One Tab stop per group: the chosen radio, or the first when none is chosen yet. */
export function radioTabIndex(selected: boolean, index: number, anySelected: boolean) {
  return selected || (!anySelected && index === 0) ? 0 : -1;
}
