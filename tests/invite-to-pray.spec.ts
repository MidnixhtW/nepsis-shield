import { expect, test } from "./fixtures";

// Invitations are only a link to the same page: the share sheet gets the page's address and nothing about the person.
test.beforeEach(async ({ page }) => {
  await page.route("https://orthocal.info/api/**", (route) => route.abort());
  await page.addInitScript(() => {
    (window as unknown as { shared: unknown[] }).shared = [];
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: async (data: unknown) => {
        (window as unknown as { shared: unknown[] }).shared.push(data);
      },
    });
  });
});

test("the daily prayers page invites someone to the same prayers", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 18, 19, 0)); // an evening
  await page.goto("/pray?tab=daily");
  await page.getByRole("button", { name: "Invite someone to pray these prayers with you" }).click();
  const shared = await page.evaluate(() => (window as unknown as { shared: Array<{ text: string; url: string }> }).shared);
  expect(shared).toHaveLength(1);
  expect(shared[0].url).toBe("https://www.nepsisshield.com/pray?tab=daily&begin=evening");
  expect(shared[0].text).toContain("Keep the evening prayers with me");
});

test("a fast's page invites someone to keep the fast, opening the same page", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 18, 10, 0));
  await page.goto("/fasts/nativity-fast");
  await page.getByRole("button", { name: "Invite someone" }).click();
  const shared = await page.evaluate(() => (window as unknown as { shared: Array<{ text: string; url: string }> }).shared);
  expect(shared[0].url).toBe("https://www.nepsisshield.com/fasts/nativity-fast");
  expect(shared[0].text).toContain("Keep the Nativity Fast with me");
});
