import { expect, test } from "./fixtures";

test("Me holds Settings, and the header menu holds search and the theme picker", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/today");
  await page.getByRole("navigation", { name: "Mobile primary navigation" }).getByRole("link", { name: "Me", exact: true }).click();
  await expect(page).toHaveURL(/\/me$/);
  await expect(page.getByRole("heading", { name: "Me", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Settings/ }).first()).toBeVisible();
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("dialog");
  await expect(menu.getByRole("searchbox", { name: "Find a prayer or a part of the app" })).toBeVisible();
  await expect(menu.getByRole("button", { name: /^Theme: / })).toBeVisible();
});

test("More under When it's hard on Today opens the Help panel", async ({ page }) => {
  await page.goto("/today");
  await page.getByRole("region", { name: "When it’s hard" }).getByRole("button", { name: "More" }).click();
  await expect(page.getByRole("dialog", { name: "Need help now" }).getByRole("heading", { name: "Need help now" })).toBeVisible();
});

test("Pray opens on tiles, and old links still open their practice", async ({ page }) => {
  await page.goto("/pray?tab=sleep");
  await expect(page.getByRole("heading", { name: "Sleep", level: 1 })).toBeVisible();
  await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Pray", exact: true }).click();
  await expect(page).toHaveURL(/\/pray$/);
  // Your own lists live on Me now, and open back to Me.
  await page.goto("/me");
  await page.getByRole("link", { name: /^Prayer list/ }).click();
  await expect(page).toHaveURL(/tab=names/);
  await expect(page.getByRole("heading", { name: "Names to remember" })).toBeVisible();
  await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Me", exact: true }).click();
  await expect(page).toHaveURL(/\/me$/);
});

test("the Rosary shows on Pray only for Western Rite parishes", async ({ page }) => {
  await page.goto("/pray");
  await expect(page.getByRole("link", { name: /^Rosary and Angelus/ })).toHaveCount(0);
  await page.goto("/settings");
  await page.getByRole("radio", { name: /^Western Rite Orthodox/ }).click();
  await page.goto("/pray");
  await expect(page.getByRole("link", { name: /^Rosary and Angelus/ })).toBeVisible();
});

test("a starred practice shows on Me and Today, and Recently opened lists it", async ({ page }) => {
  await page.goto("/pray");
  // The star lives on the practice's own screen, beside its title.
  await page.getByRole("link", { name: /^Services/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Services" })).toBeVisible();
  await page.getByRole("button", { name: "Add Services to favorites" }).click();
  await page.goto("/me");
  await expect(page.getByRole("link", { name: /Services Pray$/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Services Services ·|Services Pray,/ })).toBeVisible();
  await page.goto("/today");
  await expect(page.getByRole("navigation", { name: "Quick links" }).getByRole("link", { name: "Favorites" })).toHaveAttribute("href", "/me?view=favorites");
});

test("Begin on Today opens the prayer for the hour full screen", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 10, 5, 19, 0));
  await page.goto("/today");
  await expect(page.getByRole("heading", { name: "Evening prayers", level: 1 })).toBeVisible();
  await page.getByRole("link", { name: "Begin" }).click();
  await expect(page.getByRole("dialog").getByText(/Evening prayers?, 1 of/)).toBeVisible();
  await expect(page).toHaveURL(/tab=daily$/);
});
