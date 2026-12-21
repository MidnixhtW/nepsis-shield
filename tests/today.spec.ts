import { expect, test } from "./fixtures";

// Today, set like a page of a church calendar: the day's whole icon, its name, one red line, the prayer for the hour as
// the one filled button, then the readings, the saints and a word from the Fathers, each said once.

const W = (v: unknown) => JSON.stringify({ __wrapped: 1, v, ts: Date.now() });

const DAY = {
  fast_level: 5,
  fast_level_desc: "Nativity Fast",
  fast_exception_desc: "",
  feasts: ["Forefeast of the Nativity"],
  saints: ["Virgin Martyr Juliana and Companions", "Themistocles the Martyr of Myra"],
  stories: [{ title: "Virgin Martyr Juliana and Companions", story: "<p>Her life, for the test.</p>" }],
  readings: [
    { source: "Epistle", display: "Hebrews 8.7-13", passage: [] },
    { source: "Gospel", display: "Mark 9.42-10.1", passage: [] },
  ],
  abbreviated_reading_indices: [],
  tone: 4,
};

test.use({ serviceWorkers: "block" });

test.beforeEach(async ({ page }) => {
  await page.route("https://orthocal.info/**", (route) => route.fulfill({ headers: { "access-control-allow-origin": "*" }, json: DAY }));
});

test("the day comes first: a whole icon with its credit, the feast, and one red line to the fast's page", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 21, 9, 0));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/today");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Today");
  const day = page.getByRole("region", { name: "Today's feast or season" });
  await expect(day.getByRole("heading", { level: 2 })).toHaveText("Forefeast of the Nativity");
  await expect(day.getByRole("link", { name: "Nativity Fast, sixth week. Strict fast. Tone 4." })).toHaveAttribute("href", "/fasts/nativity-fast");
  await expect(day.getByRole("link", { name: /^Icon: The Nativity/ })).toBeVisible();
  const icon = day.getByRole("img");
  await expect(icon).toHaveAttribute("src", /\/icons\/days\/nativity/);
  const off = await icon.evaluate((node: HTMLImageElement) => Math.abs(node.clientWidth / node.clientHeight - node.naturalWidth / node.naturalHeight));
  expect(off).toBeLessThan(0.02);
});

for (const [width, height] of [[390, 844], [375, 667], [320, 568]]) {
  test(`Begin shows whole above the tab bar at ${width} by ${height}`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(2026, 11, 21, 9, 0));
    await page.setViewportSize({ width, height });
    await page.goto("/today");
    const begin = page.getByRole("link", { name: "Begin morning prayers" });
    await expect(begin).toHaveAttribute("href", "/pray?tab=daily&begin=morning");
    await expect(page.getByRole("region", { name: "Today's feast or season" }).getByRole("link", { name: /Tone 4/ })).toBeVisible();
    const box = (await begin.boundingBox())!;
    const tabs = (await page.getByRole("navigation", { name: "Mobile primary navigation" }).boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.y + box.height).toBeLessThanOrEqual(tabs.y);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
}

test("each reading and each saint is named once, and a saved life opens in place", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 21, 9, 0));
  await page.goto("/today");
  await expect(page.getByText("Hebrews 8.7-13")).toHaveCount(1);
  await expect(page.getByText("Mark 9.42-10.1")).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Mark 9.42-10.1" })).toHaveAttribute("href", "/read?read=daily");
  const saints = page.getByRole("region", { name: "Saints of the day" });
  await expect(page.getByText("Virgin Martyr Juliana and Companions")).toHaveCount(1);
  // The feast already heads the page, so it is not listed with the saints.
  await expect(page.getByText("Forefeast of the Nativity")).toHaveCount(1);
  await saints.getByText("Virgin Martyr Juliana and Companions").click();
  await expect(saints.getByText("Her life, for the test.")).toBeVisible();
});

test("Today has one filled button, and none once the hour is said", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 21, 9, 0));
  await page.goto("/today");
  const filled = () =>
    page.locator("main").evaluate((main) => {
      const probe = document.createElement("div");
      probe.style.background = "hsl(var(--action))";
      document.body.append(probe);
      const action = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return Array.from(main.querySelectorAll("a, button")).filter((node) => getComputedStyle(node).backgroundColor === action).length;
    });
  await expect(page.getByRole("link", { name: "Begin morning prayers" })).toBeVisible();
  expect(await filled()).toBe(1);
  await page.evaluate(() => {
    const today = "2026-12-21";
    const records = { [today]: { date: today, habits: { prayer: true, reading: false, reflection: false, mercy: false }, prayers: { morning: true }, updatedAt: 1 } };
    localStorage.setItem("daily_rhythm:v1", JSON.stringify({ __wrapped: 1, v: { records, intentions: [], customRuleSteps: [] }, ts: Date.now() }));
  });
  await page.reload();
  await expect(page.getByRole("link", { name: "Pray again: morning prayers" })).toBeVisible();
  await expect(page.getByText("Said. Evening prayers later today.")).toBeVisible();
  expect(await filled()).toBe(0);
});

