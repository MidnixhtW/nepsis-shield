import { expect, test } from "./fixtures";

test("a repose date shows the next memorial and a card on Today", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 10, 3, 9, 0)); // November 3, 2026
  await page.goto("/pray?tab=names");
  await page.getByRole("textbox", { name: "Add a name: For the repose of" }).fill("Helen");
  await page.getByLabel("Date of repose (optional)").fill("2026-11-02");
  await page.getByRole("button", { name: "Add", exact: true }).last().click();
  await expect(page.getByText(/Reposed Nov 2, 2026, next: 3rd day, Wed Nov 4/)).toBeVisible();

  await page.goto("/today");
  const card = page.getByRole("region", { name: "Remembering the departed" });
  await expect(card).toBeVisible();
  await expect(card.getByText("3rd day for Helen")).toBeVisible();
});

test("the patron saint is greeted on the name day", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 6, 9, 0)); // December 6, 2026
  await page.goto("/settings");
  await page.getByLabel("Saint", { exact: true }).fill("St. Nicholas");
  await page.getByLabel("Feast month").click();
  // On a phone the month list is taller than the screen, so choose December from the keyboard.
  await page.getByRole("option", { name: "December" }).press("Enter");
  await page.getByLabel("Day", { exact: true }).fill("6");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.goto("/today");
  const card = page.getByRole("region", { name: "Your name day" });
  await expect(card).toBeVisible();
  await expect(card.getByText("Holy Nicholas, pray to God for me.")).toBeVisible();
});

test("Today offers the Nativity greeting on the feast", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 25, 9, 0));
  await page.goto("/today");
  const card = page.getByRole("region", { name: "Feast greeting" });
  await expect(card.getByText("Christ is born!")).toBeVisible();
  await expect(card.getByText("Glorify Him!")).toBeVisible();
});

test("Prepare includes Communion preparation", async ({ page }) => {
  await page.goto("/pray?tab=communion");
  await expect(page.getByRole("heading", { name: "Preparing for Holy Communion" })).toBeVisible();
  await expect(page.getByText(/I believe, O Lord, and I confess that Thou art truly the Christ/)).toBeVisible();
});

test("a busy day shows two occasions and folds the rest", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 25, 9, 0)); // Nativity, December 25, 2026
  await page.goto("/pray?tab=names");
  await page.getByRole("textbox", { name: "Add a name: For the repose of" }).fill("Helen");
  await page.getByLabel("Date of repose (optional)").fill("2026-12-23");
  await page.getByRole("button", { name: "Add", exact: true }).last().click();
  await page.goto("/settings");
  await page.getByLabel("Saint", { exact: true }).fill("St. Anastasia");
  await page.getByLabel("Feast month").click();
  // On a phone the month list is taller than the screen, so choose December from the keyboard.
  await page.getByRole("option", { name: "December" }).press("Enter");
  await page.getByLabel("Day", { exact: true }).fill("25");
  await page.getByRole("button", { name: "Save", exact: true }).click();

  await page.goto("/today");
  await expect(page.getByRole("region", { name: "Feast greeting" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Your name day" })).toBeVisible();
  const memorials = page.getByRole("region", { name: "Remembering the departed" });
  await expect(memorials).toBeHidden();
  // The Nativity Fast's ending is also an occasion that day, so it folds with the memorials.
  const more = page.getByRole("button", { name: /Also today, .*Memorial days/ });
  await more.click();
  await expect(memorials).toBeVisible();
  await expect(page.getByRole("button", { name: "Show less" })).toHaveAttribute("aria-expanded", "true");
});

test("Today shows a word from the Fathers", async ({ page }) => {
  await page.goto("/today");
  const card = page.getByRole("region", { name: "A word from the Fathers" });
  await expect(card).toBeVisible();
  // Below 1024px Today folds the saying (TodayFold), so on a phone open it before reading the source line.
  if ((page.viewportSize()?.width ?? 1280) < 1024) {
    await card.getByRole("button", { name: /A word from the Fathers/ }).click();
  }
  await expect(card.getByText(/Sayings of the Holy Fathers, tr\. E\. A\. Wallis Budge/)).toBeVisible();
});
