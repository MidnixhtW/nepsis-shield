import { expect, test } from "./fixtures";

test("the pause before scrolling is one Jesus Prayer and Continue, with no count", async ({ page }) => {
  await page.route("https://orthocal.info/api/**", (route) => route.abort());
  await page.goto("/pause");
  await expect(page.getByRole("heading", { name: "Before you scroll", level: 1 })).toBeVisible();
  await expect(page.getByText("Lord Jesus Christ, Son of God, have mercy on me, a sinner.")).toBeVisible();
  await expect(page.getByText(/\d+ (times|prayers)/)).toHaveCount(0);
  // Opened straight from an automation there is no page to go back to, so it lets the person go.
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Go in peace. You can switch back to your app.")).toBeVisible();
});

test("the Install page explains how to set up the pause", async ({ page }) => {
  await page.goto("/download");
  await expect(page.getByRole("heading", { name: "Pray before you scroll" })).toBeVisible();
  await expect(page.getByText(/In the Shortcuts app, tap Automation/)).toBeVisible();
  await expect(page.getByText("https://www.nepsisshield.com/pause").first()).toBeVisible();
});
