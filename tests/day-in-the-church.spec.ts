import { expect, test } from "./fixtures";

test("Today names the fast and its week once, on the fast card", async ({ page }) => {
  // Friday 20 November 2026: the sixth day of the Nativity Fast (New Calendar).
  await page.clock.setFixedTime(new Date(2026, 10, 20, 18, 0));
  await page.goto("/today");
  const fast = page.getByRole("region", { name: "Featured" }).getByRole("region", { name: "Nativity Fast" });
  await expect(fast).toContainText("First week");
  // The day's block under the cards names the day instead, without the fast or its week.
  const day = page.getByRole("region", { name: "Today's feast or season" });
  await expect(day.getByRole("heading", { level: 2 })).toHaveText("Friday, November 20");
  await expect(day).not.toContainText("Nativity Fast");
  await expect(day).not.toContainText(/first week/i);
  // Nor is it named on the prayer card.
  await expect(page.locator("section[aria-labelledby=pray-now-title]")).not.toContainText("Nativity Fast");
});

test("an ordinary day has no fast in its line", async ({ page }) => {
  // Tuesday 13 October 2026, 7 in the morning.
  await page.clock.setFixedTime(new Date(2026, 9, 13, 7, 0));
  await page.goto("/today");
  const day = page.getByRole("region", { name: "Today's feast or season" });
  await expect(day).not.toContainText(" of 40");
  await expect(page.locator("section[aria-labelledby=pray-now-title]")).toContainText("Morning prayers");
});

test("full-screen prayer reads aloud from a round button in the footer", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = function play() {
      return Promise.resolve();
    };
  });
  await page.goto("/pray?tab=daily&begin=morning");
  const dialog = page.getByRole("dialog");
  const ring = dialog.getByRole("button", { name: "Listen", exact: true });
  await ring.click();
  await expect(ring).toHaveAttribute("aria-pressed", "true");
  await ring.click();
  await expect(ring).toHaveAttribute("aria-pressed", "false");
});

test("the Jesus Prayer counts on a ring you tap", async ({ page }) => {
  await page.goto("/pray?tab=counter");
  const ring = page.getByRole("button", { name: /^Prayer rope\. Count a prayer/ });
  await expect(ring).toHaveAccessibleName(/Count a prayer\. 0\b/);
  await ring.click();
  await ring.click();
  await expect(ring).toHaveAccessibleName(/Count a prayer\. 2\b/);
});

test("Today shows the day's prayer as a line that fills in", async ({ page }) => {
  // Readings count once the day's calendar has loaded, so serve it here rather than wait on orthocal.info.
  await page.route("https://orthocal.info/api/**", (route) =>
    route.fulfill({ json: { fast_level: 0, fast_level_desc: "No fast", feasts: [], saints: [], readings: [], abbreviated_reading_indices: [], tone: 3 } }),
  );
  await page.clock.setFixedTime(new Date(2026, 9, 13, 7, 0));
  await page.goto("/today");
  const line = page.getByRole("navigation", { name: /Today's prayer/ });
  await expect(line).toHaveAccessibleName("Today's prayer: 0 of 3 said");
  // The card above offers the hour itself, so the line lists the rest of the day.
  await expect(page.getByRole("region", { name: "Morning prayers" }).getByRole("link", { name: "Begin" })).toBeVisible();
  await expect(line.getByRole("link", { name: "The day's readings: not yet" })).toBeVisible();
  await page.goto("/read?read=daily");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("daily_rhythm:v1") ?? ""), { timeout: 20_000 }).toContain('"reading":true');
  await page.goto("/today");
  await expect(page.getByRole("navigation", { name: /Today's prayer/ }).getByRole("link", { name: "The day's readings: said" })).toBeVisible();
});
