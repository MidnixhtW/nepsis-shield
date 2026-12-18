import { expect, test } from "./fixtures";

test("the star on a prayer in the prayer book adds it to Favorites on Me and Today", async ({ page }) => {
  await page.goto("/pray?tab=prayers");
  const favorites = page.getByRole("region", { name: "Favorites" });
  await expect(page.getByText("Pinned prayers")).toHaveCount(0);
  const star = favorites.getByRole("button", { name: "Add Jesus Prayer to favorites" });
  await expect(star).toHaveAttribute("aria-pressed", "false");
  await star.click();
  await expect(favorites.getByRole("button", { name: "Remove Jesus Prayer from favorites" })).toHaveAttribute("aria-pressed", "true");
  await expect(favorites.getByRole("heading", { name: "Jesus Prayer", level: 3 })).toBeVisible();

  await page.goto("/me");
  await expect(page.getByRole("link", { name: /Pinned prayers/ })).toHaveCount(0);
  await page.getByRole("link", { name: /^Jesus Prayer Prayer texts/ }).click();
  await expect(page).toHaveURL(/tab=prayers&prayer=jesus$/);
  await expect(page.getByRole("region", { name: "Favorites" }).getByRole("heading", { name: "Jesus Prayer", level: 3 })).toBeVisible();

  await page.goto("/today");
  await page.getByRole("navigation", { name: "Quick links" }).getByRole("link", { name: "Favorites" }).click();
  await expect(page).toHaveURL(/\/me\?view=favorites$/);
  await expect(page.getByRole("link", { name: /^Jesus Prayer/ }).first()).toBeVisible();
});

test("prayers pinned before become Favorites once, and the old pins are removed", async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("seeded-pins")) return;
    sessionStorage.setItem("seeded-pins", "1");
    const wrap = (v: unknown) => JSON.stringify({ __wrapped: 1, v, ts: Date.now() });
    localStorage.setItem("daily_rhythm:v1", wrap({ records: {}, intentions: [], favoritePrayerIds: ["st-ephrem", "jesus"], customRuleSteps: [] }));
    localStorage.setItem("favorites:v1", wrap([{ to: "/pray?tab=prayers&prayer=jesus", label: "Jesus Prayer", area: "Prayer texts" }]));
  });
  await page.goto("/me");
  await expect(page.getByRole("link", { name: /^Prayer of St\. Ephrem Prayer texts/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Jesus Prayer Prayer texts/ })).toHaveCount(1);
  const stored = await page.evaluate(() => ({
    rhythm: localStorage.getItem("daily_rhythm:v1") ?? "",
    favorites: localStorage.getItem("favorites:v1") ?? "",
  }));
  expect(stored.rhythm).not.toContain("favoritePrayerIds");
  expect(stored.favorites.match(/prayer=jesus/g)).toHaveLength(1);
});
