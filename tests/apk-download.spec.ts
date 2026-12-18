import { expect, test } from "./fixtures";

const ANDROID = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";

test.describe("on an Android phone", () => {
  test.use({ userAgent: ANDROID });
  test("the Android download leads, with what the file is and how to install it", async ({ page }) => {
    await page.goto("/download");
    const download = page.getByRole("link", { name: "Download for Android" });
    await expect(download).toBeVisible();
    await expect(download).toHaveAttribute("href", /\.apk$/);
    await expect(page.getByText(/^APK file/)).toBeVisible();
    await expect(page.getByText(/web-preview/)).toHaveCount(0);
    const steps = page.getByRole("region", { name: "Installing the Android app" }).getByRole("listitem");
    await expect(steps).toHaveCount(4);
    await expect(steps.first()).toContainText("Open the downloaded file");
    await expect(page.getByText(/not in the Play Store yet/)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Or add it to your home screen" })).toBeVisible();
  });
});

test.describe("on an iPhone", () => {
  test.use({ userAgent: IPHONE });
  test("the home screen is the way in, and the Android file is not offered", async ({ page }) => {
    await page.goto("/download");
    await expect(page.getByRole("button", { name: "Add to Home Screen" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Download for Android" })).toHaveCount(0);
  });
});

test("on a computer the file is marked as for Android phones", async ({ page }) => {
  await page.goto("/download");
  await expect(page.getByText(/The app file is for Android phones/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Download for Android" })).toBeVisible();
});
