import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

const routes = [
  "/today",
  "/pray?tab=daily",
  "/pray?tab=rosary",
  "/pray?tab=prayers&prayer=jesus",
  "/pray?tab=sleep",
  "/pause",
  "/read?read=daily",
  "/read?read=bible",
  "/learn?tab=creed",
  "/learn?tab=byheart",
  "/saints",
  "/me",
  "/settings",
  "/about",
  "/privacy",
  "/privacy-policy",
  "/terms",
  "/cookies",
  "/me?tab=groups",
  "/download",
  "/field-manual",
] as const;

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

// The readings, Bible text and calendar come from these hosts; the test runs without them, as on a weak signal.
async function offlineSources(page: Page) {
  for (const host of ["https://orthocal.info/**", "https://bible-api.com/**", "https://bolls.life/**"]) {
    await page.route(host, (route) => route.fulfill({ status: 503, body: "" }));
  }
}

async function seriousViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  return results.violations
    .filter((violation) => violation.impact === "serious" || violation.impact === "critical")
    .map(({ id, impact, help, nodes }) => ({ id, impact, help, targets: nodes.map((node) => node.target.join(" ")) }));
}

for (const route of routes) {
  test(`${route} has no serious or critical accessibility violations`, async ({ page }) => {
    await offlineSources(page);
    await page.goto(route, { waitUntil: "domcontentloaded" });
    await expect(page.locator("#main-content, main").first()).toBeVisible();
    const found = await seriousViolations(page);
    expect(found, JSON.stringify(found, null, 2)).toEqual([]);
  });
}

test("keyboard users can reveal and use the skip link", async ({ page, browserName }) => {
  await page.goto("/today", { waitUntil: "domcontentloaded" });
  // Wait for the app to mount; a Tab pressed while only the loading screen exists has nothing to focus.
  await expect(page.locator("#main-content")).toBeVisible();
  const skipLink = page.getByRole("link", { name: "Skip to content" });
  // Safari reaches links only with Option+Tab, which WebKit under test does not reliably honor; there, focus the link
  // directly and check the part Safari users depend on: it shows, and Enter moves focus to the content.
  if (browserName === "webkit") await skipLink.focus();
  else await page.keyboard.press("Tab");
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeInViewport();
  await skipLink.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
});

test("large text and high contrast keep serious and critical accessibility clean", async ({ page }) => {
  await offlineSources(page);
  await page.addInitScript(() => {
    localStorage.setItem("app:settings", JSON.stringify({
      __wrapped: 1,
      ts: Date.now(),
      v: {
        calendarMode: "gregorian",
        jurisdiction: "oca",
        language: "en",
        reminders: { enableNotifications: false, morningHour: 7, eveningHour: 21 },
        accessibility: { largeText: true, highContrast: true, reduceMotion: true },
        personalization: { showGroundingOnToday: true },
      },
    }));
  });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/learn?tab=creed", { waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveClass(/a11y-large-text/);
  await expect(page.locator("html")).toHaveClass(/a11y-high-contrast/);
  const found = await seriousViolations(page);
  expect(found, JSON.stringify(found, null, 2)).toEqual([]);
});
