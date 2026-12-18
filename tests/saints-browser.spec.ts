import { expect, test } from "./fixtures";
import type { Page } from "@playwright/test";
import { browseSaints, librarySaintFor, saintLibrary } from "../src/lib/localSaintSearch";
import { patronArt, saintInitial } from "../src/lib/patronArt";

// The service worker would answer the requests itself and skip the routes below.
test.use({ serviceWorkers: "block" });

const DAY = {
  fast_level: 0,
  fast_level_desc: "No fast",
  feasts: [],
  saints: ["Holy Prophet Daniel", "The Three Holy Youths Ananias, Azarias and Misael"],
  readings: [],
  abbreviated_reading_indices: [],
  tone: 3,
};

async function serveCalendar(page: Page, offline = false) {
  await page.route("https://orthocal.info/**", (route) => (offline ? route.abort() : route.fulfill({ headers: { "access-control-allow-origin": "*" }, json: DAY })));
}

function setPatron(page: Page, patron: { name: string; month: number; day: number }) {
  return page.addInitScript((value) => {
    localStorage.setItem("patron-saint:v1", JSON.stringify({ __wrapped: 1, v: value, ts: Date.now() }));
  }, patron);
}

test("the library joins the app's saint lists into one entry each", () => {
  const library = saintLibrary();
  const ids = new Set(library.map((saint) => saint.id));
  expect(ids.size).toBe(library.length);
  // St Patrick is on the name-day list and among the Saints of the West; he is listed once, with his line.
  const patricks = library.filter((saint) => /patrick/i.test(saint.name));
  expect(patricks).toHaveLength(1);
  expect(patricks[0].line).toBeTruthy();
  // December lists St Nicholas on the 6th, sorted by date.
  const december = browseSaints({ query: "", month: 12, calendar: "gregorian", year: 2026 });
  expect(december.some((saint) => /Nicholas the Wonderworker/.test(saint.name) && saint.date?.getDate() === 6)).toBe(true);
  const days = december.map((saint) => saint.date!.getDate());
  expect([...days].sort((a, b) => a - b)).toEqual(days);
  // On the Old Calendar, St Nicholas falls on 19 December.
  const old = browseSaints({ query: "Nicholas Wonderworker", month: 12, calendar: "julian", year: 2026 });
  expect(old[0].date?.getDate()).toBe(19);
  // A need finds the saints asked for it.
  expect(browseSaints({ query: "lost", month: null, calendar: "gregorian", year: 2026 }).some((saint) => /Phanourios/.test(saint.name))).toBe(true);
  // A saint who only shares a first name is not given another saint's feast.
  expect(library.find((saint) => /Basil of Ostrog/.test(saint.name))?.month ?? null).not.toBe(1);
  expect(library.some((saint) => /Basil the Great/.test(saint.name) && saint.month === 1 && saint.day === 1)).toBe(true);
  expect(librarySaintFor("St. Nicholas the Wonderworker")?.slug).toBe("nicholas-the-wonderworker");
});

test("only the saint an icon shows gets it", () => {
  expect(patronArt("St. Nicholas the Wonderworker")).toBe("nicholas");
  expect(patronArt("Saint Nicholas of Japan")).toBeNull();
  expect(patronArt("St. Mary of Egypt")).toBeNull();
  expect(patronArt("Dormition of the Theotokos")).toBe("theotokos");
  expect(patronArt("Archangel Gabriel (Synaxis)")).toBeNull();
  expect(saintInitial("St. Basil the Great")).toBe("B");
  expect(saintInitial("Apostle and Evangelist Mark")).toBe("M");
});

