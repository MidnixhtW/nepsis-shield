import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

// The prayers, offices, Stations and Psalter from the four church prayer books, each with its credit.

const STM_CREDIT = "St. Tikhon's Monastery Press, 2019";
const ST_ANDREW_CREDIT = "From the Saint Andrew Service Book";

async function offline(page: Page) {
  for (const host of ["https://orthocal.info/**", "https://bible-api.com/**", "https://bolls.life/**"]) {
    await page.route(host, (route) => route.fulfill({ status: 503, body: "" }));
  }
}

async function westernRite(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem(
      "app:settings",
      JSON.stringify({ __wrapped: 1, ts: Date.now(), v: { calendarMode: "gregorian", jurisdiction: "antiochian", westernRite: true, language: "en" } }),
    );
  });
}

test.beforeEach(async ({ page }) => {
  await offline(page);
});

test("an Eastern book prayer shows in the morning prayers with its credit", async ({ page }) => {
  await page.goto("/pray?tab=prayers&section=morning");
  const prayer = page.locator('[data-prayer="stm-morning-philaret-moscow"]');
  await expect(prayer.getByRole("heading", { name: "Morning Prayer of Saint Philaret of Moscow" })).toBeVisible();
  await expect(prayer).toContainText(STM_CREDIT);
  await expect(prayer.getByRole("button", { name: "Listen to Morning Prayer of Saint Philaret of Moscow" })).toBeVisible();
});

test("a Western book prayer is hidden until the Western Rite is on", async ({ page }) => {
  await page.goto("/pray?tab=prayers");
  await expect(page.getByRole("button", { name: "Western prayers and the Western Rite" })).toHaveCount(0);
  await expect(page.getByText("Prayer Upon Entering a Church")).toHaveCount(0);

  await westernRite(page);
  await page.goto("/pray?tab=prayers&section=western");
  const prayer = page.locator('[data-prayer="standrew-entering-church"]');
  await expect(prayer.getByRole("heading", { name: "Prayer Upon Entering a Church" })).toBeVisible();
  await expect(prayer).toContainText(ST_ANDREW_CREDIT);
});

test("a service from the Orthodox Ritual opens in the services reader", async ({ page }) => {
  await westernRite(page);
  await page.goto("/pray?tab=services");
  await page.getByRole("button", { name: "Pray The Litany of the Saints" }).click();
  await expect(page.getByRole("heading", { name: "The Litany of the Saints", level: 2 })).toBeVisible();
  await expect(page.getByText("O Lord, arise, help us and deliver us for thy Name’s sake.").first()).toBeVisible();
  await expect(page.getByText(/Orthodox Ritual of the Antiochian Western Rite Vicariate/)).toBeVisible();
});

test("the Ritual's offices are not listed without the Western Rite", async ({ page }) => {
  await page.goto("/pray?tab=services");
  await expect(page.getByRole("button", { name: "Pray Small Compline" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Pray The Litany of the Saints" })).toHaveCount(0);
});

test("the Western Stations follow the Saint Andrew Service Book", async ({ page }) => {
  await westernRite(page);
  await page.goto("/pray?tab=stations");
  await expect(page.getByRole("heading", { name: "Stations of the Cross", level: 2 })).toBeVisible();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByRole("heading", { name: "I. JESUS is Condemned to Death", level: 2 })).toBeVisible();
  await expect(page.getByText("Station 1 of 14")).toBeVisible();
  await expect(page.getByText("We adore Thee, O Christ, and we bless Thee:")).toBeVisible();
  await expect(page.getByText(ST_ANDREW_CREDIT)).toBeVisible();
});

test("St. Nicholas shows the full prayer from the Terryville book", async ({ page }) => {
  await page.goto("/pray?tab=prayers&section=saints");
  const prayer = page.locator('[data-prayer="terryville-st-nicholas"]');
  await expect(prayer).toContainText("O All-praised and all-honored hierarch, great wonderworker");
  await expect(prayer).toContainText("Sts. Cyril and Methodius Orthodox Church, Terryville");

  await page.goto("/saints/nicholas-the-wonderworker");
  await expect(page.getByText("O All-praised and all-honored hierarch, great wonderworker", { exact: false })).toBeVisible();
});

test("search finds a book prayer by name", async ({ page }) => {
  await page.goto("/pray");
  const search = page.getByRole("searchbox").first();
  await search.fill("Before Traveling");
  await page.getByRole("link", { name: /A Prayer Before Traveling/ }).click();
  await expect(page.locator('[data-prayer="terryville-before-traveling"]')).toBeVisible();
});

test("Psalm 23 opens in the Psalter for a Western Rite user", async ({ page }) => {
  await westernRite(page);
  await page.goto("/pray");
  await page.getByRole("searchbox").first().fill("Psalm 23");
  await page.getByRole("link", { name: /^Psalm 23\b/ }).first().click();
  await expect(page.getByRole("heading", { name: "Psalm 23", level: 2 })).toBeVisible();
  await expect(page.getByText(/THE LORD is my shepherd/i)).toBeVisible();
  await expect(page.getByText(ST_ANDREW_CREDIT)).toBeVisible();

  await page.goto("/pray?tab=psalter");
  await expect(page.getByRole("link", { name: "Today’s psalms" })).toBeVisible();
});
