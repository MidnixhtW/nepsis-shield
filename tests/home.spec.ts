// Uses the plain Playwright test (not ./fixtures) because a first visit must not have finished setup.
import { expect, test } from "@playwright/test";

test("a first visit can choose to open setup", async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("nepsis-shield:st-michael-intro-seen:historic-icon-v1", "true");
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Orthodox prayer for every day", level: 1 })).toBeVisible();

  await page.getByRole("link", { name: "Set up your prayer rule" }).click();
  await expect(page).toHaveURL(/\/today$/);
  await expect(page.getByRole("heading", { name: "A small rule of prayer you can keep" })).toBeVisible();
});

test("the primary action opens daily prayer without requiring setup", async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("nepsis-shield:st-michael-intro-seen:historic-icon-v1", "true");
  });
  await page.goto("/");
  await expect(page.getByRole("region", { name: "Today preview" })).toBeVisible();
  await page.getByRole("link", { name: "Start praying" }).click();
  await expect(page).toHaveURL(/\/pray\?tab=daily/);
  await expect(page.getByRole("heading", { name: "A small rule of prayer you can keep" })).toHaveCount(0);
});

test("someone who has set up their rule goes straight to Today", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("onboarding:quickstart_done", JSON.stringify({ __wrapped: 1, v: true, ts: Date.now() }));
  });
  await page.goto("/");
  await expect(page).toHaveURL(/\/today$/);

  // The prayer for a hard moment is at the top of Help in the header.
  await page.getByRole("banner").getByRole("button", { name: "Help now" }).click();
  await page.getByRole("dialog", { name: "Need help now" }).getByRole("button", { name: "Prayer for a hard moment" }).click();
  const reset = page.getByRole("dialog").filter({ has: page.getByRole("heading", { name: "Breathe" }) });
  await expect(reset.getByRole("heading", { name: "Breathe" })).toBeVisible();
  await reset.getByRole("button", { name: "Stop" }).click();
  await expect(reset).toBeHidden();
});
