import { expect, test } from "./fixtures";

test("Today shows the date and the hour of prayer, in 24-hour time for service roles", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 9, 1, 15, 30)); // 15:30, the Ninth Hour
  await page.goto("/today");
  // The date left the header for the line under Today's heading (or is the heading, on a day with no feast), and
  // the hour name follows it from the sm breakpoint up.
  const clock = page.getByRole("region", { name: "Today's feast or season" });
  await expect(clock).toContainText(/Thu, Oct 1|Thursday, October 1/);
  await expect(clock).toContainText("Ninth Hour");

  await page.evaluate(() =>
    localStorage.setItem("nepsis:responder-mode", JSON.stringify({ __wrapped: 1, v: "military", ts: Date.now() })),
  );
  await page.reload();
  await expect(clock).toContainText("15:30");
});

test("the Help panel offers Psalm 90", async ({ page }) => {
  await page.goto("/today");
  await page.getByRole("banner").getByRole("button", { name: "Help now" }).click();
  await page.getByRole("button", { name: "Psalm 90, prayer of protection" }).click();
  await expect(page.getByText("He that dwells in the help of the Highest")).toBeVisible();
});

test("St. Seraphim's rule is a prayer length", async ({ page }) => {
  await page.goto("/pray?tab=daily");
  await page.getByRole("button", { name: /Length and reading options/ }).click();
  await page.getByRole("radio", { name: "St. Seraphim" }).click();
  await expect(page.getByRole("heading", { name: "Begin" })).toBeVisible();
  await page.getByRole("button", { name: "Begin prayer" }).first().click();
  await expect(page.getByRole("dialog").getByRole("heading", { name: "St. Seraphim's rule" })).toBeVisible();
});
