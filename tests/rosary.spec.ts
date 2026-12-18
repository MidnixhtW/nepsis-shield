import { expect, test } from "./fixtures";

test("the Rosary steps bead by bead through a decade", async ({ page }) => {
  await page.goto("/pray?tab=rosary");
  await expect(page.getByText(/Prayed in Western Rite Orthodox parishes/)).toBeVisible();

  await page.getByRole("radio", { name: "Sorrowful" }).click();
  await expect(page.getByText(/prayed on Tuesday and Friday/)).toBeVisible();

  const next = page.getByRole("button", { name: /^Next/ });
  await expect(page.getByRole("heading", { name: "On the Cross" })).toBeVisible();
  await next.click(); // Creed
  await next.click(); // Our Father
  await expect(next).toHaveText("Next bead (1 of 3)");
  await next.click();
  await next.click();
  await next.click(); // three Hail Marys
  await next.click(); // Glory be
  await expect(page.getByRole("heading", { name: "First Sorrowful Mystery: The Agony in the Garden" })).toBeVisible();
  await next.click();
  await expect(next).toHaveText("Next bead (1 of 10)");

  await page.getByRole("button", { name: "Previous bead" }).click();
  await expect(page.getByRole("heading", { name: /First Sorrowful Mystery/ })).toBeVisible();
});

test("the Angelus is on the Rosary page", async ({ page }) => {
  await page.goto("/pray?tab=rosary");
  await expect(page.getByRole("heading", { name: /The Angelus|Regina Caeli/ })).toBeVisible();
});

test("Listen plays the recorded Rosary in the chosen reader's voice", async ({ page }) => {
  await page.addInitScript(() => {
    const played: string[] = [];
    (window as unknown as { __played: string[] }).__played = played;
    HTMLMediaElement.prototype.play = function play(this: HTMLMediaElement) {
      played.push(this.src);
      return Promise.resolve();
    };
  });
  await page.goto("/pray?tab=rosary");
  await page.getByRole("button", { name: /^Listen to Rosary/ }).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __played: string[] }).__played.join(" "))).toMatch(/\/audio\/abba\/[0-9a-f]{16}\.mp3/);
});

test("Saints of the West lists Western saints and sets a patron", async ({ page }) => {
  await page.goto("/saints");
  await page.getByRole("heading", { name: "Saints of the West" }).click();
  await expect(page.getByRole("heading", { name: "Saint Benedict of Nursia" })).toBeVisible();
  await page.getByRole("button", { name: "Make Saint Martin of Tours my patron saint" }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("patron-saint:v1"))).toContain("Martin of Tours");
});

test("the Rosary picks the day's mysteries by itself, in either weekly pattern", async ({ page }) => {
  // Thursday 5 November 2026.
  await page.clock.install({ time: new Date(2026, 10, 5, 10, 0) });
  await page.goto("/pray?tab=rosary");
  const sets = page.getByRole("group", { name: "Mysteries" });
  await expect(sets.getByRole("radio", { name: "Joyful" })).toHaveAttribute("aria-checked", "true");
  await expect(sets.getByRole("radio", { name: "Luminous" })).toHaveCount(0);

  await page.getByRole("radio", { name: "With Luminous (20)" }).click();
  await expect(sets.getByRole("radio", { name: "Luminous" })).toHaveAttribute("aria-checked", "true");
  await expect(page.getByText(/Luminous Mysteries, prayed on Thursday/)).toBeVisible();

  // The choice is remembered.
  await page.reload();
  await expect(page.getByRole("group", { name: "Mysteries" }).getByRole("radio", { name: "Luminous" })).toHaveAttribute("aria-checked", "true");
});

test("left open past midnight, the Rosary moves to the next day's mysteries", async ({ page }) => {
  // Thursday 5 November 2026, a minute before midnight.
  await page.clock.install({ time: new Date(2026, 10, 5, 23, 59) });
  await page.goto("/pray?tab=rosary");
  const sets = page.getByRole("group", { name: "Mysteries" });
  await expect(sets.getByRole("radio", { name: "Joyful" })).toHaveAttribute("aria-checked", "true");
  await page.clock.runFor(2 * 60_000);
  await expect(sets.getByRole("radio", { name: "Sorrowful" })).toHaveAttribute("aria-checked", "true");
});

test("the drawn Rosary follows the beads and a tap on it moves on", async ({ page }) => {
  await page.goto("/pray?tab=rosary");
  const beads = page.getByRole("button", { name: /^Rosary beads/ });
  await expect(beads).toHaveAccessibleName(/1 of 67/);
  await beads.click();
  await expect(page.getByRole("heading", { name: "Our Father" })).toBeVisible();
  await expect(beads).toHaveAccessibleName(/2 of 67/);
  await page.getByRole("button", { name: /^Next/ }).click();
  await expect(beads).toHaveAccessibleName(/3 of 67/);
});

