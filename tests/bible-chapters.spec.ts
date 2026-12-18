import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

// The Bible reader's chapter steps stop at each end of a book, say which way they go, and a failed load names the
// real cause quickly instead of the canon note.

// The service worker would answer the requests itself and skip the routes below.
test.use({ serviceWorkers: "block" });

const CORS = { "access-control-allow-origin": "*" };
const verses = (chapter: number) =>
  Array.from({ length: 5 }, (_, i) => ({ book_name: "John", chapter, verse: i + 1, text: `John ${chapter} test verse ${i + 1}.` }));

async function serveBible(page: Page) {
  await page.route(/^https:\/\/([a-z.]*\.)?orthocal\.info\//, (route) => route.fulfill({ status: 503, body: "" }));
  // Only the stand-in for bible-api answers; bolls.life fails, so the reader falls back to it.
  await page.route(/^https:\/\/([a-z.]*\.)?bolls\.life\//, (route) => route.fulfill({ status: 503, body: "" }));
  await page.route(/^https:\/\/([a-z.]*\.)?bible-api\.com\//, (route) => {
    const chapter = Number(decodeURIComponent(route.request().url()).match(/John (\d+)/)?.[1] ?? 1);
    return route.fulfill({ headers: CORS, json: { reference: `John ${chapter}`, verses: verses(chapter), translation_id: "web", translation_name: "WEB" } });
  });
}

async function openChapter(page: Page, chapter: number) {
  await page.getByRole("button", { name: /^Choose book and chapter/ }).click();
  const field = page.getByRole("textbox", { name: "Bible chapter number" });
  await field.fill(String(chapter));
  await page.getByRole("button", { name: "Done" }).click();
}

test("chapter steps stop at the first and last chapter and say which way they go", async ({ page }) => {
  await serveBible(page);
  await page.goto("/read?read=bible");
  await expect(page.getByText("John 1 test verse 1.")).toBeVisible();
  const steps = page.getByRole("navigation", { name: "Chapters" });
  await expect(steps.getByRole("button", { name: /^Previous chapter/ })).toHaveCount(0);
  await expect(steps.getByRole("button", { name: "Next chapter, 2" })).toBeVisible();

  await openChapter(page, 21);
  await expect(page.getByText("John 21 test verse 1.")).toBeVisible();
  await expect(steps.getByRole("button", { name: "Previous chapter, 20" })).toBeVisible();
  await expect(steps.getByRole("button", { name: /^Next chapter/ })).toHaveCount(0);

  // A number past the end opens the last chapter, never an empty one.
  await openChapter(page, 30);
  await expect(page.getByText("John 21 test verse 1.")).toBeVisible();
  await expect(page.getByText(/has no text for John/)).toHaveCount(0);
});

test("with no signal a chapter fails at once with a plain offline line, not the canon note", async ({ page, context }) => {
  await serveBible(page);
  await page.goto("/read?read=bible");
  await expect(page.getByText("John 1 test verse 1.")).toBeVisible();
  // Routes answer even offline, so the stand-in goes silent too.
  await page.unroute(/^https:\/\/([a-z.]*\.)?bible-api\.com\//);
  await page.route(/^https:\/\/([a-z.]*\.)?bible-api\.com\//, (route) => route.abort("internetdisconnected"));
  await context.setOffline(true);
  const started = Date.now();
  await page.getByRole("navigation", { name: "Chapters" }).getByRole("button", { name: "Next chapter, 2" }).click();
  const alert = page.getByRole("alert").filter({ hasText: "John 2" });
  await expect(alert).toContainText("You're offline", { timeout: 5_000 });
  expect(Date.now() - started).toBeLessThan(5_000);
  await expect(page.getByText(/Some books of the Orthodox canon are missing/)).toHaveCount(0);
  // Plain ink, not the alarm red.
  const colours = await alert.evaluate((el) => [getComputedStyle(el).color, getComputedStyle(document.body).color]);
  expect(colours[0]).toBe(colours[1]);
});
