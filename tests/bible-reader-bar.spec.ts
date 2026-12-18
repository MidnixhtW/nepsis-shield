import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures";
import type { Page } from "@playwright/test";

// The service worker would answer the requests itself and skip the routes below.
test.use({ serviceWorkers: "block" });

const CORS = { "access-control-allow-origin": "*" };
const VERSES = Array.from({ length: 40 }, (_, i) => ({ book_name: "John", chapter: 1, verse: i + 1, text: `Test verse ${i + 1} of the chapter.` }));
const BOOKS = ["Genesis", "Psalms", "Matthew", "Mark", "Luke", "John"].map((name, index) => ({ bookid: index + 1, name, chapters: 50 }));

async function serveBible(page: Page) {
  await page.route("https://orthocal.info/**", (route) => route.abort());
  await page.route("https://bible-api.com/**", (route) =>
    route.fulfill({ headers: CORS, json: { reference: "John 1", verses: VERSES, translation_id: "kjv", translation_name: "KJV" } }),
  );
  await page.route("https://bolls.life/get-books/**", (route) => route.fulfill({ headers: CORS, json: BOOKS }));
  await page.route("https://bolls.life/get-text/**", (route) =>
    route.fulfill({ headers: CORS, json: VERSES.map((v) => ({ pk: v.verse, verse: v.verse, text: v.text })) }),
  );
}

test("the Bible opens on a top bar with the chapter pill and round buttons", async ({ page }) => {
  await serveBible(page);
  await page.goto("/read?read=bible");
  const bar = page.getByRole("group", { name: "Bible reader" });
  const pill = bar.getByRole("button", { name: /^Choose book and chapter/ });
  await expect(pill).toHaveAttribute("aria-expanded", "false");
  await expect(bar.getByRole("button", { name: "Bookmark John 1" })).toBeVisible();
  await expect(bar.getByRole("button", { name: "Look up a passage" })).toBeVisible();
  await expect(bar.getByRole("button", { name: "More reading options" })).toBeVisible();
  await expect(page.getByText("Test verse 1 of the chapter.")).toBeVisible();

  // Every control in the bar is at least 44px tall.
  for (const button of await bar.getByRole("button").all()) {
    const box = await button.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  }

  // Verse numbers are small and red; the text is in the reading serif.
  const number = page.locator("[data-bible-reader] span").filter({ hasText: /^1$/ }).first();
  const [numberColor, textColor, textFont] = await page.evaluate(() => {
    const reader = document.querySelector("[data-bible-reader]")!;
    const spans = reader.querySelectorAll("span");
    return [getComputedStyle(spans[0]).color, getComputedStyle(spans[1]).color, getComputedStyle(reader).fontFamily];
  });
  await expect(number).toBeVisible();
  expect(numberColor).not.toBe(textColor);
  expect(textFont).toContain("Alegreya");
});

test("the pill opens the book and chapter picker, and Escape closes it", async ({ page }) => {
  await serveBible(page);
  await page.goto("/read?read=bible");
  const pill = page.getByRole("group", { name: "Bible reader" }).getByRole("button", { name: /^Choose book and chapter/ });
  await pill.click();
  await expect(pill).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("combobox", { name: "Bible book" })).toBeVisible();
  await page.getByRole("button", { name: "Next Bible chapter" }).click();
  await expect(page.getByRole("group", { name: "Bible reader" }).getByRole("button", { name: /^Choose book and chapter.*John 2$/ })).toBeVisible();
  await page.getByRole("textbox", { name: "Bible chapter number" }).press("Escape");
  await expect(page.getByRole("combobox", { name: "Bible book" })).toHaveCount(0);
  await expect(page.getByRole("group", { name: "Bible reader" }).getByRole("button", { name: /^Choose book and chapter.*John 2$/ })).toBeFocused();
});

test("bookmark, search and the More panel keep their old features", async ({ page }) => {
  await serveBible(page);
  await page.goto("/read?read=bible");
  const bar = page.getByRole("group", { name: "Bible reader" });
  const bookmark = bar.getByRole("button", { name: "Bookmark John 1" });
  await bookmark.click();
  await expect(bookmark).toHaveAttribute("aria-pressed", "true");

  await bar.getByRole("button", { name: "More reading options" }).click();
  await expect(page.getByRole("group", { name: "Bible base translation" })).toBeVisible();
  await expect(page.getByRole("slider", { name: "Bible font size" })).toBeVisible();
  await expect(page.getByRole("switch", { name: "Hide verse numbers" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Copy link" })).toBeVisible();
  await page.getByRole("button", { name: "Bookmarks", exact: true }).click();
  await expect(page.getByText("John 1", { exact: true }).last()).toBeVisible();

  await bar.getByRole("button", { name: "Look up a passage" }).click();
  await expect(page.getByRole("textbox", { name: "Look up a passage" })).toBeFocused();
  await page.getByRole("button", { name: "Back to John 1" }).click();
  await expect(page.getByText("Test verse 1 of the chapter.")).toBeVisible();
});

test("a reference link still opens the passage", async ({ page }) => {
  await serveBible(page);
  await page.goto("/read?read=bible&ref=John%201:1-3");
  await expect(page.getByRole("textbox", { name: "Look up a passage" })).toHaveValue("John 1:1-3");
  await expect(page.getByText("Test verse 2 of the chapter.")).toBeVisible();
});

test("the bar stays under the app's top bar while reading, without covering the text", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await serveBible(page);
  await page.goto("/read?read=bible");
  await expect(page.getByText("Test verse 30 of the chapter.")).toBeAttached();
  await page.mouse.wheel(0, 1500);
  await page.waitForTimeout(300);
  const bar = page.getByRole("group", { name: "Bible reader" });
  const box = await bar.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y).toBeLessThan(200);
  // Nothing else sits on top of the bar's centre.
  const onTop = await page.evaluate(({ x, y }) => {
    const el = document.elementFromPoint(x, y);
    return Boolean(el?.closest('[role="group"][aria-label="Bible reader"]'));
  }, { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 });
  expect(onTop).toBe(true);
});

for (const theme of ["iconostasis", "night-watch"]) {
  for (const width of [390, 1440]) {
    test(`the Bible reader in ${theme} at ${width}px stays inside the screen`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: width < 600 ? 844 : 900 });
      await page.addInitScript((name) => {
        localStorage.setItem("ortho-companion:tactical-appearance", name);
        localStorage.setItem("nepsis:theme-chosen", JSON.stringify({ __wrapped: 1, v: true, ts: Date.now() }));
      }, theme);
      await serveBible(page);
      await page.goto("/read?read=bible");
      await expect(page.getByText("Test verse 1 of the chapter.")).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(1);
      const dir = process.env.BIBLE_SHOTS;
      await page.screenshot({ path: dir ? `${dir}/bible-${theme}-${width}.png` : testInfo.outputPath(`bible-${theme}-${width}.png`), animations: "disabled" });
      await page.getByRole("button", { name: "More reading options" }).click();
      const axe = await new AxeBuilder({ page }).include('[aria-label="Bible reader"]').include("#bible-more").include("[data-bible-reader]").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      await page.screenshot({ path: dir ? `${dir}/bible-${theme}-${width}-more.png` : testInfo.outputPath(`bible-${theme}-${width}-more.png`), animations: "disabled" });
    });
  }
}
