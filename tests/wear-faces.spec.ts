import { expect, test } from "./fixtures";

test.describe("Wear OS watch faces on the Download page", () => {
  test("shows both faces with previews and download links", async ({ page }) => {
    await page.goto("/download");

    const card = page.locator("#watch-faces");
    await expect(card.getByRole("heading", { name: "Watch faces" })).toBeVisible();

    for (const [name, file] of [
      ["St Michael", "nepsis-st-michael.apk"],
      ["Orthodox Digital", "nepsis-orthodox-digital.apk"],
    ] as const) {
      await expect(card.getByRole("heading", { name })).toBeVisible();
      const link = card.getByRole("link", { name: `Download ${name}` });
      await expect(link).toHaveAttribute("href", new RegExp(`/releases/download/wear-faces-latest/${file}$`));
    }

    const previews = card.getByRole("img", { name: /watch face/ });
    await expect(previews).toHaveCount(2);
    for (const img of await previews.all()) {
      await expect(img).toHaveAttribute("alt", /watch face/);
      await expect(img).toHaveAttribute("src", /^\/watch-faces\/.+\.png$/);
    }

    await expect(card.getByText("adb install", { exact: false })).toBeVisible();
  });
});
