import { expect, test } from "./fixtures";

test("the menu's Go to search finds sections by name or keyword", async ({ page }) => {
  // The menu is for phones; wide screens reach these from the tabs.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/today");
  await page.getByRole("button", { name: "Open menu" }).click();
  const search = page.getByRole("searchbox", { name: "Find a prayer or a part of the app" });
  await search.fill("compline");
  await page.getByRole("link", { name: /Small Compline/ }).click();
  await expect(page).toHaveURL(/service=compline/);
  await expect(page.getByRole("heading", { name: "Small Compline", level: 2 })).toBeVisible();

  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("searchbox", { name: "Find a prayer or a part of the app" }).fill("veterans");
  await expect(page.getByRole("link", { name: /Canon for the Fallen in Battle/ })).toBeVisible();
  await page.getByRole("searchbox", { name: "Find a prayer or a part of the app" }).fill("zzzz");
  await expect(page.getByText("Nothing found")).toBeVisible();
});

test("every theme can be chosen, and every one is dark", async ({ page }) => {
  // The menu is for phones; wide screens reach these from the tabs.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "light" });
  for (const [label, cls] of [["^Vigil", "vigil"], ["^Midnight", "midnight"], ["^Night watch", "night-watch"], ["^Iconostasis", "iconostasis"]] as const) {
    await page.goto("/today");
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("button", { name: /^Theme: / }).click();
    await page.getByRole("menuitemradio", { name: new RegExp(label) }).click();
    const classes = async () => ((await page.locator("html").getAttribute("class")) ?? "").split(" ");
    await expect.poll(classes).toContain(cls);
    await expect.poll(classes).toContain("dark");
  }
});

test("a light phone still opens on Iconostasis, and a retired theme moves to it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("seeded")) {
      localStorage.setItem("ortho-companion:tactical-appearance", "parchment");
      sessionStorage.setItem("seeded", "1");
    }
  });
  await page.goto("/today");
  const classes = async () => ((await page.locator("html").getAttribute("class")) ?? "").split(" ");
  await expect.poll(classes).toContain("iconostasis");
  await expect.poll(classes).toContain("dark");
  await expect.poll(classes).not.toContain("parchment");
  expect(await page.evaluate(() => localStorage.getItem("ortho-companion:tactical-appearance"))).toBe("iconostasis");
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe("dark");
});
