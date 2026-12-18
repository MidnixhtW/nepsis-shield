import { expect, test } from "./fixtures";

test("a fast's page has a media fast switch, off by default, kept on this device", async ({ page }) => {
  await page.route("https://orthocal.info/api/**", (route) => route.abort());
  await page.clock.setFixedTime(new Date(2026, 11, 18, 10, 0));
  await page.goto("/fasts/nativity-fast");
  const media = page.getByRole("switch", { name: "Keep a media fast" });
  await expect(media).toHaveAttribute("aria-checked", "false");
  await expect(page.getByText("Use screens less this fast", { exact: false })).toHaveCount(0);
  await media.click();
  await expect(media).toHaveAttribute("aria-checked", "true");
  await expect(page.getByText("Use screens less this fast", { exact: false })).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("media-fast:v1") ?? "")).toContain('"v":true');
  await page.reload();
  await expect(page.getByRole("switch", { name: "Keep a media fast" })).toHaveAttribute("aria-checked", "true");
});
