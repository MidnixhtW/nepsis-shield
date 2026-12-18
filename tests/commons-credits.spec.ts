import { expect, test } from "./fixtures";

// The historic icons from Wikimedia Commons are credited on About, each with a link to its page on Commons.

test("About lists at least one Commons icon with its link", async ({ page }) => {
  await page.route("https://orthocal.info/api/**", (route) => route.fulfill({ status: 503, body: "" }));
  await page.goto("/about");
  await page.getByText("Where the pictures come from").click();
  const links = page.locator('a[href^="https://commons.wikimedia.org/wiki/File:"]');
  await expect(links.first()).toBeVisible();
  expect(await links.count()).toBeGreaterThan(0);
  await expect(links.first()).toHaveAttribute("target", "_blank");
  await expect(links.first()).toContainText(/\S/);
});
