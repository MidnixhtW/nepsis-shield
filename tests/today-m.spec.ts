import { expect, test } from "./fixtures";

// Round 12 fixes on Today: the page's own h1, one caption per card, no repeated fast, the quick buttons clear of their
// corners, the rule's count and chevrons, the wine notice banner and the balanced desktop columns.

const W = (v: unknown) => JSON.stringify({ __wrapped: 1, v, ts: Date.now() });

test.beforeEach(async ({ page }) => {
  // Offline for the day's calendar and the Bible texts, so nothing waits on the network.
  for (const host of ["orthocal.info", "bible-api.com", "bolls.life"]) {
    await page.route(`https://${host}/**`, (route) => route.fulfill({ status: 503, body: "" }));
  }
});

test("Today has its own h1, the cards are h2s, and the fast is named once", async ({ page }) => {
  // Friday 18 December 2026, evening: the Nativity Fast, fifth week.
  await page.clock.setFixedTime(new Date(2026, 11, 18, 17, 30));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/today");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Today");
  const carousel = page.getByRole("region", { name: "Featured" });
  await expect(carousel.getByRole("heading", { level: 2, name: "Evening prayers" })).toBeAttached();
  await expect(page.getByRole("heading", { name: "Nativity Fast", exact: true })).toHaveCount(1);
  const day = page.getByRole("region", { name: "Today's feast or season" });
  await expect(day).not.toContainText("Nativity Fast");
  await expect(day).not.toContainText(/fifth week/i);
});

test("each featured card carries the credit of its own icon", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 18, 8, 0));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/today");
  const carousel = page.getByRole("region", { name: "Featured" });
  const pray = carousel.getByRole("region", { name: "Morning prayers" });
  const readings = carousel.getByRole("region", { name: "Daily readings" });
  const fast = carousel.getByRole("region", { name: "Nativity Fast" });
  await expect(pray.getByRole("link", { name: /^Icon: Theotokos of Vladimir/ })).toBeAttached();
  await expect(readings.getByRole("link", { name: /^Icon: Christ Pantocrator/ })).toHaveAttribute("href", /Spas_vsederzhitel_sinay/);
  // The fast leads to the Nativity, so its card shows and credits the Nativity icon.
  await expect(fast.getByRole("link", { name: /^Icon: .*Nativity/ })).toBeAttached();
  await expect(page.getByRole("region", { name: "Today's feast or season" }).getByRole("link", { name: /^Icon:/ })).toHaveCount(0);
});

test("a Western Rite hour said reads as a sentence", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 18, 8, 0));
  await page.addInitScript(() => {
    localStorage.setItem("app:settings", JSON.stringify({ __wrapped: 1, ts: Date.now(), v: { calendarMode: "gregorian", jurisdiction: "antiochian", westernRite: true, language: "en" } }));
    const today = "2026-12-18";
    const records = { [today]: { date: today, habits: { prayer: true, reading: false, reflection: false, mercy: false }, prayers: { morning: true }, updatedAt: 1 } };
    localStorage.setItem("daily_rhythm:v1", JSON.stringify({ __wrapped: 1, v: { records, intentions: [], customRuleSteps: [] }, ts: Date.now() }));
  });
  await page.goto("/today");
  const card = page.getByRole("region", { name: "Morning prayer" });
  await expect(card).toContainText("Said. Evening prayer later today.");
  await expect(page.getByText(/come later today/)).toHaveCount(0);
});

