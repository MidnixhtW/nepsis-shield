import { expect, test } from "./fixtures";

test("before the Nativity Fast, Today says when it begins", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 10, 2, 10, 0)); // November 2, 2026
  await page.goto("/today");
  await expect(page.getByRole("link", { name: "Nativity Fast begins November 15." })).toHaveAttribute("href", "/fasts/nativity-fast");
});

test("during the fast, Today shows the day with no per-day tally of fasting", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 10, 21, 10, 0)); // November 21, 2026
  await page.goto("/today");
  await expect(page.getByRole("heading", { name: "Entrance of the Theotokos into the Temple" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Mark today as kept" })).toHaveCount(0);
  await expect(page.getByText("days kept", { exact: false })).toHaveCount(0);
});
