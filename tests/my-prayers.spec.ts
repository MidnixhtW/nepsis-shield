import type { Locator, Page } from "@playwright/test";
import { expect, test } from "./fixtures";

// Prayers added from anywhere in the app join the daily prayers in their own place in the order.

async function setUp(page: Page) {
  // Eight in the morning, so a prayer that fits any hour joins the morning prayers.
  await page.clock.setFixedTime(new Date(2026, 11, 18, 8, 0));
  await page.addInitScript(() => {
    sessionStorage.setItem("nepsis-shield:st-michael-intro-seen:historic-icon-v1", "true");
  });
}

/** The titles of every step in the full-screen prayer, first to last. */
async function stepTitles(prayer: Locator) {
  const titles: string[] = [];
  for (let i = 0; i < 30; i++) {
    titles.push((await prayer.locator("h2").first().innerText()).trim());
    // A silence step counts down first; skip its quiet.
    const skip = prayer.getByRole("button", { name: /^Skip/ });
    if (await skip.isVisible()) await skip.click();
    if (await prayer.getByRole("button", { name: "Amen" }).isVisible()) break;
    await prayer.getByRole("button", { name: /^Next/ }).click();
  }
  return titles;
}

async function addSaintAndDeparted(page: Page) {
  await page.goto("/pray?tab=prayers&section=saints");
  const george = page.locator('[data-prayer="george"]').getByRole("button", { name: "Add St. George to my prayers" });
  await george.click();
  await expect(page.locator('[data-prayer="george"]').getByRole("button", { name: /in my morning prayers/ })).toHaveText("In my morning prayers");

  await page.goto("/pray?tab=services&service=panikhida");
  await page.getByRole("button", { name: "Add Panikhida, Kontakion to my prayers" }).click();
  await expect(page.getByRole("button", { name: /Panikhida, Kontakion: in my morning prayers/ })).toBeVisible();
}

test("a saint's prayer and a prayer for the departed join the morning prayers in their places", async ({ page }) => {
  await setUp(page);
  await addSaintAndDeparted(page);

  await page.goto("/pray?tab=daily&begin=morning");
  const prayer = page.getByRole("dialog");
  // Short morning prayers have four steps; the two added prayers make six.
  await expect(prayer.getByText("Morning prayers, 1 of 6")).toBeVisible();
  const titles = await stepTitles(prayer);
  expect(titles).toEqual(["Begin", "Morning prayer", "Jesus Prayer: Lord Jesus Christ, Son of God, have mercy on me, a sinner", "St. George", "Panikhida, Kontakion", "Close"]);
});

test("added prayers are said at the Standard length too, in the order of the rule", async ({ page }) => {
  await setUp(page);
  await page.addInitScript(() => {
    localStorage.setItem("daily_prayer_flow:prefs", JSON.stringify({ __wrapped: 1, v: { mode: "standard" }, ts: Date.now() }));
  });
  await addSaintAndDeparted(page);

  await page.goto("/pray?tab=daily&begin=morning");
  const prayer = page.getByRole("dialog");
  await expect(prayer.getByText(/Morning prayers, 1 of/)).toBeVisible();
  await expect(prayer.getByText(/Morning prayers, 1 of 11/)).toBeVisible();
  const titles = await stepTitles(prayer);
  const at = (title: string) => titles.indexOf(title);
  // As in the prayer books: opening, troparia, the prayers of the morning, the guardian angel and the saints,
  // then the departed and the dismissal.
  expect(at("Trisagion prayers")).toBeLessThan(at("Prayer to the Holy Trinity"));
  expect(at("Morning prayer")).toBeLessThan(at("St. George"));
  expect(at("Guardian angel")).toBeLessThan(at("St. George"));
  expect(at("St. George")).toBeLessThan(at("Panikhida, Kontakion"));
  expect(at("Panikhida, Kontakion")).toBeGreaterThan(at("Morning prayer"));
  expect(at("Panikhida, Kontakion")).toBe(titles.length - 2);
  expect(titles[titles.length - 1]).toBe("Close");
});

