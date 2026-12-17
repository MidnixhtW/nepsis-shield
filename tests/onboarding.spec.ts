import { expect, test } from "@playwright/test";

test("create a personalized daily rule during onboarding", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.clear();
    sessionStorage.setItem("nepsis-shield:st-michael-intro-seen:historic-icon-v1", "true");
  });
  await page.goto("/today");

  const onboarding = page.getByRole("dialog");
  await expect(onboarding.getByRole("heading", {
    name: "A small rule of prayer you can keep",
  })).toBeVisible();

  await onboarding.getByRole("button", { name: "Continue" }).click(); // welcome
  // How do you pray: nothing is chosen until the person answers.
  await expect(onboarding.getByRole("heading", { name: "How do you pray?" })).toBeVisible();
  await expect(onboarding.getByRole("radio", { checked: true })).toHaveCount(0);
  await onboarding.getByRole("radio", { name: /^Orthodox/ }).click();
  await expect(onboarding.getByRole("radio", { name: /^Orthodox/ })).toHaveAttribute("aria-checked", "true");
  await onboarding.getByRole("button", { name: "Continue" }).click();
  // The calendar has its own step, with New Calendar chosen.
  await expect(onboarding.getByRole("heading", { name: "Which calendar does your parish keep?" })).toBeVisible();
  await expect(onboarding.getByRole("radio", { name: /^New Calendar/ })).toHaveAttribute("aria-checked", "true");
  await onboarding.getByRole("button", { name: "Continue" }).click();
  // Every role keeps the same look; a role only tints the accent color.
  const html = page.locator("html");
  await onboarding.getByRole("radio", { name: /^Military/ }).click();
  await expect(html).toHaveClass(/seasonal/);
  await expect(html).toHaveAttribute("data-role", "military");
  await onboarding.getByRole("radio", { name: /EMS \/ medical/ }).click();
  await expect(onboarding.getByRole("radio", { name: /EMS \/ medical/ })).toHaveAttribute("aria-checked", "true");
  await expect(html).toHaveClass(/seasonal/);
  await expect(html).toHaveAttribute("data-role", "ems");
  await onboarding.getByRole("button", { name: "Continue" }).click(); // calling

  // The theme applies as it is picked, behind the dialog.
  await expect(onboarding.getByRole("heading", { name: "How should it look?" })).toBeVisible();
  await expect(onboarding.getByText("Step 5 of 8.", { exact: false })).toBeVisible();
  await expect(onboarding.getByRole("radio", { name: /^Follow the Church year/ })).toHaveAttribute("aria-checked", "true");
  await onboarding.getByRole("radio", { name: /^Vigil/ }).click();
  await expect(html).toHaveClass(/\bvigil\b/);
  await expect(onboarding.getByRole("radio", { name: /^Vigil/ })).toHaveAttribute("aria-checked", "true");
  await onboarding.getByRole("button", { name: "Continue" }).click();

  await onboarding.getByRole("button", { name: /Morning and evening prayers/ }).click();
  // The rule takes shape on screen as choices are made.
  await expect(onboarding.getByLabel("Rule so far")).toContainText("Rule for daily prayer");
  await onboarding.getByRole("button", { name: "Continue" }).click();

  await onboarding.getByRole("radio", { name: /Two minutes, three times a day/ }).click();
  await onboarding.getByRole("button", { name: "Continue" }).click();

  await expect(onboarding.getByText("Rule of prayer", { exact: true })).toBeVisible();
  await onboarding.getByRole("button", { name: "Save this rule" }).click();

  await expect(page).toHaveURL(/\/today$/);
  await expect(onboarding).toBeHidden();
  // Today shows the rule compactly; open it to see the whole rule.
  await page.getByRole("button", { name: "Show rule" }).click();
  await expect(page.getByRole("button", { name: /^Change version/ })).toBeVisible();
  await expect(page.getByText("Rule for daily prayer", { exact: true })).toBeVisible();
});

test("skipping setup stays on Today and leaves a way back to setup", async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("test:cleared")) {
      localStorage.clear();
      sessionStorage.setItem("test:cleared", "1");
    }
    sessionStorage.setItem("nepsis-shield:st-michael-intro-seen:historic-icon-v1", "true");
  });
  await page.clock.setFixedTime(new Date(2026, 9, 1, 8, 0));
  await page.goto("/today");
  const setup = page.getByRole("dialog");
  await setup.getByRole("button", { name: "Skip for now" }).click();
  await expect(setup).toHaveCount(0);
  await expect(page).toHaveURL(/\/today$/);
  // Still not set up, so Today stays open for the rest of this visit and the inline setup card waits there.
  await page.goto("/today");
  await expect(setup).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Set up a rule of prayer" }).getByRole("button", { name: "Set up", exact: true })).toBeVisible();
});

test("from a public page, Open the app opens Today to look around, and setup is one tap away", async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("test:cleared")) {
      localStorage.clear();
      sessionStorage.setItem("test:cleared", "1");
    }
    sessionStorage.setItem("nepsis-shield:st-michael-intro-seen:historic-icon-v1", "true");
  });
  await page.goto("/about");
  await page.getByRole("link", { name: "Open the app", exact: true }).click();
  await expect(page).toHaveURL(/\/today$/);
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await page.getByRole("region", { name: "Set up a rule of prayer" }).getByRole("button", { name: "Set up", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("a Melkite picks their church in setup, sees the calendar question with Pascha with Rome and is not asked again on Today", async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("test:cleared")) {
      localStorage.clear();
      sessionStorage.setItem("test:cleared", "1");
    }
    sessionStorage.setItem("nepsis-shield:st-michael-intro-seen:historic-icon-v1", "true");
  });
  await page.goto("/today");
  const onboarding = page.getByRole("dialog");
  await onboarding.getByRole("button", { name: "Continue" }).click(); // welcome
  await onboarding.getByRole("radio", { name: /Melkite Greek Catholic/ }).click();
  await onboarding.getByRole("button", { name: "Continue" }).click();
  await expect(onboarding.getByRole("heading", { name: "Which calendar does your parish keep?" })).toBeVisible();
  await expect(onboarding.getByRole("radio", { name: /New Calendar, Pascha with Rome/ })).toBeVisible();
  await onboarding.getByRole("button", { name: "Skip for now" }).click();
  await expect(onboarding).toBeHidden();
  await expect(page.getByRole("heading", { name: "How do you pray?" })).toHaveCount(0);
});
