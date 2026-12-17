// Window events that let any screen open the header's Help panel or menu.
export const OPEN_HELP_EVENT = "nepsis:open-help";
export const OPEN_MENU_EVENT = "nepsis:open-menu";

export function openHelpPanel() {
  window.dispatchEvent(new Event(OPEN_HELP_EVENT));
}

/** Link state that opens the app without the setup screens, for "Back to app" on the public pages. */
export const LOOK_AROUND_STATE = { lookAround: true } as const;

/**
 * Set once setup is finished (QuickStartDialog writes it). Kept here so pages that only read it, such as the landing
 * page, do not load setup's code.
 */
export const ONBOARDING_KEY = "onboarding:quickstart_done";
