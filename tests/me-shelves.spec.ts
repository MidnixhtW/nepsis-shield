import { expect, test } from "./fixtures";

// Me is a set of shelves: a heading that opens the full list, and a row of cards under it.

const wrap = (v: unknown) => JSON.stringify({ __wrapped: 1, v, ts: Date.now() });

test.beforeEach(async ({ page }) => {
  // No calendar is kept unless a test asks for it.
  await page.route("https://orthocal.info/api/**", (route) => route.abort());
});

test("Me shows the rule's hours, an empty Favorites card and the plain lists, with no offline shelf", async ({ page }) => {
  await page.goto("/me");
  const rule = page.getByRole("region", { name: "Rule of prayer" });
  await expect(rule.getByRole("link", { name: /^Morning prayers On waking/ })).toBeVisible();
  await expect(rule.getByRole("link", { name: /^Evening prayers After dinner/ })).toBeVisible();
  await expect(rule.getByRole("link", { name: /^Night prayers Before sleep/ })).toBeVisible();

  const favorites = page.getByRole("region", { name: "Favorites" });
  await expect(favorites.getByText("Tap the star on any prayer to keep it here.")).toBeVisible();
  await expect(page.getByRole("region", { name: "Saved for offline" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /^Prayer list/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Settings/ })).toBeVisible();
  await expect(page.getByText(/in a row|streak|milestone/i)).toHaveCount(0);

  await rule.getByRole("heading", { name: "Rule of prayer" }).getByRole("link").click();
  await expect(page).toHaveURL(/\/me\?tab=rule$/);
});

test("a favorite shows as a card with its star, and the heading opens the full list under Me", async ({ page }) => {
  await page.addInitScript((value) => {
    if (!localStorage.getItem("favorites:v1")) localStorage.setItem("favorites:v1", value);
  }, wrap([
    { to: "/pray?tab=counter", label: "Jesus Prayer", area: "Pray" },
    { to: "/pray?tab=services", label: "Services", area: "Pray" },
  ]));
  await page.goto("/me");
  const favorites = page.getByRole("region", { name: "Favorites" });
  await expect(favorites.getByRole("link", { name: "Jesus Prayer Pray" })).toBeVisible();
  // Each card has a picture: the Jesus Prayer its icon, Services its icon or a plate with a gold mark.
  await expect(favorites.locator("img")).toHaveCount(2);
  await expect(favorites.getByRole("button", { name: "Remove Services from favorites" })).toBeVisible();

  await favorites.getByRole("link", { name: "Favorites", exact: true }).click();
  await expect(page).toHaveURL(/\/me\?view=favorites$/);
  await expect(page.getByRole("heading", { level: 1, name: "Favorites" })).toBeFocused();
  await expect(page.getByRole("link", { name: /^Services Pray$/ })).toBeVisible();
  await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Me", exact: true }).click();
  await expect(page).toHaveURL(/\/me$/);
});

test("on a phone a shelf scrolls sideways as Tab moves along it, and on a wide screen it wraps", async ({ page }) => {
  const many = Array.from({ length: 6 }, (_, i) => ({ to: `/pray?tab=services&service=s${i}`, label: `Service ${i + 1}`, area: "Services" }));
  await page.addInitScript((value) => {
    if (!localStorage.getItem("favorites:v1")) localStorage.setItem("favorites:v1", value);
  }, wrap(many));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/me");
  const row = page.getByRole("region", { name: "Favorites" }).getByRole("list");
  expect(await row.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  await page.getByRole("region", { name: "Favorites" }).getByRole("link", { name: "Favorites", exact: true }).focus();
  for (let i = 0; i < 12; i += 1) await page.keyboard.press("Tab");
  expect(await row.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  // The page itself never scrolls sideways.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.setViewportSize({ width: 1440, height: 900 });
  expect(await row.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
});

test("Saved for offline shows the kept days once the calendar is on the device", async ({ page }) => {
  await page.unroute("https://orthocal.info/api/**");
  await page.route("https://orthocal.info/api/**", (route) => route.fulfill({ json: { titles: [], readings: [], saints: [] } }));
  // The app fills the coming days by itself after it opens; Me reads what is kept when it is drawn.
  await page.goto("/me");
  const offline = page.getByRole("region", { name: "Saved for offline" });
  await expect(async () => {
    await page.reload();
    await expect(offline.getByRole("link", { name: /^Calendar and readings Through / })).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 30_000 });
  await offline.getByRole("link", { name: "Saved for offline", exact: true }).click();
  await expect(page).toHaveURL(/\/me\?view=offline$/);
  await expect(page.getByRole("heading", { level: 1, name: "Saved for offline" })).toBeVisible();
});
