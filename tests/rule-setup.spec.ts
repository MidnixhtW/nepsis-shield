// Uses the plain Playwright test (not ./fixtures) because this test needs the quick-start dialog.
import { expect, test } from "@playwright/test";

test("setup accepts several needs and a rule version that can be changed later", async ({ page }) => {
  // Outside any fasting season, so Today shows the full rule card rather than its compact form.
  await page.clock.setFixedTime(new Date(2026, 9, 1, 10, 0));
  await page.goto("/today");
  const onboarding = page.getByRole("dialog");

  await onboarding.getByRole("button", { name: "Continue" }).click(); // welcome
  await onboarding.getByRole("radio", { name: /^Orthodox/ }).click();
  await onboarding.getByRole("button", { name: "Continue" }).click(); // how do you pray
  await onboarding.getByRole("radio", { name: /Old Calendar/ }).click();
  await onboarding.getByRole("button", { name: "Continue" }).click(); // calendar
  await onboarding.getByRole("button", { name: "Continue" }).click(); // calling
  await onboarding.getByRole("button", { name: "Continue" }).click(); // how should it look (keep the default)

  const next = onboarding.getByRole("button", { name: "Continue" });
  await expect(next).toBeDisabled();
  await onboarding.getByRole("button", { name: /Preparing for confession/ }).click();
  await onboarding.getByRole("button", { name: /Guarding against anger/ }).click();
  await expect(onboarding.getByText("2 of 3 chosen")).toBeVisible();
  await next.click();
  await onboarding.getByRole("button", { name: "Continue" }).click(); // rhythm

  // The last step is headed "Rule of prayer", with the rule's name under it.
  await expect(onboarding.getByRole("heading", { name: "Rule of prayer", exact: true })).toBeVisible();
  await expect(onboarding.getByText("Rule for honest return", { exact: true }).first()).toBeVisible();
  await onboarding.getByRole("radio", { name: /Preparing for confession/ }).click();
  await expect(onboarding.getByText(/pray Psalm 50, go through an examination of conscience/)).toBeVisible();
  await expect(onboarding.getByText("Also: Guarding against anger")).toBeVisible();
  await onboarding.getByRole("button", { name: "Save this rule" }).click();
  await expect(onboarding).toBeHidden();

  // Today shows the rule compactly; open it to see the whole rule.
  // The band on Today is also headed "Rule of prayer"; opening the rule adds the card's own heading inside it.
  const ruleBand = page.getByRole("region", { name: "Rule of prayer" });
  await expect(ruleBand.getByRole("heading", { name: "Rule of prayer", exact: true })).toHaveCount(1);
  await page.getByRole("button", { name: "Show rule" }).click();
  await expect(ruleBand.getByRole("heading", { name: "Rule of prayer", exact: true })).toHaveCount(2);
  await expect(page.getByText("Rule for honest return", { exact: true }).first()).toBeVisible();
  const changeVersion = page.getByRole("button", { name: /Change version \(Preparing for confession\)/ });
  await expect(changeVersion).toBeVisible();
  await expect(page.getByText("Also: Guarding against anger")).toBeVisible();

  await changeVersion.click();
  await page.getByRole("radio", { name: /After confession/ }).click();
  await expect(page.getByText(/keep any counsel your priest gave/)).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "Show rule" }).click();
  await expect(page.getByRole("button", { name: /Change version \(After confession\)/ })).toBeVisible();
});
