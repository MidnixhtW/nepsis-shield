// The window event that lets any screen open the header's menu.
export const OPEN_MENU_EVENT = "nepsis:open-menu";

/** Link state that opens the app without the setup screens, for "Back to app" on the public pages. */
export const LOOK_AROUND_STATE = { lookAround: true } as const;

/**
 * Set once setup is finished (QuickStartDialog writes it). Kept here so pages that only read it, such as the landing
 * page, do not load setup's code.
 */
export const ONBOARDING_KEY = "onboarding:quickstart_done";
