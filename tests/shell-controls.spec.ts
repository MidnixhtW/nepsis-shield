import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

// Shell and shared controls (fix round 12): the tabs stay in reach on every shape of screen, chosen options and
// radio rings read at 3:1 in all four themes, and small targets reach 44px.

test.beforeEach(async ({ page }) => {
  // No calls to the outside services from these checks.
  await page.route(/^https:\/\/([a-z.]*\.)?(orthocal\.info|bible-api\.com|bolls\.life)\//, (route) =>
    route.fulfill({ status: 503, body: "" }),
  );
});

const THEMES = ["iconostasis", "vigil", "midnight", "night-watch"] as const;

async function applyTheme(page: Page, theme: (typeof THEMES)[number]) {
  await page.evaluate((name) => {
    const root = document.documentElement;
    root.classList.remove("iconostasis", "vigil", "midnight", "night-watch");
    root.classList.add(name);
  }, theme);
}

// WCAG contrast of two computed "rgb(r, g, b)" colours.
function contrast(a: string, b: string) {
  const lum = (colour: string) => {
    const [r, g, bl] = (colour.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number).map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const pageColour = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

test("the tabs stay on screen in phone landscape, as a rail at the left edge", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/pray");
  const tabs = page.getByRole("navigation", { name: "Mobile primary navigation", exact: true });
  await expect(tabs).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const box = await tabs.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeLessThan(10);
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height).toBeLessThanOrEqual(390);
  expect(box!.height).toBeGreaterThan(box!.width);
  await tabs.getByRole("link", { name: "Me", exact: true }).click();
  await expect(page).toHaveURL(/\/me/);
});

test("tablet and small window widths use the same left rail, not a phone bar in the middle", async ({ page }) => {
  for (const width of [768, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/today");
    const tabs = page.getByRole("navigation", { name: "Mobile primary navigation", exact: true });
    await expect(tabs).toBeVisible();
    const box = (await tabs.boundingBox())!;
    expect(box.x, `at ${width}`).toBeLessThan(10);
    expect(box.height, `at ${width}`).toBeGreaterThan(box.width);
    await expect(page.getByRole("navigation", { name: "Primary navigation", exact: true })).toBeHidden();
  }
});

test("phones in portrait keep the bottom row of tabs", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/today");
  const box = (await page.getByRole("navigation", { name: "Mobile primary navigation", exact: true }).boundingBox())!;
  expect(box.y + box.height).toBeGreaterThan(780);
  expect(box.width).toBeGreaterThan(box.height);
});

test("tab names and the theme name are not cut short at 200% text", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Sets the browser's own default text size through Chrome DevTools.");
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Page.enable");
  await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/settings");
  const names = page.getByRole("navigation", { name: "Mobile primary navigation", exact: true }).locator("a > span > span");
  await expect(names).toHaveCount(5);
  for (const name of await names.all()) {
    const cut = await name.evaluate((el) => {
      const style = getComputedStyle(el);
      return style.textOverflow === "ellipsis" && el.scrollWidth > el.clientWidth;
    });
    expect(cut).toBe(false);
  }
  const theme = page.getByRole("button", { name: /^Theme:/ });
  await theme.scrollIntoViewIfNeeded();
  const fits = await theme.evaluate((button) => {
    const label = button.querySelector("span > span") as HTMLElement;
    const text = label.getBoundingClientRect();
    return text.right <= button.getBoundingClientRect().right && label.scrollWidth <= label.clientWidth + 1;
  });
  expect(fits).toBe(true);
});

test("the chosen option of a sliding toggle carries a ring of 3:1 or more in every theme", async ({ page }) => {
  await page.goto("/pray?tab=counter");
  const group = page.getByRole("radiogroup", { name: "How to count" });
  await expect(group).toBeVisible();
  for (const theme of THEMES) {
    await applyTheme(page, theme);
    const ring = await group.locator('[class*="highlight"]').evaluate((el) => getComputedStyle(el).boxShadow);
    expect(ring, theme).toMatch(/2px/);
    expect(contrast(ring, await pageColour(page)), theme).toBeGreaterThanOrEqual(3);
  }
});

test("the radio rings of How do you pray? read at 3:1 or more in every theme", async ({ page }) => {
  await page.goto("/settings");
  const group = page.getByRole("radiogroup", { name: "How do you pray?" });
  await group.scrollIntoViewIfNeeded();
  const ring = group.getByRole("radio").first().locator("span[aria-hidden]");
  for (const theme of THEMES) {
    await applyTheme(page, theme);
    const colour = await ring.evaluate((el) => getComputedStyle(el).borderTopColor);
    expect(contrast(colour, await pageColour(page)), theme).toBeGreaterThanOrEqual(3);
  }
});

test("the favorite star is a full 44px target with a mouse too", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/pray?tab=rosary");
  const star = page.getByRole("button", { name: /to favorites$/ }).first();
  await expect(star).toBeVisible({ timeout: 20_000 });
  const box = (await star.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
});

test("empty Me shelves link onward instead of ending the road", async ({ page }) => {
  await page.goto("/me");
  const favorites = page.getByRole("region", { name: "Favorites" }).getByRole("link", { name: /Find a prayer/ });
  const recent = page.getByRole("region", { name: "Recently opened" }).getByRole("link", { name: /Go to Pray/ });
  await expect(recent).toHaveAttribute("href", "/pray");
  await favorites.click();
  await expect(page).toHaveURL(/\/pray\?tab=prayers/);
});

test("tile name bands line up across each row on Pray and Learn at 390", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/pray", "/learn"]) {
    await page.goto(path);
    await expect(page.locator('[class*="_band_"]').first()).toBeVisible();
    const rows = await page.locator('[class*="_band_"]').evaluateAll((bands) => {
      const byRow = new Map<number, number[]>();
      for (const band of bands) {
        const tile = band.parentElement!.getBoundingClientRect();
        const offset = Math.round(band.getBoundingClientRect().top - tile.top);
        const row = Math.round(tile.top);
        byRow.set(row, [...(byRow.get(row) ?? []), offset]);
      }
      return [...byRow.values()];
    });
    for (const offsets of rows) expect(new Set(offsets).size, `${path} ${offsets.join(",")}`).toBe(1);
  }
});

test("feast names in the Feasts and fasts list are 44px tall and underlined", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/feasts");
  const link = page.locator('a[href^="/feasts/"]').first();
  await expect(link).toBeVisible();
  const box = (await link.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(await link.evaluate((el) => getComputedStyle(el).textDecorationLine)).toContain("underline");
});
