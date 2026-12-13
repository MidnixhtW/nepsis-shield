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
  // Every role keeps the same look; a role only tints the accent color.
  const html = page.locator("html");
  await onboarding.getByRole("button", { name: /^Military/ }).click();
  await expect(html).toHaveClass(/seasonal/);
  await expect(html).toHaveAttribute("data-role", "military");
  await onboarding.getByRole("button", { name: /EMS \/ medical/ }).click();
  await expect(html).toHaveClass(/seasonal/);
  await expect(html).toHaveAttribute("data-role", "ems");
  await onboarding.getByRole("button", { name: "Continue" }).click(); // calling and calendar (keep New Calendar)

  await onboarding.getByRole("button", { name: /Discipline in prayer/ }).click();
  // The rule takes shape on screen as choices are made.
  await expect(onboarding.getByLabel("Your rule so far")).toContainText("Rule for Steady Prayer");
  await onboarding.getByRole("button", { name: "Continue" }).click();

  await onboarding.getByRole("button", { name: /Two-minute rule/ }).click();
  await onboarding.getByRole("button", { name: "Continue" }).click();

  await expect(onboarding.getByText("Your daily prayer plan")).toBeVisible();
  await onboarding.getByRole("button", { name: "Seal this Daily Rule" }).click();

  await expect(page).toHaveURL(/\/today$/);
  await expect(onboarding).toBeHidden();
  // Today shows the rule compactly; open it to see the whole rule.
  await page.getByRole("button", { name: "Show rule" }).click();
  await expect(page.getByRole("heading", { name: "Daily prayer plan" })).toBeVisible();
  await expect(page.getByText("Rule for Steady Prayer", { exact: true })).toBeVisible();
});

test("a first visit in a hard moment can skip setup and go straight to Help", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.clear();
    sessionStorage.setItem("nepsis-shield:st-michael-intro-seen:historic-icon-v1", "true");
  });
  // "/" is the homepage for a first visit; the app itself opens on Today.
  await page.goto("/today");
  const onboarding = page.getByRole("dialog", { name: /Set up your daily rule/ });
  await onboarding.getByRole("button", { name: /Need a moment of quiet right now/ }).click();
  await expect(onboarding).toBeHidden();
  await expect(page).toHaveURL(/\/today$/);
  await expect(page.getByRole("dialog", { name: "Need help now?" })).toBeVisible();
});

test("from a public page, Back to app opens Today to look around, and setup is one tap away", async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("test:cleared")) {
      localStorage.clear();
      sessionStorage.setItem("test:cleared", "1");
    }
    sessionStorage.setItem("nepsis-shield:st-michael-intro-seen:historic-icon-v1", "true");
  });
  await page.goto("/about");
  // About's link back to the app reads "Today".
  await page.getByRole("link", { name: "Today", exact: true }).click();
  await expect(page).toHaveURL(/\/today$/);
  await expect(page.getByRole("dialog", { name: /Set up your daily rule/ })).toHaveCount(0);

  await page.getByRole("region", { name: "Set up your daily rule" }).getByRole("button", { name: "Set up", exact: true }).click();
  await expect(page.getByRole("dialog", { name: /Set up your daily rule/ })).toBeVisible();
});

test("Look around first closes setup for now and leaves a way back", async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("test:cleared")) {
      localStorage.clear();
      sessionStorage.setItem("test:cleared", "1");
    }
    sessionStorage.setItem("nepsis-shield:st-michael-intro-seen:historic-icon-v1", "true");
  });
  await page.goto("/today");
  const setup = page.getByRole("dialog", { name: /Set up your daily rule/ });
  await setup.getByRole("button", { name: "Look around first" }).click();
  await expect(setup).toHaveCount(0);
  // Still not set up, so a new visit to Today in this session stays open, and the inline setup card stays.
  await page.reload();
  await expect(setup).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Set up your daily rule" }).getByRole("button", { name: "Set up", exact: true })).toBeVisible();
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
  const onboarding = page.getByRole("dialog", { name: /Set up your daily rule/ });
  await onboarding.getByRole("button", { name: "Continue" }).click(); // welcome
  await onboarding.getByRole("radio", { name: /Melkite Greek Catholic/ }).click();
  await onboarding.getByRole("button", { name: "Continue" }).click();
  await expect(onboarding.getByRole("heading", { name: /calling/ })).toBeVisible();
  await expect(onboarding.getByText("Which calendar does your parish keep?")).toBeVisible();
  await expect(onboarding.getByRole("button", { name: /New Calendar, Pascha with Rome/ })).toBeVisible();
  await onboarding.getByRole("button", { name: "Begin later" }).click();
  await expect(onboarding).toBeHidden();
  await expect(page.getByRole("heading", { name: "How do you pray?" })).toHaveCount(0);
});
