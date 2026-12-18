import { expect, test } from "./fixtures";
import { GUIDE_SAINTS, saintFeast } from "../src/lib/churchGuide";
import { browseSaints, librarySaintFor, saintLibrary } from "../src/lib/localSaintSearch";
import { readFileSync } from "node:fs";

// St Basil the Great and St John the Forerunner have pages with their own icons; the Forerunner's Synaxis and Nativity
// open his page. St Sergius and the Prophet Elijah stay name-day entries until the app has a prayer to them.
test.use({ serviceWorkers: "block" });

test("the two saints have pages, feasts and icons, and namesakes keep theirs", () => {
  const page = (slug: string) => GUIDE_SAINTS.find((saint) => saint.slug === slug)!;
  expect(saintFeast(page("basil-the-great"))).toEqual({ month: 1, day: 1 });
  expect(saintFeast(page("john-the-forerunner"))).toEqual({ month: 1, day: 7 });
  expect(saintFeast(page("basil-of-ostrog"))).toBeNull();
  expect(saintFeast(page("john-the-theologian"))).toEqual({ month: 9, day: 26 });
  expect(page("john-the-forerunner").source).toMatch(/^A Book of Prayers, Sts\. Cyril and Methodius Orthodox Church/);
  const credits = JSON.parse(readFileSync("public/icons/CREDITS-commons.json", "utf8")) as { saints: Record<string, { file: string }> };
  expect(credits.saints["basil-the-great"].file).toBe("saints/basil-the-great.webp");
  expect(credits.saints["john-the-forerunner"].file).toBe("saints/john-the-forerunner.webp");

  const library = saintLibrary();
  expect(library.find((saint) => saint.name === "Nativity of St. John the Baptist")?.slug).toBe("john-the-forerunner");
  expect(library.find((saint) => saint.name === "Dormition of the Theotokos")?.slug).toBeUndefined();
  expect(librarySaintFor("St. John the Baptist (Synaxis)")?.slug).toBe("john-the-forerunner");
  expect(librarySaintFor("Apostle John the Theologian")?.slug).toBe("john-the-theologian");

  const find = (query: string) => browseSaints({ query, month: null, calendar: "gregorian", year: 2026 });
  expect(find("Basil")[0].slug).toBe("basil-the-great");
  expect(find("Forerunner")[0].slug).toBe("john-the-forerunner");
  expect(find("John the Baptist")[0].slug).toBe("john-the-forerunner");
  expect(find("Sergius")[0].name).toBe("St. Sergius of Radonezh");
  expect(find("Elijah")[0].name).toBe("Prophet Elijah");

  // On the Old Calendar, January 1 falls on January 14 and the Nativity of the Forerunner on July 7.
  const old = (month: number) => browseSaints({ query: "", month, calendar: "julian", year: 2026 });
  expect(old(1).find((saint) => saint.slug === "basil-the-great")?.date?.getDate()).toBe(14);
  expect(old(7).find((saint) => saint.name === "Nativity of St. John the Baptist")?.date?.getDate()).toBe(7);
});

test("the Forerunner's page shows the parish book's prayer and names it", async ({ page }) => {
  await page.route(/orthocal\.info|bible-api\.com|bolls\.life/, (route) => route.fulfill({ status: 503, body: "" }));
  await page.goto("/saints/john-the-forerunner");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Prayer to Saint John the Forerunner");
  await expect(page.getByText(/^O Saint John the Baptist, preacher of repentance/)).toBeVisible();
  await expect(page.getByText(/From A Book of Prayers, Sts\. Cyril and Methodius Orthodox Church/)).toBeVisible();
  await expect(page.getByText(/January 7 on the New Calendar, January 20 on the Old Calendar/)).toBeVisible();

  await page.goto("/saints/basil-the-great");
  await expect(page.getByText("Holy Hierarch Basil, pray to God for us.")).toBeVisible();
  await expect(page.getByText(/January 1 on the New Calendar, January 14 on the Old Calendar/)).toBeVisible();
});

test("the saints list shows their icons in January", async ({ page }) => {
  await page.route(/orthocal\.info|bible-api\.com|bolls\.life/, (route) => route.fulfill({ status: 503, body: "" }));
  await page.goto("/saints");
  await page.getByRole("group", { name: "Month" }).getByRole("button", { name: "January" }).click();
  const basil = page.getByRole("link", { name: /Saint Basil the Great/ });
  await expect(basil).toHaveAttribute("href", "/saints/basil-the-great");
  await expect(basil.locator('img[src="/icons/saints/basil-the-great.webp"]')).toHaveCount(1);
  const synaxis = page.getByRole("link", { name: /John the Baptist \(Synaxis\)/ });
  await expect(synaxis).toHaveAttribute("href", "/saints/john-the-forerunner");
  await expect(synaxis.locator('img[src="/icons/saints/john-the-forerunner.webp"]')).toHaveCount(1);
});
