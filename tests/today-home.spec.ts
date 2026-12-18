import { expect, test } from "./fixtures";

const NO_FAST = { fast_level: 0, fast_level_desc: "No fast", feasts: [], saints: [], readings: [], abbreviated_reading_indices: [], tone: 3 };

test.beforeEach(async ({ page }) => {
  await page.route("https://orthocal.info/api/**", (route) => route.fulfill({ json: NO_FAST }));
});

test("Today opens on the prayer for the hour as one card with the day's icon and a round Begin", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 9, 13, 7, 0));
  await page.goto("/today");
  const card = page.getByRole("region", { name: "Morning prayers" });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Today");
  await expect(card.getByRole("heading", { level: 2 })).toHaveText("Morning prayers");
  await expect(card.getByRole("img")).toBeVisible();
  const begin = card.getByRole("link", { name: "Begin" });
  await expect(begin).toHaveAttribute("href", "/pray?tab=daily&begin=morning");
  const box = await begin.boundingBox();
  expect(box && box.width >= 44 && Math.abs(box.width - box.height) < 1).toBeTruthy();

  // The icon fills the gold frame. Begin sits at the right end of the band along its foot, clear of the holy face.
  const icon = await card.getByRole("img").boundingBox();
  expect(icon && box && box.x > icon.x + icon.width / 2 && box.x + box.width < icon.x + icon.width).toBeTruthy();
  expect(icon && box && box.y + box.height / 2 > icon.y + icon.height * 0.6).toBeTruthy();
  await expect(begin).toHaveAccessibleName("Begin Morning prayers");

  // The card carries its own icon's credit. The feast or season follows the cards, as a smaller heading, without one.
  await expect(card.getByRole("link", { name: /^Icon:/ })).toBeVisible();
  const day = page.getByRole("region", { name: "Today's feast or season" });
  await expect(day.getByRole("heading", { level: 2 })).toBeVisible();
  await expect(day.getByRole("link", { name: /^Icon:/ })).toHaveCount(0);
  await expect(day.getByRole("img")).toHaveCount(0);
});

test("four quick links sit under the card: Favorites, My rule, Recent and Help now", async ({ page }) => {
  await page.goto("/today");
  const quick = page.getByRole("navigation", { name: "Quick links" });
  await expect(quick.getByRole("listitem")).toHaveCount(4);
  await expect(quick.getByRole("link", { name: "Favorites" })).toHaveAttribute("href", "/me?view=favorites");
  await expect(quick.getByRole("link", { name: "My rule" })).toHaveAttribute("href", "/me?tab=rule");
  await expect(quick.getByRole("link", { name: "Recent" })).toHaveAttribute("href", "/me?view=recent");

  // Equal width, and none smaller than a finger.
  const widths = await quick.locator("a, button").evaluateAll((els) => els.map((el) => el.getBoundingClientRect()));
  for (const rect of widths) {
    expect(rect.width).toBeGreaterThanOrEqual(44);
    expect(rect.height).toBeGreaterThanOrEqual(44);
    expect(Math.abs(rect.width - widths[0].width)).toBeLessThan(1);
  }

  await quick.getByRole("button", { name: "Help now" }).click();
  await expect(page.getByRole("dialog").getByRole("heading", { name: "Need help now" })).toBeVisible();
});

test("My rule opens the rule of prayer on Me", async ({ page }) => {
  await page.goto("/today");
  await page.getByRole("navigation", { name: "Quick links" }).getByRole("link", { name: "My rule" }).click();
  await expect(page).toHaveURL(/\/me\?tab=rule$/);
});

test("the word from the Fathers is set large with the father's name above it and Share below", async ({ page }) => {
  await page.goto("/today");
  const card = page.getByRole("region", { name: "A word from the Fathers" });
  const who = card.locator("figcaption");
  const saying = card.locator("blockquote");
  await expect(saying).toBeVisible();
  const whoBox = await who.boundingBox();
  const sayingBox = await saying.boundingBox();
  const shareBox = await card.getByRole("button", { name: "Share" }).boundingBox();
  expect(whoBox && sayingBox && whoBox.y < sayingBox.y).toBeTruthy();
  expect(sayingBox && shareBox && shareBox.y > sayingBox.y + sayingBox.height - 1).toBeTruthy();
  // The saying is in the reading face, larger than the body text.
  const size = await saying.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(size).toBeGreaterThan(20);
});

test("on a phone the quick links follow the card on the first screen and stay four across", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.setFixedTime(new Date(2026, 9, 13, 7, 0));
  await page.goto("/today");
  const quick = page.getByRole("navigation", { name: "Quick links" });
  await expect(quick).toBeInViewport();
  const tops = await quick.locator("a, button").evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBe(1);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
