import { expect, test } from "./fixtures";
import type { Page } from "@playwright/test";

// The service worker would answer the requests itself and skip the routes below.
test.use({ serviceWorkers: "block" });

const DAY = {
  fast_level: 0,
  fast_level_desc: "No fast",
  feasts: ["Circumcision of our Lord"],
  saints: ["St. Basil the Great"],
  readings: [],
  abbreviated_reading_indices: [],
  tone: 3,
};

async function serveCalendar(page: Page) {
  await page.route("https://orthocal.info/**", (route) => route.fulfill({ headers: { "access-control-allow-origin": "*" }, json: DAY }));
}

function setCalendar(page: Page, calendarMode: "gregorian" | "julian") {
  return page.addInitScript((mode) => {
    localStorage.setItem("app:settings", JSON.stringify({ __wrapped: 1, ts: Date.now(), v: { calendarMode: mode, jurisdiction: "oca", language: "en" } }));
  }, calendarMode);
}

test("a saint's page shows the title, the hymns, the life and the credit", async ({ page }) => {
  await serveCalendar(page);
  await page.goto("/saints/oca/100004");
  await expect(page.getByRole("heading", { level: 1, name: "Martyr Basil of Ancyra" })).toBeVisible();
  await expect(page.getByText("January 1 on the New Calendar, January 14 on the Old Calendar.")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Troparion" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Kontakion" })).toBeVisible();
  await expect(page.getByText("Tone 4", { exact: true })).toBeVisible();
  await expect(page.getByText("through his sufferings has received an incorruptible crown")).toBeVisible();
  await expect(page.getByText(/lived in the time of Julian the Apostate/)).toBeVisible();
  // A link to another saint in the life opens that saint's page here.
  await expect(page.getByRole("link", { name: "Saint Basil of Ancyra" })).toHaveAttribute("href", "/saints/oca/100861");
  await expect(page.getByText("Lives, troparia and kontakia from the Orthodox Church in America, oca.org, used with permission.")).toBeVisible();
  await expect(page.getByRole("link", { name: /Read on oca\.org/ })).toHaveAttribute(
    "href",
    "https://www.oca.org/saints/lives/2028/01/01/100004-martyr-basil-of-ancyra",
  );
  await expect(page.locator("h1")).toHaveCount(1);
});

test("a day's page lists every saint of the day", async ({ page }) => {
  await serveCalendar(page);
  await page.goto("/saints/oca/day/01-01");
  await expect(page.getByRole("heading", { level: 1, name: "January 1" })).toBeVisible();
  const list = page.getByRole("list").filter({ hasText: "Martyr Basil of Ancyra" });
  await expect(list.getByRole("link", { name: /Saint Basil the Great, Archbishop of Caesarea in Cappadocia/ })).toHaveAttribute("href", "/saints/oca/100003");
  await expect(list.getByRole("link", { name: /Martyr Basil of Ancyra/ })).toBeVisible();
  await expect(list.getByRole("link", { name: /Monastic Martyr Telemakhos/ })).toBeVisible();
  await page.getByRole("link", { name: "January 2" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "January 2" })).toBeVisible();
});

test("the saints search finds the OCA's saints", async ({ page }) => {
  await serveCalendar(page);
  await page.goto("/saints");
  await page.getByRole("searchbox", { name: "Search saints by name or need" }).fill("Basil of Ancyra");
  const hit = page.getByRole("link", { name: /Martyr Basil of Ancyra/ });
  await expect(hit).toHaveAttribute("href", "/saints/oca/100004");
  await expect(page.getByRole("link", { name: /Hieromartyr Basil of Ancyra/ })).toHaveAttribute("href", "/saints/oca/100861");
  await hit.click();
  await expect(page.getByRole("heading", { level: 1, name: "Martyr Basil of Ancyra" })).toBeVisible();
});

test("on the Old Calendar the feast is given thirteen days later first", async ({ page }) => {
  await setCalendar(page, "julian");
  await serveCalendar(page);
  await page.goto("/saints/oca/100004");
  await expect(page.getByText("January 14 on the Old Calendar, January 1 on the New Calendar.")).toBeVisible();
});

test("a day never opened says it needs a connection", async ({ page }) => {
  await serveCalendar(page);
  await page.route("**/saints/oca/*.json", (route) => route.abort());
  await page.goto("/saints/oca/day/01-01");
  await expect(page.getByText("These saints need a connection the first time they are opened.", { exact: false })).toBeVisible();
});

test("a patron saint's page opens the OCA life here", async ({ page }) => {
  await serveCalendar(page);
  await page.goto("/saints/basil-the-great");
  const life = page.getByRole("link", { name: "Read the life, with the troparion and kontakion" });
  await expect(life).toHaveAttribute("href", "/saints/oca/100003");
});

test.describe("offline", () => {
  test.use({ serviceWorkers: "allow" });
  test.skip(({ browserName }) => browserName !== "chromium", "Service-worker offline flow is validated in Chromium.");

  test("a day opened once reads with no signal, and is not downloaded with the app", async ({ page, context }) => {
    await page.goto("/today", { waitUntil: "load" });
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
    const listed = await page.evaluate(async () => (await (await fetch("/asset-list.json")).json()) as string[]);
    expect(listed.some((url) => url.startsWith("/saints/oca/"))).toBe(false);

    await page.goto("/saints/oca/100004");
    await expect(page.getByRole("heading", { level: 1, name: "Martyr Basil of Ancyra" })).toBeVisible();
    await expect.poll(() => page.evaluate(async () => Boolean(await (await caches.open("nepsis-saints-oca-v1")).match("/saints/oca/01-01.json")))).toBe(true);

    await context.setOffline(true);
    await page.goto("/saints/oca/day/01-01");
    await expect(page.getByRole("link", { name: /Martyr Basil of Ancyra/ })).toBeVisible();
    await page.goto("/saints/oca/day/02-01");
    await expect(page.getByText("These saints need a connection the first time they are opened.", { exact: false })).toBeVisible();
  });
});
