import { expect, test } from "./fixtures";

// Red is for the one main action. On Sleep that is the timer's Start.
test("Sleep fills only Start with the action red, and names the timer length choice", async ({ page }) => {
  await page.goto("/pray?tab=sleep");
  await expect(page.getByRole("button", { name: "Start" })).toBeVisible();
  const action = await page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = "hsl(var(--action))";
    document.body.append(probe);
    const colour = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return colour;
  });
  const red = await page.locator("main button, main [role='radio']").evaluateAll(
    (controls, colour) =>
      controls
        .filter((control) => getComputedStyle(control).backgroundColor === colour)
        .map((control) => control.textContent?.trim()),
    action,
  );
  expect(red).toEqual(["Start"]);
  await expect(page.getByRole("group", { name: "Timer length" }).getByRole("radio", { name: "5 min" })).toBeVisible();
});

test("the night prayer's picture is not blown up past its own width", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pray?tab=daily&begin=night");
  const art = page.locator("img[src*='lamentation'], img[src*='/icons/tiles/']").last();
  await expect(art).toBeVisible();
  const width = await art.evaluate((img) => img.getBoundingClientRect().width);
  expect(width).toBeLessThanOrEqual(420);
});
