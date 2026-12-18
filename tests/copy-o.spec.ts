import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { currentSeason, seasonFastingNote, seasonsForYear } from "../src/lib/fastingSeasons";

// Copy and naming kept the same across the app (fix round 12, group O).

async function offline(page: Page) {
  for (const host of ["https://orthocal.info/**", "https://bible-api.com/**", "https://bolls.life/**"]) {
    await page.route(host, (route) => route.fulfill({ status: 503, body: "" }));
  }
}

async function asTradition(page: Page, jurisdiction: string) {
  await page.addInitScript((value) => {
    localStorage.setItem("app:settings", JSON.stringify({ __wrapped: 1, ts: Date.now(), v: { calendarMode: "gregorian", jurisdiction: value, language: "en" } }));
  }, jurisdiction);
}

test.beforeEach(async ({ page }) => {
  await offline(page);
});

test("the 1.6 note claims no icons that are not there, and has no semicolons", async ({ page }) => {
  await page.goto("/release-notes");
  const note = page.locator("main li", { hasText: "gold mark" });
  await expect(note).toHaveCount(1);
  const text = (await page.locator("main").innerText()).split("1.5")[0];
  expect(text).not.toContain(";");
  expect(text).not.toMatch(/are real icons/);
});

test("About has one way back, credits the rosary pictures and ends on the copyright", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByRole("link", { name: "Back to app" })).toHaveCount(0);
  await page.getByText("Where the pictures come from").click();
  await expect(page.getByText(/rosary drawings, with the small icon of the Mother of God/)).toBeVisible();
  await expect(page.getByText("are all historic works")).toHaveCount(0);
  const last = await page.locator("main").evaluate((main) => main.lastElementChild?.textContent ?? "");
  expect(last).toMatch(/^© \d{4} /);
});

test("Listen shows Resume while paused, and a single prayer has no part count", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = () => Promise.resolve();
    window.speechSynthesis.speak = () => {};
  });
  await page.goto("/pray?tab=counter");
  await page.getByRole("button", { name: "Listen to The Jesus Prayer" }).click();
  const bar = page.getByRole("region", { name: "Reading aloud" });
  await expect(bar).toBeVisible();
  await expect(bar).not.toContainText("1 of 1");
  await bar.getByRole("button", { name: "Pause reading" }).click();
  await expect(bar).toContainText("Paused");
  const resume = page.getByRole("button", { name: "Resume The Jesus Prayer" });
  await expect(resume).toHaveText("Resume");
  await resume.click();
  await expect(page.getByRole("button", { name: "Stop listening to The Jesus Prayer" })).toBeVisible();
});

test("services, Compline and the family stories use Listen", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("app:settings", JSON.stringify({ __wrapped: 1, ts: Date.now(), v: { calendarMode: "gregorian", jurisdiction: "antiochian", westernRite: true, language: "en" } }));
  });
  for (const url of ["/pray?tab=services&service=hours", "/pray?tab=compline-west", "/pray?tab=family"]) {
    await page.goto(url);
    await expect(page.getByRole("button", { name: /^Listen to / }).first(), url).toBeVisible();
    await expect(page.getByText(/Read it to me|Read aloud/), url).toHaveCount(0);
  }
});

test("the saints list writes Saint in full and says which rows leave the app", async ({ page }) => {
  await page.goto("/saints");
  await page.getByRole("button", { name: "January" }).click();
  await expect(page.locator("main li a").first()).toBeVisible();
  const names = await page.locator("main li a").evaluateAll((links) => links.map((link) => link.querySelector("[class*=saintName]")?.textContent ?? ""));
  expect(names.length).toBeGreaterThan(0);
  expect(names.filter((name) => /^Sts?\. /.test(name.trim()))).toEqual([]);
  const away = page.locator('main li a[target="_blank"]').first();
  if (await away.count()) await expect(away).toContainText("The life on oca.org");
});

test("the Nativity Fast note never says fish is allowed on a Friday, and Eastern Catholics get their pastor line", () => {
  const nativity = seasonsForYear(2026, "gregorian").find((season) => season.id === "nativity-fast");
  expect(nativity).toBeTruthy();
  const friday = currentSeason(new Date(2026, 11, 18), "gregorian");
  expect(friday?.season.id).toBe("nativity-fast");
  expect(seasonFastingNote(nativity!, false)).toContain("Wednesdays and Fridays are kept without fish");
  expect(seasonFastingNote(nativity!, false)).not.toContain(";");
  expect(seasonFastingNote(nativity!, true)).toContain("follow your pastor");
});

test("an Eastern Catholic sees the Byzantine Church on Feasts, and Lectio last under With the Church", async ({ page }) => {
  await asTradition(page, "melkite");
  await page.goto("/feasts");
  await expect(page.getByRole("heading", { level: 1, name: "Feasts and fasts of the Byzantine Church" })).toBeVisible();
  await page.goto("/pray");
  const group = page.locator("section", { has: page.getByRole("heading", { name: "With the Church" }) }).first();
  await expect(group.getByRole("link").last()).toContainText("Lectio Divina");
});

test("reminders in Settings start at the rule's times shown on Me", async ({ page }) => {
  await page.goto("/settings");
  await expect(page.getByLabel("Morning prayer reminder time")).toHaveValue("06:30");
  await expect(page.getByLabel("Evening prayer reminder time")).toHaveValue("19:30");
  await expect(page.getByLabel("Night prayer reminder time")).toHaveValue("22:00");
});

test("the theme is called Night watch everywhere", async ({ page }) => {
  await page.goto("/settings#appearance");
  await page.getByRole("button", { name: /^Theme: Iconostasis/ }).click();
  const item = page.getByRole("menuitemradio", { name: /^Night watch/ });
  await expect(item).toBeVisible();
  await expect(item).not.toContainText("(red only)");
  await expect(item).toContainText("Red only on pure black");
});