for (const width of [320, 390]) {
  test(`quick button labels stay clear of the corner flourishes and whole at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 760 });
    await page.goto("/today");
    const quick = page.getByRole("navigation", { name: "Quick links" });
    const boxes = await quick.locator("li").evaluateAll((items) =>
      items.map((item) => {
        const button = item.firstElementChild as HTMLElement;
        const label = item.querySelector("span") as HTMLElement;
        const b = button.getBoundingClientRect();
        const l = label.getBoundingClientRect();
        const corner = parseFloat(getComputedStyle(button).borderTopWidth);
        const lineHeight = parseFloat(getComputedStyle(label).lineHeight);
        return { left: l.left - b.left, right: b.right - l.right, bottom: b.bottom - l.bottom, top: l.top - b.top, corner, lines: Math.round(l.height / lineHeight), text: label.textContent };
      }),
    );
    for (const box of boxes) {
      // The painted corners fill the border; the label sits inside the clear middle band, off both bottom corners.
      expect(box.bottom, box.text ?? "").toBeGreaterThanOrEqual(box.corner);
      expect(box.top, box.text ?? "").toBeGreaterThanOrEqual(box.corner);
      expect(box.left, box.text ?? "").toBeGreaterThanOrEqual(3);
      expect(box.right, box.text ?? "").toBeGreaterThanOrEqual(3);
      // One-word labels never break inside the word.
      if (!box.text?.includes(" ")) expect(box.lines, box.text ?? "").toBe(1);
    }
  });
}

test("quick buttons change visibly on hover", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/today");
  const favorites = page.getByRole("navigation", { name: "Quick links" }).getByRole("link", { name: "Favorites" });
  const before = await favorites.evaluate((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).color]);
  await favorites.hover();
  await expect.poll(() => favorites.evaluate((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).color].join())).not.toBe(before.join());
  const color = await favorites.evaluate((el) => getComputedStyle(el).color);
  expect(color).not.toBe(before[1]);
});

test("the rule of prayer's count matches its rows, and each row shows it goes somewhere", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 9, 13, 7, 0));
  await page.goto("/today");
  const line = page.getByRole("navigation", { name: /Today's prayer/ });
  const rows = line.getByRole("link");
  await expect(rows).toHaveCount(3);
  await expect(line).toHaveAccessibleName("Today's prayer: 0 of 3 said");
  for (const row of await rows.all()) await expect(row.locator("svg")).toBeVisible();
});

test("on a phone the season's verse and practice are named once, by a heading that opens them", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 18, 8, 0));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/today");
  const heading = page.getByRole("heading", { level: 3, name: "Verse and practice" });
  await expect(heading).toBeVisible();
  await expect(page.getByText(/verse and practice/i)).toHaveCount(1);
  await heading.getByRole("button").click();
  await expect(heading.getByRole("button")).toHaveCount(0);
  await expect(page.getByText("Today's practice")).toBeVisible();
});

test("the reminder offer is the wine notice banner, and Today's one red fill stays off it", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 18, 10, 0));
  await page.addInitScript((w) => {
    localStorage.setItem("nepsis:tradition-chosen", w);
    localStorage.setItem("inquirer-offer:dismissed", w);
  }, W(true));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/today");
  const banner = page.getByRole("region", { name: "Reminders to pray" });
  await expect(banner).toBeVisible();
  const colors = await banner.evaluate((el) => {
    const probe = document.createElement("div");
    probe.style.background = "hsl(var(--banner))";
    document.body.append(probe);
    const wine = getComputedStyle(probe).backgroundColor;
    probe.style.background = "hsl(var(--action))";
    const action = getComputedStyle(probe).backgroundColor;
    probe.remove();
    const fills = Array.from(el.querySelectorAll("a, button"), (node) => getComputedStyle(node).backgroundColor);
    return { wine, action, own: getComputedStyle(el).backgroundColor, fills };
  });
  expect(colors.own).toBe(colors.wine);
  expect(colors.fills).not.toContain(colors.action);
  await expect(banner.getByRole("link", { name: "Set reminders" })).toHaveAttribute("href", "/settings#prayer-reminders");
  await banner.getByRole("button", { name: /No thanks/ }).click();
  await expect(banner).toHaveCount(0);
});

test("at 1440 the two columns end near each other", async ({ page }) => {
  // A returning user who has said how they pray, with no signal: the shortest right column there is.
  await page.addInitScript((w) => localStorage.setItem("nepsis:tradition-chosen", w), W(true));
  await page.clock.setFixedTime(new Date(2026, 11, 18, 17, 30));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/today");
  await expect(page.getByRole("heading", { name: "Rule of prayer" })).toBeVisible();
  const ends = await page.evaluate(() => {
    const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
    const church = box('section[aria-labelledby="church-today"]');
    const rule = box('section[aria-labelledby="your-rule"]');
    const hard = box('section[aria-labelledby="when-hard"]');
    const lead = document.querySelector('nav[aria-label="Quick links"]')!.parentElement!.getBoundingClientRect();
    return { right: Math.max(church.bottom, rule.bottom, hard.bottom), left: lead.bottom, ruleLeft: rule.left, hardLeft: hard.left, churchLeft: church.left };
  });
  // The rule and "When it's hard" sit under "The Church today" in the right column.
  expect(Math.abs(ends.ruleLeft - ends.churchLeft)).toBeLessThan(1);
  expect(Math.abs(ends.hardLeft - ends.churchLeft)).toBeLessThan(1);
  expect(Math.abs(ends.left - ends.right)).toBeLessThan(300);
});

test("only the card shown is reachable, each card says where it stands, and a move is announced", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 18, 8, 0));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/today");
  const carousel = page.getByRole("region", { name: "Featured" });
  const slides = carousel.locator('[aria-roledescription="slide"]');
  await expect(slides).toHaveCount(3);
  await expect(slides.nth(0)).toHaveAccessibleName("1 of 3");
  await expect(slides.nth(2)).toHaveAccessibleName("3 of 3");
  await expect(slides.nth(0)).not.toHaveAttribute("inert");
  await expect(slides.nth(1)).toHaveAttribute("inert", "");
  await expect(slides.nth(2)).toHaveAttribute("inert", "");
  // Nothing is said when the page opens.
  const status = carousel.locator('[aria-live="polite"]');
  await expect(status).toHaveText("");

  // Arrow right on Begin moves to the readings card, focuses its button, and says so once.
  await carousel.getByRole("link", { name: "Begin Morning prayers" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(carousel.getByRole("link", { name: "Open Daily readings" })).toBeFocused();
  await expect(status).toHaveText("Daily readings, 2 of 3");
  await expect(slides.nth(0)).toHaveAttribute("inert", "");
  await expect(slides.nth(1)).not.toHaveAttribute("inert");

  // Tab never lands on a card out of view.
  await page.keyboard.press("Shift+Tab");
  const inInert = await page.evaluate(() => Boolean(document.activeElement?.closest("[inert]")));
  expect(inInert).toBe(false);
});

test("the play disc is larger with a gold ring, Said has a hover, and Change length's ring stays on its words", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 18, 8, 0));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/today");
  const card = page.getByRole("region", { name: "Morning prayers" });
  const begin = card.getByRole("link", { name: "Begin Morning prayers" });
  const look = await begin.evaluate((el) => {
    const probe = document.createElement("div");
    probe.style.color = "hsl(var(--gilt))";
    document.body.append(probe);
    const gilt = getComputedStyle(probe).color;
    probe.remove();
    const style = getComputedStyle(el);
    return { size: el.getBoundingClientRect().width, ring: style.borderTopColor, gilt };
  });
  expect(look.size).toBeGreaterThanOrEqual(63);
  expect(look.ring).toBe(look.gilt);

  // The focus ring of "Change length" stays below the line above it.
  const change = card.getByRole("link", { name: "Change length" });
  await change.focus();
  // No padding on the link itself, so the ring is drawn around the words alone.
  const rect = await change.evaluate((el) => ({ height: el.getBoundingClientRect().height }));
  expect(rect.height).toBeLessThan(30);
  // And the tap area is still a finger's height.
  const tap = await change.evaluate((el) => parseFloat(getComputedStyle(el, "::before").height));
  expect(tap).toBeGreaterThanOrEqual(43);
});

test("the done disc changes on hover", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 18, 8, 0));
  await page.addInitScript(() => {
    const today = "2026-12-18";
    const records = { [today]: { date: today, habits: { prayer: true, reading: false, reflection: false, mercy: false }, prayers: { morning: true }, updatedAt: 1 } };
    localStorage.setItem("daily_rhythm:v1", JSON.stringify({ __wrapped: 1, v: { records, intentions: [], customRuleSteps: [] }, ts: Date.now() }));
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/today");
  const again = page.getByRole("link", { name: "Pray again: Morning prayers" });
  const before = await again.evaluate((el) => getComputedStyle(el).backgroundColor);
  await again.hover();
  await expect.poll(() => again.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(before);
});
