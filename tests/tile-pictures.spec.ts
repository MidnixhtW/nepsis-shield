import { expect, test } from "./fixtures";

// Every tile and shelf card shows a picture: a historic icon, one of the few paintings of buildings and books, or a
// framed plate with a gold mark. No tile's holy image is AI-made, and no picture is missing.

const RETIRED = /\/art\/icons\/(saint|icon-panel)\.webp|\/art\/tiles\/(sleep|audio|reading-plans)\.webp/;

test.beforeEach(async ({ page }) => {
  await page.route("https://orthocal.info/api/**", (route) => route.fulfill({ status: 503, body: "" }));
});

for (const path of ["/pray", "/read", "/learn"]) {
  test(`every tile on ${path} shows one picture that loads`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(path);
    const tiles = page.locator("main section ul > li a");
    await expect(tiles.first()).toBeVisible();
    const count = await tiles.count();
    expect(count).toBeGreaterThan(2);
    for (let index = 0; index < count; index += 1) {
      const images = tiles.nth(index).locator("img");
      await expect(images).toHaveCount(1);
      await images.first().scrollIntoViewIfNeeded();
      await expect.poll(() => images.first().evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
      const src = (await images.first().getAttribute("src")) ?? "";
      expect(src).not.toMatch(RETIRED);
      expect(await images.first().getAttribute("alt")).toBe("");
    }
  });
}

test("a place with no icon shows its gold mark in the framed plate, and Find a parish its picture", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn");
  const feasts = page.getByRole("link", { name: /^Feasts and fasts/ }).locator("img");
  await expect(feasts).toHaveAttribute("src", "/art/icons/calendar.webp");
  const frame = await feasts.locator("xpath=..").evaluate((node) => getComputedStyle(node).borderImageSource);
  expect(frame).toContain("frame-square.webp");
  await expect(page.getByRole("link", { name: /^Find a parish/ }).locator("img")).toHaveAttribute("src", /\/(icons|art)\/tiles\/parish\.webp$/);
});

test("About credits the pictures", async ({ page }) => {
  await page.goto("/about");
  await page.getByText("Where the pictures come from").click();
  await expect(page.getByText(/Paintings and ornaments made for Nepsis Shield/)).toBeVisible();
});
