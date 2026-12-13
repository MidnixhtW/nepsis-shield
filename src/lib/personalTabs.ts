import type { PrayerTab } from "@/components/app/PrayerHub";

/** Pray tabs that open from Me (rule, names, groups, journal). They keep their /pray?tab= addresses for old links,
 *  but their back link and the tab bar point to Me. */
export const PERSONAL_TABS: readonly PrayerTab[] = ["rule", "names", "groups", "journal"];

export const isPersonalTab = (tab: PrayerTab | null) => !!tab && PERSONAL_TABS.includes(tab);
