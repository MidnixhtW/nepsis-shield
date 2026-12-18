import { expect, test } from "./fixtures";

const DAY = {
  fast_level: 0,
  fast_level_desc: "No fast",
  feasts: [],
  saints: [],
  readings: [],
  abbreviated_reading_indices: [],
  tone: 3,
};

test.beforeEach(async ({ page }) => {
  await page.route("https://orthocal.info/api/**", (route) => route.fulfill({ json: DAY }));
});

test("Today's featured cards: a framed real icon, Begin on the band, dots as named buttons", async ({ page }) => {
  // 18 December 2026, morning: the Nativity Fast, no Great Feast.
  await page.clock.setFixedTime(new Date(2026, 11, 18, 8, 0));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/today");
  const carousel = page.getByRole("region", { name: "Featured" });
  await expect(carousel).toHaveAttribute("aria-roledescription", "carousel");

  // The first card is the prayer for the hour, its picture one of the real icons the app ships.
  const pray = carousel.getByRole("region", { name: "Morning prayers" });
  const src = await pray.getByRole("img").getAttribute("src");
  expect(src).toMatch(/^\/icons\/(days|tiles)\//);
  await expect(pray.getByRole("link", { name: "Begin Morning prayers" })).toBeVisible();
  const frame = await pray.locator("div").first().evaluate((el) => getComputedStyle(el).borderImageSource);
  expect(frame).toContain("/art/ornaments/frame-card.webp");

  // Three cards: the prayer, the readings and the fast. Every card's picture is a real icon.
  const dots = carousel.getByRole("group", { name: "Featured cards" }).getByRole("button");
  await expect(dots).toHaveCount(3);
  await expect(dots.nth(1)).toHaveAccessibleName("Slide 2 of 3: Daily readings");
  for (const img of await carousel.locator("img").all()) expect(await img.getAttribute("src")).toMatch(/^\/icons\/(days|tiles)\//);
  for (const dot of await dots.all()) {
    const box = await dot.boundingBox();
    expect(box && box.width >= 44 && box.height >= 44).toBeTruthy();
  }
  await expect(dots.nth(0)).toHaveAttribute("aria-current", "true");

  // A dot brings its card into view.
  await dots.nth(2).click();
  await expect(dots.nth(2)).toHaveAttribute("aria-current", "true");
  const fast = carousel.getByRole("region", { name: "Nativity Fast" });
  await expect(fast).toBeInViewport({ ratio: 0.9 });
  await expect(fast.getByRole("link", { name: "Open Nativity Fast" })).toHaveAttribute("href", "/fasts/nativity-fast");

  // Arrow keys move between the cards while a dot has focus.
  await dots.nth(2).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(dots.nth(1)).toBeFocused();
  await expect(dots.nth(1)).toHaveAttribute("aria-current", "true");
  await expect(carousel.getByRole("region", { name: "Daily readings" })).toBeInViewport({ ratio: 0.9 });

  // Nothing moves on its own.
  await page.waitForTimeout(1500);
  await expect(dots.nth(1)).toHaveAttribute("aria-current", "true");
});

test("on a Great Feast the feast has its own card", async ({ page }) => {
  // 25 December 2026, the Nativity of Christ on the New Calendar.
  await page.clock.setFixedTime(new Date(2026, 11, 25, 9, 0));
  await page.goto("/today");
  const carousel = page.getByRole("region", { name: "Featured" });
  const feast = carousel.getByRole("region", { name: /Nativity of/ }).last();
  await expect(feast.getByRole("link", { name: /^Open / })).toHaveAttribute("href", /^\/feasts\//);
});

test("the header holds the gold title and round buttons for reminders, Help now and the menu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/today");
  const banner = page.getByRole("banner");
  await expect(banner.getByRole("link", { name: "Prayer reminders" })).toHaveAttribute("href", "/settings#prayer-reminders");
  await expect(banner.getByRole("button", { name: "Help now" })).toBeVisible();
  for (const control of [banner.getByRole("link", { name: "Prayer reminders" }), banner.getByRole("button", { name: "Open menu" })]) {
    const box = await control.boundingBox();
    expect(box && box.width >= 44 && Math.abs(box.width - box.height) < 1).toBeTruthy();
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("the tab bar wears the gold icons, the open tab brightest under a gold line", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/today");
  const tabs = page.getByRole("navigation", { name: "Mobile primary navigation", exact: true });
  await expect(tabs.locator("img")).toHaveCount(5);
  const icons = await tabs.locator("img").evaluateAll((imgs) => imgs.map((img) => (img as HTMLImageElement).getAttribute("src")));
  expect(icons).toEqual(["/art/icons/church.webp", "/art/icons/censer.webp", "/art/icons/gospel.webp", "/art/icons/open-book.webp", "/art/icons/person.webp"]);
  const today = tabs.getByRole("link", { name: "Today" });
  await expect(today).toHaveAttribute("aria-current", "page");
  const opacities = await tabs.locator("img").evaluateAll((imgs) => imgs.map((img) => Number(getComputedStyle(img).opacity)));
  expect(opacities[0]).toBe(1);
  expect(Math.max(...opacities.slice(1))).toBeLessThan(1);
  await expect(tabs.getByText("Learn")).toBeVisible();
});

test("the Fathers' saying sits between the two gold dividers, centred", async ({ page }) => {
  await page.goto("/today");
  const card = page.getByRole("region", { name: "A word from the Fathers" });
  const dividers = card.locator("img");
  await expect(dividers).toHaveCount(2);
  await expect(dividers.nth(0)).toHaveAttribute("src", "/art/ornaments/divider-fleur.webp");
  await expect(dividers.nth(1)).toHaveAttribute("src", "/art/ornaments/divider-cross.webp");
  await expect(card.locator("blockquote")).toHaveCSS("text-align", "center");
  await expect(card.locator("figcaption")).toHaveCSS("font-variant-caps", "all-small-caps");
});
