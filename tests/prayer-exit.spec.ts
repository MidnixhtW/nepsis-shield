import { expect, test } from "./fixtures";

test("the end of the daily prayers lets the person put the phone down", async ({ page }) => {
  await page.route("https://orthocal.info/api/**", (route) => route.abort());
  await page.addInitScript(() => {
    sessionStorage.setItem("nepsis-shield:st-michael-intro-seen:historic-icon-v1", "true");
  });
  await page.goto("/pray?tab=daily");
  await page.getByRole("button", { name: /Morning Offer the day/ }).click();
  await page.getByRole("button", { name: "Begin prayer" }).click();
  const reader = page.getByRole("dialog");
  await reader.getByRole("button", { name: "Next" }).click();
  await reader.getByRole("button", { name: "Next" }).click();
  await reader.getByRole("button", { name: "Amen" }).click();

  await expect(reader.getByText("You can put the phone down.")).toBeVisible();
  // Nothing more is suggested: no readings, no next prayers. Only a quiet way back to Today.
  await expect(reader.getByRole("link", { name: "Today's readings" })).toHaveCount(0);
  await expect(reader.getByText(/come later today/)).toHaveCount(0);
  await reader.getByRole("link", { name: "Back to Today" }).click();
  await expect(page).toHaveURL(/\/today$/);
});