test("the saints page opens on the patron line, search, months and today's saints", async ({ page }) => {
  await serveCalendar(page);
  await page.goto("/saints");
  await expect(page.getByRole("link", { name: "Choose your patron saint" })).toHaveAttribute("href", "/settings#patron-saint");
  await expect(page.getByRole("searchbox", { name: "Search saints by name or need" })).toBeVisible();

  const months = page.getByRole("group", { name: "Month" });
  await expect(months.getByRole("button", { name: "All months" })).toHaveAttribute("aria-pressed", "true");
  const today = page.getByRole("list", { name: "Today’s commemorations" });
  await expect(today.getByText("Holy Prophet Daniel")).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: /^\d+ saints$/ })).toBeVisible();

  // Every chip is at least 44px, reachable by keyboard, and shows a focus ring.
  for (const chip of await months.getByRole("button").all()) {
    const box = await chip.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  }
  await months.getByRole("button", { name: "All months" }).focus();
  await page.keyboard.press("Tab");
  await expect(months.getByRole("button", { name: "January" })).toBeFocused();
  const outline = await months.getByRole("button", { name: "January" }).evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline).not.toBe("none");

  // Choosing a month filters the list and hides today's group.
  await page.keyboard.press("Enter");
  await expect(months.getByRole("button", { name: "January" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("status").filter({ hasText: /saints in January$/ })).toBeVisible();
  await expect(today).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Basil the Great/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Saint Nicholas the Wonderworker/ })).toHaveCount(0);

  // A search finds a saint by need; the patron prayers are still there to copy and add.
  await months.getByRole("button", { name: "All months" }).click();
  await page.getByRole("searchbox", { name: "Search saints by name or need" }).fill("lost");
  await expect(page.getByRole("status").filter({ hasText: /found$/ })).toBeVisible();
  await page.getByRole("link", { name: /Saint Phanourios/ }).first().click();
  await expect(page).toHaveURL(/\/saints\/phanourios$/);
});

test("the saints page keeps the prayers for a need and the Saints of the West", async ({ page }) => {
  await serveCalendar(page);
  await page.goto("/saints");
  await page.locator("summary").filter({ hasText: "Lost things" }).click();
  await expect(page.getByRole("button", { name: "Copy prayer" }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Saints of the West" })).toBeVisible();
});

test("with no signal, today's saints come from the app's own list", async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 6, 10, 0) });
  await serveCalendar(page, true);
  await page.goto("/saints");
  const today = page.getByRole("list", { name: "Today’s commemorations" });
  await expect(today.getByRole("link", { name: /Saint Nicholas the Wonderworker/ })).toBeVisible();
});

test("the patron card opens the saint's page", async ({ page }) => {
  await setPatron(page, { name: "St. Nicholas the Wonderworker", month: 12, day: 6 });
  await serveCalendar(page);
  await page.goto("/saints");
  const card = page.getByRole("link", { name: /Your patron saint/ });
  await expect(card).toContainText("St. Nicholas the Wonderworker");
  await expect(card).toContainText(/Name day December (6|19)/);
  await expect(card).toHaveAttribute("href", "/saints/nicholas-the-wonderworker");
});

test("a patron the app has no page for opens the life on oca.org", async ({ page }) => {
  await setPatron(page, { name: "Saint Ia of Cornwall", month: 2, day: 3 });
  await serveCalendar(page);
  await page.goto("/saints");
  const card = page.getByRole("link", { name: /Your patron saint/ });
  await expect(card).toHaveAttribute("href", /oca\.org\/saints\/lives\?search=Saint%20Ia/);
  await expect(card).toHaveAttribute("target", "_blank");
});

for (const theme of ["iconostasis", "night-watch"]) {
  for (const width of [390, 1440]) {
    test(`the saints page in ${theme} at ${width}px stays inside the screen`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: width < 600 ? 844 : 900 });
      await page.addInitScript((name) => {
        localStorage.setItem("ortho-companion:tactical-appearance", name);
        localStorage.setItem("nepsis:theme-chosen", JSON.stringify({ __wrapped: 1, v: true, ts: Date.now() }));
      }, theme);
      await setPatron(page, { name: "St. Nicholas the Wonderworker", month: 12, day: 6 });
      await serveCalendar(page);
      await page.goto("/saints");
      await expect(page.getByRole("list", { name: "Today’s commemorations" })).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(1);
      const dir = process.env.SAINTS_SHOTS;
      await page.screenshot({ path: dir ? `${dir}/saints-${theme}-${width}.png` : testInfo.outputPath(`saints-${theme}-${width}.png`), animations: "disabled" });
      await page.getByRole("group", { name: "Month" }).getByRole("button", { name: "March" }).click();
      await page.screenshot({ path: dir ? `${dir}/saints-${theme}-${width}-march.png` : testInfo.outputPath(`saints-${theme}-${width}-march.png`), animations: "disabled", fullPage: width < 600 });
    });
  }
}
