import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

// Me, Rule of prayer: when each hour is prayed, the note that the rule was set with a priest, a printable copy, and a
// quiet word once when the rule grows long.

function wrapped(value: unknown) {
  return JSON.stringify({ __wrapped: 1, v: value, ts: Date.now() });
}

async function open(page: Page) {
  await page.route("https://orthocal.info/api/**", (route) => route.abort());
  await page.goto("/me?tab=rule");
  return page.getByRole("region", { name: "When you pray" });
}

test("each hour gets a moment and a time, kept after a reload, and the reminder time waits in Settings", async ({ page }) => {
  const card = await open(page);
  await expect(page.getByText("A rule takes about two months to settle, and a missed day changes nothing.")).toBeVisible();

  const morning = card.getByRole("region", { name: "Morning prayers" });
  // Morning starts on waking; choosing a moment brings its usual time.
  await expect(morning.getByLabel("When will you pray this?")).toHaveValue("waking");
  await morning.getByLabel("When will you pray this?").selectOption("before-work");
  await expect(morning.getByLabel("Time")).toHaveValue("07:30");
  await morning.getByLabel("Time").fill("07:10");

  await page.reload();
  await expect(morning.getByLabel("When will you pray this?")).toHaveValue("before-work");
  await expect(morning.getByLabel("Time")).toHaveValue("07:10");

  await card.getByRole("link", { name: "Set reminders in Settings" }).click();
  await expect(page).toHaveURL(/\/settings/);
  await expect(page.getByLabel("Morning prayer reminder time")).toHaveValue("07:10");
});

test("the rule can be marked as set with a priest, and the printed copy carries it and the added prayers", async ({ page }) => {
  await page.addInitScript(
    ([prayers]) => localStorage.setItem("my-prayers:v1", prayers),
    [wrapped([{ id: "learn:guardian-angel", title: "Prayer to the Guardian Angel", hour: "night", slot: "hour", addedAt: 1 }])],
  );
  const card = await open(page);
  await card.getByRole("switch", { name: "Set with my priest" }).click();
  await card.getByLabel("Note (optional)").fill("Fr. John, Advent");
  await page.reload();
  await expect(card.getByRole("switch", { name: "Set with my priest" })).toBeChecked();
  await expect(card.getByLabel("Note (optional)")).toHaveValue("Fr. John, Advent");
  await expect(card.getByRole("button", { name: "Print or save" })).toBeVisible();

  const sheet = page.locator(".rule-print");
  await expect(sheet).toBeHidden();
  await expect(sheet).toContainText("Set with my priest. Fr. John, Advent");
  await expect(sheet).toContainText("Prayer to the Guardian Angel (added)");

  await page.emulateMedia({ media: "print" });
  await expect(sheet).toBeVisible();
});

const LONG_LIST = [
  "service:hours:psalm-90-91", "book:morning:theotokos", "learn:psalm-50", "service:compline:prayer-to-the-most-holy-theotokos-by-the-monk-paul",
  "shared:litany-of-humility", "learn:psalm-90", "book:evening:spirit", "book:morning:father", "shared:te-deum",
  "service:compline:a-prayer-of-st-basil-the-great", "learn:creed", "book:evening:christ", "book:evening:intro", "book:morning:angel",
  "book:morning:trinity", "service:compline:a-prayer-to-our-lord-jesus-christ-by-the-monk-antiochus", "book:evening:father",
  "shared:magnificat", "shared:gloria", "book:shared:absent-from-liturgy", "book:night:before-sleep", "book:evening:theotokos",
];

test("a long rule is noted once, quietly, and can be put away", async ({ page }) => {
  await page.addInitScript(
    ([prefs, prayers]) => {
      if (sessionStorage.getItem("seeded")) return;
      sessionStorage.setItem("seeded", "1");
      localStorage.setItem("daily_prayer_flow:prefs", prefs);
      localStorage.setItem("my-prayers:v1", prayers);
    },
    [
      wrapped({ mode: "long" }),
      wrapped(LONG_LIST.map((id, index) => ({ id, title: id, hour: "morning", slot: "hour", addedAt: index + 1 }))),
    ],
  );
  const card = await open(page);
  const note = card.getByText("This is a long rule. It is worth asking your priest about it.");
  await expect(note).toBeVisible();
  await card.getByRole("button", { name: "Dismiss" }).click();
  await expect(note).toBeHidden();

  await page.reload();
  await expect(card.getByRole("region", { name: "Morning prayers" })).toBeVisible();
  await expect(note).toBeHidden();
});

test("after days away the rule says begin again", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 18, 9, 0));
  await page.addInitScript(
    ([rhythm]) => localStorage.setItem("daily_rhythm:v1", rhythm),
    [wrapped({ records: { "2026-12-10": { date: "2026-12-10", habits: { prayer: true, reading: false, reflection: false, mercy: false }, prayers: { morning: true }, updatedAt: 1 } }, intentions: [], customRuleSteps: [] })],
  );
  await open(page);
  await expect(page.getByText("Begin again today. There is nothing to make up.")).toBeVisible();
  await expect(page.getByText(/you missed/i)).toHaveCount(0);
});