test("added prayers are marked, listed by hour on Rule of prayer, moved and taken out with undo", async ({ page }) => {
  await setUp(page);
  await addSaintAndDeparted(page);

  await page.goto("/pray?tab=daily&begin=morning");
  const prayer = page.getByRole("dialog");
  await expect(prayer.getByText("Morning prayers, 1 of 6")).toBeVisible();
  for (let step = 0; step < 3; step++) await prayer.getByRole("button", { name: /^Next/ }).click();
  await expect(prayer.getByRole("heading", { name: "St. George" })).toBeVisible();
  await expect(prayer.getByText("Added by you")).toBeVisible();
  await page.keyboard.press("Escape");

  await page.goto("/me?tab=rule");
  const mine = page.getByRole("region", { name: "My added prayers" });
  const morning = mine.getByRole("region", { name: "Morning prayers" });
  await expect(morning.getByRole("listitem")).toHaveCount(2);
  await expect(morning.getByRole("listitem").nth(0)).toContainText("St. George");
  await expect(morning.getByRole("listitem").nth(0)).toContainText("With the prayers to the saints");
  await expect(morning.getByRole("listitem").nth(1)).toContainText("Panikhida, Kontakion");
  await expect(morning.getByRole("listitem").nth(1)).toContainText("With the prayers for the departed");

  await mine.getByRole("combobox", { name: "Move Panikhida, Kontakion to" }).selectOption("evening");
  await expect(mine.getByRole("region", { name: "Evening prayers" })).toContainText("Panikhida, Kontakion");
  await expect(morning.getByRole("listitem")).toHaveCount(1);

  await mine.getByRole("button", { name: "Take out St. George" }).click();
  await expect(mine.getByRole("region", { name: "Morning prayers" })).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(mine.getByRole("region", { name: "Morning prayers" })).toContainText("St. George");

  await page.reload();
  await expect(page.getByRole("region", { name: "My added prayers" }).getByRole("region", { name: "Evening prayers" })).toContainText("Panikhida, Kontakion");
});

test("Add a prayer finds any prayer in the app and puts it in its place", async ({ page }) => {
  await setUp(page);
  await page.goto("/me?tab=rule");
  const mine = page.getByRole("region", { name: "My added prayers" });
  await expect(mine.getByText(/None yet/)).toBeVisible();
  await mine.getByRole("button", { name: "Add a prayer" }).click();

  const picker = page.getByRole("dialog", { name: "Add a prayer" });
  await expect(picker.getByRole("region", { name: "Saints", exact: true })).toBeVisible();
  await expect(picker.getByRole("region", { name: "Services", exact: true })).toBeVisible();
  await picker.getByRole("searchbox", { name: "Search prayers" }).fill("gladsome");
  await expect(picker.getByRole("region", { name: "Saints", exact: true })).toHaveCount(0);
  await picker.getByRole("button", { name: "Add O Gladsome Light to my prayers" }).click();
  // An evening hymn goes to the evening prayers, whatever the hour it is added.
  await expect(picker.getByRole("button", { name: /O Gladsome Light: in my evening prayers/ })).toHaveText("In my evening prayers");
  await page.keyboard.press("Escape");

  await expect(mine.getByRole("region", { name: "Evening prayers" })).toContainText("O Gladsome Light");
  await expect(mine.getByRole("region", { name: "Evening prayers" })).toContainText("With the prayers of the hour");
});

test("at the Longer length an added psalm follows Psalm 50 and the Creed, not the guardian angel", async ({ page }) => {
  await setUp(page);
  await page.addInitScript(() => {
    localStorage.setItem("daily_prayer_flow:prefs", JSON.stringify({ __wrapped: 1, v: { mode: "long" }, ts: Date.now() }));
    localStorage.setItem(
      "my-prayers:v1",
      JSON.stringify({ __wrapped: 1, v: [{ id: "service:hours:psalm-90-91", title: "Psalm 90", hour: "morning", slot: "psalms", addedAt: 1 }], ts: Date.now() }),
    );
  });
  await page.goto("/pray?tab=daily&begin=morning");
  const prayer = page.getByRole("dialog");
  await expect(prayer.getByText(/Morning prayers, 1 of/)).toBeVisible();
  const titles = await stepTitles(prayer);
  const at = (title: string) => titles.indexOf(title);
  expect(at("Psalm 90")).toBeGreaterThan(at("The Creed"));
  expect(at("Psalm 90")).toBeLessThan(at("Morning prayer"));
});
