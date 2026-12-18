import { expect, test } from "./fixtures";

// The app is dark only. A new install opens on Iconostasis (black, gold and wine), whatever the phone is set to, and
// Settings offers only the four dark themes.
const DAY = {
  titles: ["Friday of the 31st Week after Pentecost"],
  summary_title: "Friday of the 31st Week after Pentecost",
  feast_level: 0,
  feast_level_description: "",
  fast_level: 1,
  fast_level_desc: "Fast Day",
  fast_exception_desc: "",
  saints: [],
  readings: [],
  stories: [],
};

const theme = (page: import("@playwright/test").Page) =>
  page.evaluate(() => {
    const root = document.documentElement;
    return {
      classes: root.className.split(" "),
      scheme: getComputedStyle(root).colorScheme,
      page: getComputedStyle(root).getPropertyValue("--page").trim(),
      background: getComputedStyle(document.body).backgroundColor,
      meta: Array.from(document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'), (meta) => meta.content),
    };
  });

test.beforeEach(async ({ page }) => {
  await page.route("https://orthocal.info/api/**", (route) => route.fulfill({ json: DAY }));
});

test("a new install on a light phone opens on Iconostasis, dark", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/today");
  await expect.poll(async () => (await theme(page)).classes).toContain("iconostasis");
  const now = await theme(page);
  expect(now.classes).toContain("dark");
  expect(now.scheme).toBe("dark");
  expect(now.page).toBe("40 12% 4.9%");
  expect(now.background).toBe("rgb(14, 13, 11)");
  await expect.poll(async () => (await theme(page)).meta).toEqual(["hsl(40 12% 4.9%)"]);
});

test("the boot screen is the theme's page colour before the app draws", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ortho-companion:tactical-appearance", "midnight"));
  // Hold the app's script so only the boot screen shows.
  await page.route(/\/src\/main\.tsx|\/assets\/[^/]+\.js/, (route) => route.abort());
  await page.goto("/today", { waitUntil: "domcontentloaded" });
  const boot = await page.evaluate(() => ({
    boot: document.documentElement.dataset.boot,
    dark: document.documentElement.classList.contains("dark"),
    background: getComputedStyle(document.body).backgroundColor,
    meta: document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.content,
  }));
  expect(boot).toEqual({ boot: "midnight", dark: true, background: "rgb(12, 19, 34)", meta: "#0C1322" });
});

test("every retired theme moves to Iconostasis, and red-dark to Vigil", async ({ page }) => {
  for (const [old, next] of [["parchment", "iconostasis"], ["seasonal", "iconostasis"], ["dark", "iconostasis"], ["lenten", "iconostasis"], ["red-dark", "vigil"]] as const) {
    await page.goto("/about");
    await page.evaluate((name) => localStorage.setItem("ortho-companion:tactical-appearance", name), old);
    await page.reload();
    await expect.poll(async () => (await theme(page)).classes).toContain(next);
    const now = await theme(page);
    expect(now.classes, old).toContain("dark");
    if (old !== "dark") expect(now.classes, old).not.toContain(old);
    expect(await page.evaluate(() => localStorage.getItem("ortho-companion:tactical-appearance"))).toBe(next);
  }
});

test("Settings offers the four dark themes, each with its swatch", async ({ page }) => {
  await page.goto("/settings#appearance");
  await page.getByRole("button", { name: /^Theme: Iconostasis/ }).click();
  const items = page.getByRole("menuitemradio");
  await expect(items).toHaveCount(4);
  await expect(items.nth(0)).toHaveAccessibleName(/^Iconostasis/);
  await expect(items.nth(0)).toHaveAttribute("aria-checked", "true");
  for (const name of ["Vigil", "Midnight", "Night watch"]) await expect(page.getByRole("menuitemradio", { name: new RegExp(`^${name}`) })).toBeVisible();
  if (process.env.THEME_SHOTS) await page.screenshot({ path: `${process.env.THEME_SHOTS}/settings-theme-menu.png`, animations: "disabled" });
  await page.getByRole("menuitemradio", { name: /^Night watch/ }).click();
  await expect.poll(async () => (await theme(page)).classes).toContain("night-watch");
  expect((await theme(page)).classes).toContain("dark");
});

for (const name of ["iconostasis", "night-watch"]) {
  for (const width of [390, 1440]) {
    test(`Today and Settings in ${name} at ${width}px`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: width < 600 ? 844 : 900 });
      await page.addInitScript((value) => {
        localStorage.setItem("ortho-companion:tactical-appearance", value);
        localStorage.setItem("nepsis:theme-chosen", JSON.stringify({ __wrapped: 1, v: true, ts: Date.now() }));
      }, name);
      const dir = process.env.THEME_SHOTS;
      for (const path of ["/today", "/settings"]) {
        await page.goto(path);
        await expect.poll(async () => (await theme(page)).classes).toContain(name);
        await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
        if (path === "/settings") await page.getByRole("heading", { name: "Appearance" }).scrollIntoViewIfNeeded();
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow).toBeLessThanOrEqual(1);
        const file = `${path.slice(1)}-${name}-${width}.png`;
        await page.screenshot({ path: dir ? `${dir}/${file}` : testInfo.outputPath(file), animations: "disabled" });
      }
    });
  }
}
