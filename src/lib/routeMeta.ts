// Title, description and canonical address for each public page. The app sets these as you move between pages, and
// the build writes a ready-made HTML file for each one (scripts/prerender.mjs) so crawlers and link previews that skip
// JavaScript still see the right page.

export const SITE_ORIGIN = "https://www.nepsisshield.com";
export const SITE_NAME = "Nepsis Shield";

export type RouteMeta = { path: string; title: string; description: string };

const HOME: RouteMeta = {
  path: "/",
  title: `${SITE_NAME}: free Orthodox prayer book for every day`,
  description:
    "Nepsis Shield: a free Orthodox Christian companion for prayer, Scripture, the saints, and the fasts, for everyday life and for those who serve.",
};

export const PUBLIC_ROUTES: RouteMeta[] = [
  {
    path: "/about",
    title: `About – ${SITE_NAME}`,
    description: "What Nepsis Shield is, who it is for, where its prayers and readings come from, and how to install it.",
  },
  {
    path: "/privacy",
    title: `Data and backup – ${SITE_NAME}`,
    description: "Your notes stay on your device. Export an encrypted backup, restore it, or delete everything Nepsis Shield keeps.",
  },
  { path: "/privacy-policy", title: `Privacy Policy – ${SITE_NAME}`, description: "The Nepsis Shield privacy policy." },
  { path: "/terms", title: `Terms of Use – ${SITE_NAME}`, description: "The Nepsis Shield terms of use." },
  { path: "/cookies", title: `Cookies – ${SITE_NAME}`, description: "Nepsis Shield sets no cookies. The Privacy Policy lists what it keeps on your device and why." },
  {
    path: "/download",
    title: `Install – ${SITE_NAME}`,
    description: "Install Nepsis Shield on your phone: add the web app to your home screen, or download the Android app.",
  },
  {
    path: "/field-manual",
    title: `Life and service guide – ${SITE_NAME}`,
    description: "Orthodox guidance for military, police, fire, EMS, dispatch and chaplains: stress, grief, travel, and keeping a rule on duty.",
  },
  { path: "/release-notes", title: `What's new – ${SITE_NAME}`, description: "Release notes for each version of Nepsis Shield." },
  { path: "/saints", title: `Saints – ${SITE_NAME}`, description: "Lives of the saints, warrior saints, saints of the West, and choosing a patron saint." },
];

/**
 * The app's own sections. They share the home page's canonical link, so crawlers are sent home, but each has its own
 * tab title and description, so a link shared from inside the app says where it leads.
 */
export const APP_SECTIONS: Record<string, { name: string; description: string }> = {
  "/today": {
    name: "Today",
    description: "Today as the Church keeps it: the day's icon, feast or fast, readings and saints, with morning and evening prayers.",
  },
  "/pray": {
    name: "Pray",
    description: "Morning, evening and night prayers, the Jesus Prayer on a prayer rope, and the services of the prayer book.",
  },
  "/read": {
    name: "Read",
    description: "The day's Epistle and Gospel, the whole Bible, and reading plans.",
  },
  "/learn": {
    name: "Learn",
    description: "Lives of the saints, the feasts and fasts, the Divine Liturgy, and prayers to learn by heart.",
  },
  "/me": {
    name: "Me",
    description: "Your rule of prayer, prayer list, journal and favorites, kept on this device.",
  },
  "/settings": {
    name: "Settings",
    description: "Your Church and calendar, reminders, reading aloud, and how the app looks.",
  },
  "/philokalia": {
    name: "Philokalia guide",
    description: "Questions on prayer and watchfulness, with answers drawn from the Philokalia.",
  },
};

/** Metadata for a path; app sections and unknown paths share the home page's, so they all point crawlers home. */
export function routeMeta(pathname: string): RouteMeta {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return PUBLIC_ROUTES.find((route) => route.path === path) ?? HOME;
}

export function canonicalUrl(meta: RouteMeta) {
  return meta.path === "/" ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${meta.path}`;
}
