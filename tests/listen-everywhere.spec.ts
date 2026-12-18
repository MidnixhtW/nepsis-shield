import { expect, test } from "./fixtures";
import type { Page } from "@playwright/test";

// Every prayer on screen has a quiet Listen button that plays the recording when there is one and the device voice
// otherwise. Some test browsers cannot play audio, so the app's requests to play are recorded instead.
async function recordPlays(page: Page) {
  await page.addInitScript(() => {
    const played: string[] = [];
    (window as unknown as { __played: string[] }).__played = played;
    HTMLMediaElement.prototype.play = function play(this: HTMLMediaElement) {
      played.push(this.src);
      return Promise.resolve();
    };
    // The device voice never finishes in a headless browser; let the reading stay on its first part.
    window.speechSynthesis.speak = () => {};
  });
  await page.route("https://orthocal.info/**", (route) => route.abort());
}

const played = (page: Page) => page.evaluate(() => (window as unknown as { __played: string[] }).__played.join(" "));

test.beforeEach(async ({ page }) => {
  await recordPlays(page);
});

test("a Prayer texts block still plays a recording made with its title", async ({ page }) => {
  await page.goto("/pray?tab=prayers&section=shared");
  const listen = page.getByRole("button", { name: "Listen to Repentance" });
  await listen.click();
  await expect.poll(() => played(page)).toContain("/audio/abba/53ad909b969f2791.mp3");
  await expect(page.getByRole("region", { name: "Reading aloud" })).toContainText("Repentance");
  await expect(page.getByRole("button", { name: "Stop listening to Repentance" })).toBeVisible();
});

test("shared prayers and the prayers to the saints can be heard", async ({ page }) => {
  await page.goto("/pray?tab=prayers&for=proud");
  await page.getByRole("button", { name: "Listen to Prayer of St. Ephrem the Syrian" }).first().click();
  await expect(page.getByRole("region", { name: "Reading aloud" })).toContainText("Prayer of St. Ephrem the Syrian");
});

test("Holy Communion prayers can be heard", async ({ page }) => {
  await page.goto("/pray?tab=communion");
  const listen = page.getByRole("button", { name: "Listen to I believe, O Lord, and I confess" });
  await expect(listen).toBeVisible();
  const box = await listen.boundingBox();
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  await listen.click();
  await expect(page.getByRole("region", { name: "Reading aloud" })).toContainText("I believe, O Lord, and I confess");
});

test("a saint's prayer page has Listen", async ({ page }) => {
  await page.goto("/saints/phanourios");
  await page.getByRole("button", { name: /^Listen to Prayer to Saint Phanourios/ }).click();
  await expect(page.getByRole("region", { name: "Reading aloud" })).toContainText("Prayer to Saint Phanourios");
});

test("Sleep reads the prayer and not the instruction after it", async ({ page }) => {
  await page.goto("/pray?tab=sleep");
  await expect(page.getByRole("button", { name: /^Listen to/ })).toHaveCount(0);
  for (let step = 0; step < 3; step += 1) await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByText("Lord Jesus Christ, Son of God, have mercy on me, a sinner. Repeat slowly until the timer ends or you fall asleep.")).toBeVisible();
  await page.getByRole("button", { name: "Listen to Jesus Prayer" }).click();
  await expect(page.getByRole("region", { name: "Reading aloud" })).toContainText("Jesus Prayer");
});

test("Listen sits with the prayer on the other places that had none", async ({ page }) => {
  const places: Array<[string, string]> = [
    ["/pray?tab=stations", "Listen to Jesus is condemned to death"],
    ["/pray?tab=family", "Listen to Evening prayer together"],
    ["/pray?tab=counter", "Listen to The Jesus Prayer"],
    ["/pause", "Listen to The Jesus Prayer"],
    ["/learn?tab=byheart&prayer=psalm-90", "Listen to Psalm 90"],
    ["/field-manual?open=military", "Listen to Prayer for military"],
  ];
  for (const [url, name] of places) {
    await page.goto(url);
    await expect(page.getByRole("button", { name }).first(), url).toBeVisible();
  }
});
