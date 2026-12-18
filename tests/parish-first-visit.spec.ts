import { expect, test } from "./fixtures";

function withJurisdiction(jurisdiction: string) {
  localStorage.setItem("app:settings", JSON.stringify({ __wrapped: 1, ts: Date.now(), v: { calendarMode: "gregorian", jurisdiction, language: "en" } }));
}

test("Find a parish links the first-visit guide and Orthodox Christian Fellowship", async ({ page }) => {
  await page.addInitScript(withJurisdiction, "oca");
  await page.goto("/learn?tab=parish");
  await expect(page.getByRole("link", { name: "What to expect at a first visit" })).toHaveAttribute("href", "/learn?tab=welcome&stage=visit");
  await expect(page.getByRole("heading", { name: "For students and young adults" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Orthodox Christian Fellowship/ })).toHaveAttribute("href", "https://www.ocf.net");
  await expect(page.getByRole("link", { name: /Y2AM/ })).toHaveCount(0);
});

test("for the Greek Orthodox Archdiocese, Find a parish also links Y2AM", async ({ page }) => {
  await page.addInitScript(withJurisdiction, "goarch");
  await page.goto("/learn?tab=parish");
  await expect(page.getByRole("link", { name: /Y2AM/ })).toHaveAttribute("href", "https://www.y2am.org");
});
