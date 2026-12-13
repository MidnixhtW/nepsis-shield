import { expect, test } from "./fixtures";

test("app pages link to the privacy policy, which links on to the terms", async ({ page }) => {
  await page.goto("/settings");
  await page.getByRole("navigation", { name: "Policies" }).getByRole("link", { name: "Privacy and what is stored" }).click();
  await expect(page.getByRole("heading", { name: "What leaves your device, and who receives it" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Cookies and device storage" })).toBeVisible();
  await page.getByRole("navigation", { name: "Policy pages" }).getByRole("link", { name: "Terms of Use" }).click();
  await expect(page.getByRole("heading", { name: "Terms of Use", level: 1 })).toBeVisible();
  await expect(page.getByText("there is nothing to refund")).toBeVisible();
});

test("the old cookie policy address points to the privacy policy", async ({ page }) => {
  await page.goto("/cookies");
  await expect(page.getByRole("heading", { name: "No cookies" })).toBeVisible();
  await page.locator("section").filter({ hasText: "No cookies" }).getByRole("link", { name: "Privacy Policy" }).click();
  await expect(page).toHaveURL(/\/privacy-policy#storage$/);
});

test("the icon of the day and the install QR code come from the site itself", async ({ page }) => {
  const outside: string[] = [];
  page.on("request", (request) => {
    if (/wikimedia\.org|qrserver\.com/.test(request.url())) outside.push(request.url());
  });
  await page.goto("/today");
  await expect(page.locator("#main-content")).toBeVisible();
  await page.goto("/download");
  const qr = page.getByRole("img", { name: "QR code that opens the Nepsis Shield install page" });
  await expect(qr).toHaveAttribute("src", "/install-qr.svg");
  await expect.poll(() => qr.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  expect(outside).toEqual([]);
});
