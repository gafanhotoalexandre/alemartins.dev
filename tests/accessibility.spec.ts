import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const ids = [
  "duble",
  "airlock",
  "paralelo",
  "customershub",
  "recortes",
  "indice",
  "perfil",
];
test("diálogo de confirmação antes e depois da troca de processo", async ({
  page,
}) => {
  await page.goto("/#airlock");
  await page.click("#stop");
  for (const replaced of [false, true]) {
    if (replaced) await page.click("#replace");
    const results = await new AxeBuilder({ page }).include("dialog").analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  }
});
for (const width of [390, 1440])
  test(
    "axe nas sete telas em ambas as edições · " + width,
    async ({ page }) => {
      test.setTimeout(120000);
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      for (const era of ["hoje", "2003"]) {
        if (era === "2003") await page.click("#theme");
        for (const id of ids) {
          await page
            .locator('aside a[href="#' + id + '"]')
            .first()
            .click();
          await expect(page.locator("#" + id)).toBeVisible();
          await page
            .locator("section:visible details")
            .evaluateAll((nodes) =>
              nodes.forEach((el) => el.setAttribute("open", "")),
            );
          const results = await new AxeBuilder({ page }).analyze();
          expect
            .soft(
              results.violations.map((v) => [
                v.id,
                v.nodes.map((n) => n.target),
              ]),
              era + " " + id,
            )
            .toEqual([]);
        }
      }
    },
  );
