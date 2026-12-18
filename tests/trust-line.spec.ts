// Uses the plain Playwright test (not ./fixtures) because the landing page shows only before setup.
import { expect, test } from "@playwright/test";

const TRUST = /Free, with no account and no ads\. Your notes and prayer list stay on your phone/;

test("the landing page and the Install page say plainly what the app does not do", async ({ page }) => {
  await page.route("https://orthocal.info/api/**", (route) => route.abort());
  await page.addInitScript(() => {
    sessionStorage.setItem("nepsis-shield:st-michael-intro-seen:historic-icon-v1", "true");
  });
  await page.goto("/");
  await expect(page.getByText(TRUST)).toBeVisible();
  await page.goto("/download");
  await expect(page.getByText(TRUST)).toBeVisible();
  await page.goto("/about");
  await expect(page.getByText(/the Church’s published texts/)).toBeVisible();
});
