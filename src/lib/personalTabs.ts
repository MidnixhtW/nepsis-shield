import type { PrayerTab } from "@/components/app/PrayerHub";

/** Your own tools (rule, names, groups, journal). They live under Me at /me?tab=, with Me lit in the tab bar.
 *  Old /pray?tab= links for them still open: Index redirects them to Me. */
export const PERSONAL_TABS: readonly PrayerTab[] = ["rule", "names", "groups", "journal"];

export const isPersonalTab = (tab: string | null | undefined): tab is PrayerTab => !!tab && (PERSONAL_TABS as readonly string[]).includes(tab);

/** The current address for a link saved before these tools moved to Me: /pray?tab=names&x=1 becomes /me?tab=names&x=1. */
export function currentAddress(to: string): string {
  const [path, query = ""] = to.split("?");
  if (path !== "/pray" || !isPersonalTab(new URLSearchParams(query).get("tab"))) return to;
  return `/me?${query}`;
}
