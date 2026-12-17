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

test("every theme can be chosen, including the new ones", async ({ page }) => {
  // The menu is for phones; wide screens reach these from the tabs.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "light" });
  // Light themes carry no "dark" class. The test browser is in light mode, so Follow the Church year picks the light
  // Church year theme.
  const light = ["parchment", "blue-cream", "athos", "paschal", "theophany", "seasonal-light"];
  for (const [label, cls] of [["^Parchment", "parchment"], ["^Gesso and lapis", "blue-cream"], ["^Athos stone", "athos"], ["^Paschal", "paschal"], ["^Theophany", "theophany"], ["^Vigil", "vigil"], ["^Olive and brass", "dark"], ["^Lenten", "lenten"], ["^Midnight", "midnight"], ["^Night watch", "night-watch"], ["^Follow the Church year", "seasonal-light"]] as const) {
    await page.goto("/today");
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("button", { name: /^Theme: / }).click();
    await page.getByRole("menuitemradio", { name: new RegExp(label) }).click();
    const classes = async () => ((await page.locator("html").getAttribute("class")) ?? "").split(" ");
    await expect.poll(classes).toContain(cls);
    if (!light.includes(cls)) await expect.poll(classes).toContain("dark");
    else await expect.poll(classes).not.toContain("dark");
  }
});

test("Follow the Church year follows the phone's light or dark setting until a palette is picked", async ({ page }) => {
  // The menu is for phones; wide screens reach these from the tabs.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/today");
  const classes = async () => ((await page.locator("html").getAttribute("class")) ?? "").split(" ");
  await expect.poll(classes).toContain("seasonal-light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect.poll(classes).toContain("seasonal");
  await expect.poll(classes).toContain("dark");
  // Picking a palette stops following the phone.
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("button", { name: /^Theme: Follow the Church year/ }).click();
  await page.getByRole("menuitemradio", { name: /^Midnight/ }).click();
  await page.emulateMedia({ colorScheme: "light" });
  await expect.poll(classes).toContain("midnight");
});
