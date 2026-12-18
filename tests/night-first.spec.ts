import { expect, test } from "./fixtures";

const NO_FAST = { fast_level: 0, fast_level_desc: "No fast", feasts: [], saints: [], readings: [], abbreviated_reading_indices: [], tone: 3 };

test("at night Today leads with the night prayers and one tap into Sleep", async ({ page }) => {
  await page.route("https://orthocal.info/api/**", (route) => route.fulfill({ json: NO_FAST }));
  await page.clock.setFixedTime(new Date(2026, 9, 14, 22, 15));
  await page.goto("/today");
  const night = page.getByRole("region", { name: "Night prayers" });
  await expect(night.getByRole("link", { name: "Begin" })).toBeVisible();
  // The page is called Today; the night prayers are its first card heading, and the day's icon and feast follow them.
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Today");
  await expect(page.getByRole("heading", { level: 2 }).first()).toHaveText("Night prayers");
  await night.getByRole("link", { name: "Sleep" }).click();
  await expect(page).toHaveURL(/\/pray\?tab=sleep$/);
});

test("in the morning Today does not offer Sleep", async ({ page }) => {
  await page.route("https://orthocal.info/api/**", (route) => route.fulfill({ json: NO_FAST }));
  await page.clock.setFixedTime(new Date(2026, 9, 14, 8, 0));
  await page.goto("/today");
  await expect(page.getByRole("region", { name: "Morning prayers" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sleep", exact: true })).toHaveCount(0);
});
