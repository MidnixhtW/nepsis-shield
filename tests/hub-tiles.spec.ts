import { expect, test } from "./fixtures";

// Pray, Read and Learn open on a grid of picture tiles with a search field above them.

test.beforeEach(async ({ page }) => {
  await page.route("https://orthocal.info/api/**", (route) => route.fulfill({ status: 503, body: "" }));
});

test("Pray, Read and Learn open on two tiles across a phone, with search at the top", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/pray", "/read", "/learn"]) {
    await page.goto(path);
    await expect(page.getByRole("search", { name: "Find a prayer or page" })).toBeVisible();
    const grid = page.locator("main ul").filter({ has: page.locator("li a") }).first();
    const tiles = grid.locator(":scope > li");
    expect(await tiles.count()).toBeGreaterThanOrEqual(2);
    const first = await tiles.nth(0).boundingBox();
    const second = await tiles.nth(1).boundingBox();
    // Side by side, the same size.
    expect(Math.abs(first!.y - second!.y)).toBeLessThan(2);
    expect(Math.abs(first!.width - second!.width)).toBeLessThan(2);
    expect(first!.height).toBeGreaterThanOrEqual(44);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  }
});

test("the tiles are four across on a desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/learn");
  const items = page.getByRole("region", { name: "Faith and worship" }).getByRole("listitem");
  const ys = await Promise.all([0, 1, 2, 3, 4].map(async (i) => (await items.nth(i).boundingBox())!.y));
  expect(new Set(ys.slice(0, 4).map(Math.round)).size).toBe(1);
  expect(ys[4]).toBeGreaterThan(ys[0]);
});

test("a tile's name sits on a solid band and the tile opens its practice", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/pray");
  const services = page.getByRole("region", { name: "With the Church" }).getByRole("link", { name: /^Services/ });
  const band = services.locator("span", { hasText: /^Services$/ }).locator("xpath=..");
  const background = await band.evaluate((node) => getComputedStyle(node).backgroundColor);
  const image = await band.evaluate((node) => getComputedStyle(node).backgroundImage);
  expect(background).not.toBe("rgba(0, 0, 0, 0)");
  expect(image).toBe("none");
  await services.click();
  await expect(page.getByRole("heading", { level: 1, name: "Services" })).toBeVisible();
});

test("the tiles are reached with Tab and show a focus ring", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn");
  const tile = page.getByRole("link", { name: /^Saint stories/ });
  await tile.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(tile).toBeFocused();
  const outline = await tile.evaluate((node) => getComputedStyle(node).outlineStyle);
  expect(outline).not.toBe("none");
});

test("Read opens on its tiles, and its old addresses still open the readings", async ({ page }) => {
  await page.goto("/read");
  await expect(page.getByRole("heading", { level: 1, name: "Read" })).toBeVisible();
  await page.getByRole("link", { name: /^Daily readings/ }).click();
  await expect(page).toHaveURL(/read=daily/);
  await expect(page.getByRole("heading", { level: 1, name: "Daily readings" })).toBeVisible();
  await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Read", exact: true }).click();
  await expect(page).toHaveURL(/\/read$/);

  await page.goto("/readings");
  await expect(page).toHaveURL(/\/read\?read=daily/);
  await page.goto("/read?read=bible");
  await expect(page.getByRole("heading", { level: 1, name: "Bible" })).toBeVisible();
});

test("Learn keeps its Continue card above the tiles", async ({ page }) => {
  await page.goto("/learn?tab=audio");
  await expect(page.getByRole("heading", { level: 1, name: "Audio" })).toBeVisible();
  await page.goto("/learn");
  await expect(page.getByRole("link", { name: /^Audio.*Continue/ })).toBeVisible();
});