test("the Rosary can be prayed in the dark, a tap for each bead", async ({ page }) => {
  await page.goto("/pray?tab=rosary");
  await page.getByRole("button", { name: "Begin in the dark" }).click();
  const dark = page.getByRole("dialog", { name: /Rosary, dark mode/ });
  await expect(dark).toBeVisible();
  for (let i = 0; i < 6; i += 1) await dark.click();
  await expect(dark).toHaveAccessibleName(/6 beads/);
  await page.keyboard.press("Escape");
  await expect(dark).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /First .* Mystery/ })).toBeVisible();
});

test.describe("the Rosary on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("Next brings the new prayer's heading into view and focuses it, with Next still on screen", async ({ page }) => {
    await page.goto("/pray?tab=rosary");
    const next = page.getByRole("button", { name: /^Next/ });
    await next.click(); // from the Cross and the Creed to the Our Father
    const heading = page.getByRole("heading", { level: 3, name: "Our Father" });
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
    await expect(next).toBeInViewport();
    await next.click(); // the first Hail Mary
    await expect(page.getByRole("heading", { level: 3, name: "Hail Mary" })).toBeFocused();
    // Within one prayer (the three Hail Marys) focus stays on Next.
    await next.click();
    await expect(next).toBeFocused();
  });
});

test("at the end of the Rosary focus goes to the closing words and they are announced", async ({ page }) => {
  await page.goto("/pray?tab=rosary");
  const next = page.getByRole("button", { name: /^Next/ });
  await expect(next).toBeVisible();
  for (let i = 0; i < 80 && (await next.count()); i += 1) await next.click();
  await expect(page.getByText("Amen.", { exact: true })).toBeVisible();
  await expect(page.locator(":focus")).toContainText(/^Amen\.You have prayed the/);
  await expect(page.locator("[aria-live='polite']", { hasText: /^Amen\. You have prayed the .+ Mysteries\.$/ })).toHaveCount(1);
});

test("an Eastern Catholic sees a neutral note, not the Western Rite one", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("app:settings", JSON.stringify({ __wrapped: 1, ts: Date.now(), v: { calendarMode: "gregorian", jurisdiction: "melkite", language: "en" } }));
  });
  await page.goto("/pray?tab=rosary");
  await expect(page.getByText("A Latin devotion that many Eastern Catholics also pray. Follow your parish.")).toBeVisible();
  await expect(page.getByText(/Western Rite Orthodox parishes/)).toHaveCount(0);
});

test("Pray in the dark is a heading, and without vibration its sound is on by default", async ({ page }) => {
  await page.addInitScript(() => {
    delete (Navigator.prototype as unknown as { vibrate?: unknown }).vibrate;
  });
  await page.goto("/pray?tab=rosary");
  await expect(page.getByRole("heading", { level: 3, name: "Pray in the dark" })).toBeVisible();
  const sound = page.getByRole("switch", { name: "Sound in the dark" });
  await expect(sound).toBeChecked();
  await expect(page.getByText(/you hear two soft taps after the tenth Hail Mary/)).toBeVisible();
  await page.getByRole("button", { name: "Begin in the dark" }).click();
  await expect(page.getByText("Two soft taps after each decade")).toBeVisible();
  await page.getByRole("button", { name: "Leave" }).click();
  await sound.click();
  await expect(sound).not.toBeChecked();
  await page.reload();
  await expect(page.getByRole("switch", { name: "Sound in the dark" })).not.toBeChecked();
});

for (const [tab, name] of [["rosary", "Rosary beads"], ["counter", "Prayer rope"]] as const) {
  test(`Night watch draws the ${tab === "rosary" ? "rosary" : "prayer rope"} in red only`, async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("ortho-companion:tactical-appearance", "night-watch");
      localStorage.setItem("nepsis:theme-chosen", JSON.stringify({ __wrapped: 1, v: true, ts: Date.now() }));
    });
    await page.goto(`/pray?tab=${tab}`);
    const drawing = page.getByRole("button", { name: new RegExp(`^${name}`) });
    await expect(drawing).toBeVisible();
    await drawing.click();
    const colours = await drawing.evaluate((button) => {
      const images = Array.from(button.querySelectorAll("svg image")).map((image) => getComputedStyle(image).filter);
      const strokes = Array.from(button.querySelectorAll("svg path, svg circle, svg ellipse"))
        .map((shape) => getComputedStyle(shape).stroke)
        .filter((stroke) => stroke && stroke !== "none");
      return { images, strokes };
    });
    expect(colours.images.length).toBeGreaterThan(0);
    for (const filter of colours.images) expect(filter).toMatch(/url\(/);
    // Every stroke is a red: the green and blue channels well below the red one.
    for (const stroke of colours.strokes) {
      const [r, g, b] = stroke.match(/\d+(\.\d+)?/g)!.map(Number);
      expect(r, stroke).toBeGreaterThan(g * 2);
      expect(r, stroke).toBeGreaterThan(b * 2);
    }
  });
}
