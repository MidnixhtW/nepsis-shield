import { expect, test } from "./fixtures";

const NO_FAST = { fast_level: 0, fast_level_desc: "No fast", feasts: [], saints: [], readings: [], abbreviated_reading_indices: [], tone: 3 };

test.beforeEach(async ({ page }) => {
  await page.route("https://orthocal.info/api/**", (route) => route.fulfill({ json: NO_FAST }));
  await page.addInitScript(() => {
    localStorage.setItem("nepsis:tradition-chosen", JSON.stringify({ __wrapped: 1, v: true, ts: Date.now() }));
  });
});

test("on Saturday afternoon Today offers the first-visit guide once, and it can be put away", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 19, 15, 0)); // Saturday
  await page.goto("/today");
  const offer = page.getByRole("region", { name: "A first visit to church" });
  await expect(offer).toBeVisible();
  await offer.getByRole("button", { name: "Not now" }).click();
  await expect(offer).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("region", { name: "A first visit to church" })).toHaveCount(0);
});

test("the guide opens on the First visit step", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 20, 8, 0)); // Sunday morning
  await page.goto("/today");
  await page.getByRole("region", { name: "A first visit to church" }).getByRole("link", { name: "Read the guide" }).click();
  await expect(page).toHaveURL(/tab=welcome&stage=visit/);
  await expect(page.getByRole("heading", { name: "First visit", level: 3 })).toBeVisible();
});

test("on a weekday it is not offered", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 16, 15, 0)); // Wednesday
  await page.goto("/today");
  await expect(page.getByRole("region", { name: "Evening prayers" })).toBeVisible();
  await expect(page.getByRole("region", { name: "A first visit to church" })).toHaveCount(0);
});