test("on a Great Feast the red line opens the feast's page", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 25, 9, 0));
  await page.goto("/today");
  await expect(page.getByRole("region", { name: "Today's feast or season" }).getByRole("link", { name: /Tone 4\./ })).toHaveAttribute("href", /^\/feasts\//);
});

test("the header is the name, Help now and the menu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/today", "/learn"]) {
    await page.goto(path);
    const banner = page.getByRole("banner");
    await expect(banner.getByText("Nepsis Shield")).toBeVisible();
    for (const control of [banner.getByRole("button", { name: "Help now" }), banner.getByRole("button", { name: "Open menu" })]) {
      const box = (await control.boundingBox())!;
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
    }
  }
});

test("the tab bar wears the ink marks, with a red rule under the open tab", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/today");
  const tabs = page.getByRole("navigation", { name: "Mobile primary navigation", exact: true });
  await expect(tabs.locator("svg")).toHaveCount(5);
  const marks = await tabs.locator("svg").evaluateAll((icons) => icons.map((icon) => icon.getAttribute("data-ink")));
  expect(marks).toEqual(["church", "cross", "book", "candle", "person"]);
  await expect(tabs.locator("img")).toHaveCount(0);
  await expect(tabs.getByRole("link", { name: "Today" })).toHaveAttribute("aria-current", "page");
  const rules = await tabs.getByRole("link").evaluateAll((links) => links.map((link) => getComputedStyle(link.querySelector("span span")!).borderBottomColor));
  expect(new Set(rules.slice(1)).size).toBe(1);
  expect(rules[0]).not.toBe(rules[1]);
});

test("the word from the Fathers gives the saying, who said it, its source and Share", async ({ page }) => {
  await page.goto("/today");
  const card = page.getByRole("region", { name: "A word from the Fathers" });
  await expect(card.locator("blockquote")).toBeVisible();
  await expect(card.locator("figcaption")).toBeVisible();
  await expect(card.getByText(/Sayings of the Holy Fathers/)).toBeVisible();
  await expect(card.getByRole("button", { name: "Share" })).toBeVisible();
  await expect(card.locator("img")).toHaveCount(0);
});

test("a Western Rite hour said reads as a sentence", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 18, 8, 0));
  await page.addInitScript(() => {
    localStorage.setItem("app:settings", JSON.stringify({ __wrapped: 1, ts: Date.now(), v: { calendarMode: "gregorian", jurisdiction: "antiochian", westernRite: true, language: "en" } }));
    const today = "2026-12-18";
    const records = { [today]: { date: today, habits: { prayer: true, reading: false, reflection: false, mercy: false }, prayers: { morning: true }, updatedAt: 1 } };
    localStorage.setItem("daily_rhythm:v1", JSON.stringify({ __wrapped: 1, v: { records, intentions: [], customRuleSteps: [] }, ts: Date.now() }));
  });
  await page.goto("/today");
  const card = page.getByRole("region", { name: "Morning prayer" });
  await expect(card).toContainText("Said. Evening prayer later today.");
  await expect(page.getByText(/come later today/)).toHaveCount(0);
});

test("the reminder offer is the wine notice banner, and Today's one red fill stays off it", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 18, 10, 0));
  await page.addInitScript((w) => {
    localStorage.setItem("nepsis:tradition-chosen", w);
    localStorage.setItem("inquirer-offer:dismissed", w);
  }, W(true));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/today");
  const banner = page.getByRole("region", { name: "Reminders to pray" });
  await expect(banner).toBeVisible();
  const colors = await banner.evaluate((el) => {
    const probe = document.createElement("div");
    probe.style.background = "hsl(var(--banner))";
    document.body.append(probe);
    const wine = getComputedStyle(probe).backgroundColor;
    probe.style.background = "hsl(var(--action))";
    const action = getComputedStyle(probe).backgroundColor;
    probe.remove();
    const fills = Array.from(el.querySelectorAll("a, button"), (node) => getComputedStyle(node).backgroundColor);
    return { wine, action, own: getComputedStyle(el).backgroundColor, fills };
  });
  expect(colors.own).toBe(colors.wine);
  expect(colors.fills).not.toContain(colors.action);
  await expect(banner.getByRole("link", { name: "Set reminders" })).toHaveAttribute("href", "/settings#prayer-reminders");
  await banner.getByRole("button", { name: /No thanks/ }).click();
  await expect(banner).toHaveCount(0);
});
