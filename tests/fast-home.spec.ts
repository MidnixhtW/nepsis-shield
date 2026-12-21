import { expect, test } from "./fixtures";

// Each fast has one home: its page under Feasts and fasts, opened from Today and from Seasons and paths.

test.beforeEach(async ({ page }) => {
  // The day's calendar comes from orthocal.info, which tests do not reach: a plain fast day.
  await page.route("https://orthocal.info/api/**", (route) =>
    route.fulfill({ json: { fast_level: 1, fast_level_desc: "Fast", fast_exception_desc: "Fish, Wine and Oil are Allowed", feasts: [], saints: [], readings: [], abbreviated_reading_indices: [], tone: 2 } }),
  );
});

test("during the Nativity Fast, Today opens the fast's page, which counts the day as the Church does", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 18, 10, 0)); // December 18, 2026
  await page.goto("/today");
  await page.getByRole("region", { name: "Today's feast or season" }).getByRole("link", { name: /week\./ }).click();
  await expect(page).toHaveURL(/\/fasts\/nativity-fast$/);
  await expect(page.getByRole("heading", { level: 1, name: "The Nativity Fast 2026" })).toBeVisible();
  await expect(page.getByText("Nativity Fast, day 34 of 40")).toBeVisible();
  await expect(page.getByRole("heading", { name: "At the end, the feast" })).toBeVisible();
  await expect(page.getByRole("link", { name: "The Nativity of Christ" })).toHaveAttribute("href", "/feasts/nativity-of-christ");
  await expect(page.getByText("Day 34, Friday, December 18, today")).toBeVisible();
});

test("Great Lent's page offers the Prayer of St. Ephrem for the daily prayers", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2027, 2, 20, 10, 0)); // March 20, 2027, in Great Lent
  await page.goto("/fasts/great-lent");
  await expect(page.getByRole("heading", { name: "The season's prayer" })).toBeVisible();
  await page.getByRole("button", { name: "Add Prayer of St. Ephrem the Syrian to my prayers" }).click();
  await expect(page.getByRole("button", { name: /Prayer of St\. Ephrem the Syrian: in my \w+ prayers/ })).toBeVisible();
});

test("Learn calls the paths Seasons and paths, with the four fasts first", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 18, 10, 0));
  await page.goto("/learn?tab=challenges");
  await expect(page.getByRole("link", { name: "Seasons and paths" })).toHaveAttribute("aria-current", "page");
  const fasts = page.getByRole("heading", { name: "The fasts" }).locator("..");
  await expect(fasts.getByRole("link", { name: /The Nativity Fast/ })).toContainText("Day 34 of 40");
  await expect(fasts.getByRole("link")).toHaveCount(4);
});
