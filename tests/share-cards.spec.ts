import { expect, test } from "./fixtures";

// Share cards are drawn on the device. Where the browser cannot share files, the image is saved instead.

test("in the Paschal season the greeting can be shared as an image", async ({ page }) => {
  await page.route("https://orthocal.info/api/**", (route) => route.abort());
  await page.clock.setFixedTime(new Date(2027, 4, 4, 10, 0)); // May 4, 2027, Bright Tuesday
  await page.goto("/today");
  const card = page.getByRole("region", { name: "Feast greeting" });
  await expect(card.getByText("Christ is risen!")).toBeVisible();
  const download = page.waitForEvent("download");
  await card.getByRole("button", { name: "Share as an image" }).click();
  expect((await download).suggestedFilename()).toBe("christ-is-risen.png");
});

test("the day's Gospel verse can be shared with its reference", async ({ page }) => {
  await page.route("https://orthocal.info/api/**", (route) =>
    route.fulfill({
      json: {
        fast_level: 0,
        fast_level_desc: "No fast",
        feasts: [],
        saints: [],
        abbreviated_reading_indices: [],
        readings: [
          {
            source: "Gospel",
            display: "Luke 13.10-17",
            short_display: "Lk 13.10-17",
            passage: [
              { book: "LUK", chapter: 13, verse: 10, content: "And he was teaching in one of the synagogues on the sabbath." },
              { book: "LUK", chapter: 13, verse: 11, content: "And, behold, there was a woman which had a spirit of infirmity eighteen years." },
            ],
          },
        ],
      },
    }),
  );
  await page.clock.setFixedTime(new Date(2026, 9, 13, 9, 0));
  await page.goto("/read?read=daily");
  await expect(page.getByText("And he was teaching in one of the synagogues on the sabbath.").first()).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Share this verse" }).click();
  expect((await download).suggestedFilename()).toBe("todays-gospel.png");
});
