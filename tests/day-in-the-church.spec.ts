import { expect, test } from "./fixtures";

test("Today names the fast and its week once, in the red line under the day", async ({ page }) => {
  // Friday 20 November 2026: the sixth day of the Nativity Fast (New Calendar).
  await page.clock.setFixedTime(new Date(2026, 10, 20, 18, 0));
  await page.goto("/today");
  const day = page.getByRole("region", { name: "Today's feast or season" });
  await expect(day.getByRole("heading", { level: 2 })).toHaveText("Nativity Fast");
  await expect(day.getByRole("link", { name: /^First week\./ })).toHaveAttribute("href", "/fasts/nativity-fast");
  await expect(page.getByRole("heading", { name: "Nativity Fast", exact: true })).toHaveCount(1);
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
