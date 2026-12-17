import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { APP_SECTIONS, SITE_NAME, canonicalUrl, routeMeta } from "@/lib/routeMeta";

function setMeta(selector: string, attribute: "content" | "href", value: string) {
  document.head.querySelector(selector)?.setAttribute(attribute, value);
}

// App pages that share the home page's canonical link still get their own tab title and description, so a screen
// reader, the tab strip, history and a shared link can tell them apart. A view inside a hub (/pray?tab=counter) takes
// its heading's words for its title.
const SECTION_TITLES: Record<string, string> = Object.fromEntries(
  Object.entries(APP_SECTIONS).map(([path, section]) => [path, section.name]),
);

function withSite(name: string) {
  return `${name} – ${SITE_NAME}`;
}

const MAX_FRAMES = 90;

/** Calls `found` with the page's title once the new page has drawn it (a page may still be loading), or gives up. */
function whenTitleShows(found: (title: HTMLElement | null) => void) {
  let frame = 0;
  let count = 0;
  const look = () => {
    const title =
      document.getElementById("page-title") ?? document.querySelector<HTMLElement>("#main-content h1, main h1");
    if (title || count++ >= MAX_FRAMES) {
      found(title);
      return;
    }
    frame = requestAnimationFrame(look);
  };
  frame = requestAnimationFrame(look);
  return () => cancelAnimationFrame(frame);
}

// Typing in a field, a choice that rewrites the address (a radio, a tab list) or an open dialog keeps its focus.
function keepsFocus(active: Element | null, samePage: boolean) {
  if (!active || active === document.body || !active.isConnected) return false;
  if (document.querySelector('[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]')) return true;
  if (active.closest("input, textarea, select, [contenteditable='true']")) return true;
  // On the same page, a control still on screen changed the address itself, so focus stays with it. After a move to
  // another page, focus left on a tab, the menu or a link is moved to the new page's title.
  return samePage && !!active.closest("#main-content, main");
}

/**
 * Keeps the page title, description and canonical link in step with the page being shown, and after each move to
 * another page or hub view puts focus on that page's title (#page-title, from PageHead) so a screen reader reads where
 * it landed. The first page of a visit keeps the browser's own focus.
 */
export function RouteMetaSync() {
  const { pathname, search } = useLocation();
  const last = useRef<{ pathname: string; search: string } | null>(null);

  useEffect(() => {
    const meta = routeMeta(pathname);
    const url = canonicalUrl(meta);
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
    const section = SECTION_TITLES[path];
    const title = section ? withSite(section) : meta.title;
    const description = APP_SECTIONS[path]?.description ?? meta.description;
    document.title = title;
    setMeta('link[rel="canonical"]', "href", url);
    setMeta('meta[property="og:url"]', "content", url);
    setMeta('meta[name="description"]', "content", description);
    // Shared links show the page's own words, not the site's.
    setMeta('meta[property="og:title"]', "content", title);
    setMeta('meta[name="twitter:title"]', "content", title);
    setMeta('meta[property="og:description"]', "content", description);
    setMeta('meta[name="twitter:description"]', "content", description);
  }, [pathname]);

  useEffect(() => {
    const previous = last.current;
    last.current = { pathname, search };
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
    const section = SECTION_TITLES[path];
    const inHubView = Boolean(section && search);
    const moved = previous !== null && (previous.pathname !== pathname || previous.search !== search);
    if (!inHubView && !moved) return;

    return whenTitleShows((title) => {
      // A view inside a hub is named by its heading, such as "Jesus Prayer".
      const words = title?.textContent?.trim();
      if (inHubView && words) document.title = withSite(words);
      if (!moved || keepsFocus(document.activeElement, previous?.pathname === pathname)) return;
      // A page with no heading at all gets the main area, which takes focus the same way.
      const target = title ?? document.getElementById("main-content");
      if (!target) return;
      if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
      target.focus({ preventScroll: true });
    });
  }, [pathname, search]);

  return null;
}
