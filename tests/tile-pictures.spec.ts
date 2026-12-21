import { expect, test } from "./fixtures";

// Every tile and shelf card shows a picture: a historic icon, one of the few paintings of buildings and books, or a
// framed plate with a gold mark. No tile's holy image is AI-made, and no picture is missing.

const RETIRED = /\/art\/icons\/(saint|icon-panel)\.webp|\/art\/tiles\/(sleep|audio|reading-plans)\.webp/;

test.beforeEach(async ({ page }) => {
  await page.route("https://orthocal.info/api/**", (route) => route.fulfill({ status: 503, body: "" }));
});

for (const path of ["/pray", "/read"]) {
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

test("a place with no icon shows its gold mark in the framed plate", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/pray");
  const family = page.getByRole("region", { name: "At home" }).getByRole("link", { name: /^Family/ }).locator("img");
  await expect(family).toHaveAttribute("src", /^\/art\/icons\/\w+\.webp$/);
  const frame = await family.locator("xpath=..").evaluate((node) => getComputedStyle(node).borderImageSource);
  expect(frame).toContain("frame-square.webp");
});

test("About credits the pictures", async ({ page }) => {
  await page.goto("/about");
  await page.getByText("Where the pictures come from").click();
  await expect(page.getByText(/Made for Nepsis Shield with ElevenLabs/)).toBeVisible();
});
