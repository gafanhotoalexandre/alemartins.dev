import { expect, test, type Page } from "@playwright/test";

const ids = [
  "duble",
  "airlock",
  "paralelo",
  "customershub",
  "recortes",
  "indice",
  "perfil",
];
const go = async (page: Page, id: string) => {
  await page
    .locator('aside a[href="#' + id + '"]')
    .first()
    .click();
  await expect(page.locator("#" + id)).toBeVisible();
};
test("sequência HTTP persiste ao navegar e trocar de época", async ({
  page,
}) => {
  await page.goto("/");
  await page.click('[data-jump="mode"]');
  await expect(page.locator("#mode")).toBeFocused();
  await page.click("#invoke");
  await page.click("#invoke");
  await expect(page.locator("#report")).toContainText("#2 · 503");
  await go(page, "indice");
  await page.click("#edition");
  await expect(page.locator("html")).toHaveClass("retro");
  await page.click("#resume");
  await page.click("#invoke");
  await expect(page.locator("#report")).toContainText("#3 · 200");
  await page.reload();
  await expect(page.locator("#theme")).toHaveAccessibleName(/Voltar pra Hoje/);
  await page.click("#theme");
  await expect(page.locator("html")).not.toHaveClass("retro");
  await page.selectOption("#mode", { index: 1 });
  await page.selectOption("#qty", "1");
  await page.click("#invoke");
  await expect(page.locator("#report")).toContainText("429 · Retry-After: 1 s");
  await page.waitForTimeout(1050);
  await page.click("#invoke");
  await expect(page.locator("#report")).toContainText("#2 · 200");
  await page.selectOption("#mode", { index: 2 });
  await page.selectOption("#qty", "1");
  await page.click("#invoke");
  await page.click("#cancelWait");
  await expect(page.locator("#report")).toContainText("cancelada");
  await page.click("#invoke");
  await expect(page.locator("#report")).toContainText("#2 · 200");
  await page.click("#invoke");
  await page.click("#restart");
  await page.waitForTimeout(1100);
  await expect(page.locator(".timeline span")).toHaveCount(0);
});
test("Airlock valida a identidade, restringe a ação e fecha o diálogo no histórico", async ({
  page,
}) => {
  await page.goto("/");
  await go(page, "airlock");
  const search = page.locator("#port");
  await search.fill("4200");
  await expect(page.locator("#stop")).toHaveCount(0);
  await search.fill("xxx");
  await expect(page.locator("#evidence")).toContainText("Nenhuma");
  await search.fill("loja");
  await page.click("#stop");
  await expect(page.locator("#cancel")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator("#stop")).toBeFocused();
  await page.click("#stop");
  await page.click("#replace");
  await page.click("#confirm");
  await expect(page.locator("#notice")).toContainText("cancelado");
  await expect(page.locator("#evidence")).toContainText("8133");
  await page.click("#stop");
  await page.click("#confirm");
  await expect(page.locator("#notice")).toContainText("8133 encerrado");
  await page.click("#restore");
  await page.click("#stop");
  await page.goBack();
  await expect(page.locator("dialog")).toBeHidden();
  await expect(page.locator("#invoke")).toBeVisible();
  await page.goForward();
  await expect(page.locator("#port")).toBeVisible();
  await expect(page.locator("dialog")).toBeHidden();
});
test("Paralelo filtra, copia o relatório e preserva a seleção", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (t: string) => {
          document.body.dataset.copied = t;
        },
      },
    }),
  );
  await page.goto("/#paralelo");
  await page.click("#next");
  await expect(page.locator("#status")).toContainText("2 de 3 · Tipo");
  await page.check("#structure");
  await page.click("#paralelo .interactive summary");
  await page.click("#copyReport");
  await expect(page.locator("body")).toHaveAttribute("data-copied", /ativo/);
  await expect(page.locator("body")).toHaveAttribute("data-copied", /limite/);
  await go(page, "duble");
  await page.click("#theme");
  await go(page, "paralelo");
  await expect(page.locator("#structure")).toBeChecked();
  await expect(page.locator("#status")).toContainText("1 de 1");
});
test("CustomersHub cadastra e consulta localmente, incluindo texto literal", async ({
  page,
}) => {
  await page.goto("/#customershub");
  const input = page.locator("form input");
  await input.fill("   ");
  await page.click("form button");
  await expect(page.locator("#clients button")).toHaveCount(2);
  await input.fill("<b>Ada</b>");
  await input.press("Enter");
  await expect(page.locator("#result")).toContainText("201");
  await page.click("#theme");
  await page.locator("#clients button").last().click();
  await expect(page.locator("#result")).toContainText("/api/Customer/3 → 200");
  await expect(page.locator("#clients b")).toHaveCount(0);
  await page.click("#reset");
  await expect(page.locator("#clients button")).toHaveCount(0);
});
test("recortes mantém o enquadramento, aceita arrasto e teclado", async ({
  page,
}) => {
  await page.goto("/#recortes");
  await page.locator("#recortes input").press("ArrowRight");
  await expect(page.locator("#scale")).toHaveText("116%");
  await page.click('[data-x="1"]');
  await expect(page.locator("#cropInfo")).not.toContainText("X 0 px");
  await page.click("#layout");
  await go(page, "airlock");
  await go(page, "recortes");
  await page.click("#theme");
  await expect(page.locator("#cropInfo")).toContainText("Modelo 2");
  await expect(page.locator("#cropInfo")).not.toContainText("X 0 px");
  await expect(page.locator("#scale")).toHaveText("116%");
  await page.click("#center");
  await page.locator(".frame").scrollIntoViewIfNeeded();
  const r = (await page.locator(".frame").boundingBox())!;
  await page.mouse.move(r.x + 20, r.y + 20);
  await page.mouse.down();
  await page.mouse.move(r.x + 50, r.y + 60, { steps: 3 });
  await page.mouse.up();
  await expect(page.locator("#cropInfo")).not.toContainText("X 0 px");
  await page.click("#center");
  await expect(page.locator("#cropInfo")).toContainText("X 0 px, Y 0 px");
});
test("comparador, atalhos antigos e navegação por teclado", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#stage")).toBeFocused();
  await go(page, "indice");
  await page.selectOption("#piece", "airlock");
  await page.locator("#mix").press("ArrowRight");
  await page.click("#edition");
  await expect(page.locator("#mix")).toHaveValue("51");
  await page.click("#edition");
  await expect(page.locator("#piece")).toHaveValue("airlock");
  for (const id of ["sobre", "experiencia", "stack", "contato"]) {
    await page.goto("/#" + id);
    await expect(page.locator("#" + id)).toBeVisible();
  }
  await expect(page.locator("#stack")).toHaveAttribute("open", "");
  await page.goto("/#invalido");
  await expect(page).toHaveURL(/#duble$/);
});
test("armazenamento bloqueado, falha da cópia e navegador sem transição", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw Error("bloqueado");
      },
    });
    Object.defineProperty(document, "startViewTransition", {
      value: undefined,
    });
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async () => {
          throw Error("bloqueado");
        },
      },
    });
  });
  await page.goto("/");
  await page.click("#theme");
  await expect(page.locator("html")).toHaveClass("retro");
  await page.click('header [href="#contato"]');
  await page.click("#copyEmail");
  await expect(page.locator("#copyStatus")).toContainText("manualmente");
});
test("contato usa o endereço do link, com retorno acessível", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (t: string) => {
          document.body.dataset.copy = t;
        },
      },
    }),
  );
  await page.goto("/#contato");
  await page.click("#copyEmail");
  await expect(page.locator("#copyStatus")).toHaveText("E-mail copiado.");
  await expect(page.locator("body")).toHaveAttribute(
    "data-copy",
    (await page.locator("#emailLink").getAttribute("href"))!.slice(7),
  );
});
test("metadados, conteúdo, recursos e links", async ({ page, request }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (!r.ok()) errors.push(r.url());
  });
  await page.goto("/");
  await expect(page).toHaveTitle(/Alexandre Martins.+C#\/\.NET e Angular/);
  await expect(page.locator("h1")).toHaveCount(1);
  expect(await (await request.get("/")).text()).not.toMatch(
    /@tailwindcss|fonts\.googleapis|fonts\.gstatic/,
  );
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
    "href",
    "https://alemartins.dev.br/",
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "https://alemartins.dev.br/social-card.png",
  );
  for (const path of [
    "/robots.txt",
    "/sitemap.xml",
    "/favicon.svg",
    "/social-card.png",
  ])
    expect((await request.get(path)).ok()).toBeTruthy();
  await expect(page.locator("nav a")).toHaveCount(5);
  await expect(page.locator('.cover a[href*="github.com"]')).toHaveCount(5);
  await expect(
    page.locator('#duble a:not([href*="github.com"]),a[href$=".pdf"]'),
  ).toHaveCount(0);
  for (const id of ids) await go(page, id);
  expect(
    await page.evaluate(() =>
      [...document.images].every((i) => i.naturalWidth > 0),
    ),
  ).toBeTruthy();
  expect(
    await page.evaluate(() => {
      const ids = [...document.querySelectorAll("[id]")].map((i) => i.id);
      return ids.length - new Set(ids).size;
    }),
  ).toBe(0);
  expect(errors).toEqual([]);
});
test.describe("sem scripts", () => {
  test.use({ javaScriptEnabled: false });
  test("navegação e conteúdo principal permanecem disponíveis", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("section:visible")).toHaveCount(7);
    await page.click("#airlock .demo > details summary");
    await expect(page.locator(".requires-demo:visible")).toHaveCount(0);
    await expect(page.locator("#airlock details a")).toBeVisible();
    await expect(page.locator("button:visible")).toHaveCount(0);
    await page.click('[href="#airlock"]');
    await expect(page.locator("#title-airlock")).toBeInViewport();
    await page.click('header [href="#contato"]');
    await expect(page.locator("#emailLink")).toBeInViewport();
  });
});
test("transição de época nos dois sentidos", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.click("#invoke");
  await page.click("#theme");
  await expect(page.locator("html")).toHaveClass("retro");
  await page.waitForTimeout(800);
  await page.click("#theme");
  await expect(page.locator("html")).not.toHaveClass("retro");
  await page.waitForTimeout(800);
  await expect(page.locator("#report")).toContainText("#1 · 503");
  expect(errors).toEqual([]);
});
test("refluxo nas duas edições e em todas as telas", async ({ page }) => {
  test.setTimeout(90000);
  await page.goto("/");
  for (const width of [320, 375, 390, 768, 1024, 1366, 1440, 1920]) {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 900 });
    for (const era of ["hoje", "2003"]) {
      if (
        (await page
          .locator("html")
          .evaluate((el) => el.classList.contains("retro"))) !==
        (era === "2003")
      )
        await page.click("#theme");
      for (const id of ids) {
        const overflow = await page.evaluate((id) => {
          document
            .querySelector<HTMLAnchorElement>('aside a[href="#' + id + '"]')!
            .click();
          return [
            ...document.querySelectorAll(
              "body,aside,header,#stage,.controls,.demo,.workshop,.inspector,.diff pre,nav",
            ),
          ]
            .filter(
              (el) => el.clientWidth && el.scrollWidth - el.clientWidth > 2,
            )
            .map((el) => el.className || el.tagName);
        }, id);
        expect(overflow, era + " " + width + " " + id).toEqual([]);
      }
    }
  }
});
test("o link para 2003 funciona sem preferência salva, com movimento reduzido", async ({
  page,
}) => {
  await page.goto("/?edicao=2003#airlock");
  await expect(page.locator("html")).toHaveClass("retro");
  await expect(page.locator("#title-airlock")).toBeVisible();
  await page.evaluate(() => {
    document.startViewTransition = () => {
      document.body.dataset.unexpected = "true";
      throw Error();
    };
  });
  await page.click("#theme");
  await expect(page.locator("body")).not.toHaveAttribute(
    "data-unexpected",
    "true",
  );
  await expect(page).toHaveURL(/edicao=hoje#airlock$/);
  await page.reload();
  await expect(page.locator("html")).not.toHaveClass("retro");
});
test("o planeta responde ao teclado e aceita Escape", async ({ page }) => {
  await page.goto("/");
  await page.locator("#theme").focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(page.locator("#theme")).toBeFocused();
  await expect(page.locator(".hint")).toHaveCSS("opacity", "1");
  await page.keyboard.press("Escape");
  await expect(page.locator(".hint")).toHaveCSS("opacity", "0");
  await page.keyboard.press("Enter");
  await expect(page.locator("#theme")).toHaveAccessibleName(/Voltar pra Hoje/);
});
test("a faixa da assinatura mantém sua altura enquanto o módulo carrega", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // Sem aguardar document.fonts.ready enquanto o módulo bloqueia o evento load.
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/*.js", async (route) => {
    await gate;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  await page.waitForSelector("h1");
  await expect(page.locator("#theme")).toBeHidden();
  const top = await page
    .locator("main")
    .evaluate((el) => el.getBoundingClientRect().top);
  release();
  await page.waitForSelector("#theme");
  expect(
    await page.locator("main").evaluate((el) => el.getBoundingClientRect().top),
  ).toBeCloseTo(top, 0);
});
test("a capa de 2003 permanece no lugar com o módulo atrasado", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1350, height: 940 });
  await page.addInitScript(() => {
    if (!PerformanceObserver.supportedEntryTypes.includes("layout-shift"))
      return;
    let shift = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        shift += (entry as PerformanceEntry & { value: number }).value;
      }
      document.documentElement.dataset.shift = String(shift);
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.route("**/*.js", async (route) => {
    await page.waitForTimeout(650);
    await route.continue();
  });
  for (const id of ["duble", "airlock"]) {
    await page.goto("about:blank");
    await page.goto("/?edicao=2003#" + id, { waitUntil: "commit" });
    await expect(page.locator(".starting section:visible")).toHaveAttribute(
      "id",
      id,
    );
    const demo = page.locator("#" + id + " .demo");
    const top = () =>
      demo.evaluate((el) => el.getBoundingClientRect().top + scrollY);
    const before = await top();
    await expect(page.locator("body")).toHaveClass("starting");
    await page.waitForLoadState("load");
    await expect(page.locator("#theme")).toBeVisible();
    expect(Math.abs((await top()) - before)).toBeLessThan(2);
    await page.waitForTimeout(150);
    const shift = await page.locator("html").getAttribute("data-shift");
    if (shift !== null) expect(Number(shift)).toBeLessThan(0.05);
  }
});

test("Voltar e Avançar restauram seção e edição sem gravar outra preferência", async ({
  page,
}) => {
  await page.goto("/?edicao=hoje#duble");
  await page.click("#invoke");
  await go(page, "airlock");
  await page.click("#theme");
  await page.click("#stop");
  await page.goBack();
  await expect(page).toHaveURL(/edicao=hoje#duble$/);
  await expect(page.locator("dialog")).not.toHaveAttribute("open", "");
  await expect(page.locator("#title-duble")).toBeFocused();
  await expect(page.locator("#report")).toContainText("#1 · 503");
  await expect(page.locator("#theme")).toHaveAccessibleName(/E se fosse 2003/);
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
    "content",
    "#141419",
  );
  expect(await page.evaluate(() => localStorage.getItem("indice-orbita"))).toBe(
    "retro",
  );
  await page.goForward();
  await expect(page.locator("#title-airlock")).toBeFocused();
  await expect(page.locator("html")).toHaveClass("retro");
  await expect(page.locator("nav [aria-current]")).toHaveAttribute(
    "href",
    "#airlock",
  );
  await expect(page).toHaveTitle(/^Airlock/);
  await expect(page.locator("dialog")).toBeHidden();
});

test("o fechamento do diálogo pertence à instância confirmada", async ({
  page,
}) => {
  await page.goto("/#airlock");
  await page.click("#stop");
  // Reabrir no mesmo ciclo evita depender da velocidade de dois Enter.
  await page.evaluate(() => {
    document.getElementById("confirm")!.click();
    document.getElementById("stop")!.click();
  });
  await expect(page.locator("#notice")).toContainText("8132 encerrado");
  await expect(page.locator("dialog")).toBeHidden();
  await expect(page.locator("#ports button")).toHaveCount(3);
  await page.click("#stop");
  await expect(page.locator("#target")).toContainText("8540");
  await page.keyboard.press("Escape");
  await expect(page.locator("#stop")).toBeFocused();
  await page.hover("#theme");
  await expect(page.locator(".hint")).toHaveCSS("opacity", "1");
});

test("espera única continua em outra tela e uma troca de cenário cancela o relógio", async ({
  page,
}) => {
  await page.goto("/");
  await page.selectOption("#mode", { index: 2 });
  await page.selectOption("#qty", "1");
  await page.click("#invoke");
  await page.locator("#invoke").evaluate((el: HTMLButtonElement) => el.click());
  await go(page, "airlock");
  await page.click("#theme");
  await expect(page.locator("#report")).toContainText("#1 · 200");
  await go(page, "duble");
  await expect(page.locator(".timeline span")).toHaveCount(1);
  await page.click("#invoke");
  await page.selectOption("#mode", { index: 0 });
  await page.waitForTimeout(1100);
  await expect(page.locator("#report")).toContainText("2 × 503");
  await expect(page.locator(".timeline span")).toHaveCount(0);
});

test("a mudança para movimento reduzido interrompe a transição e libera o planeta", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?edicao=hoje#airlock");
  await page.click("#theme");
  await expect(page.locator("html")).toHaveClass("retro");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(() => !document.getAnimations().length);
  await page.click("#theme");
  await expect(page).toHaveURL(/edicao=hoje#airlock$/);
  await expect(page.locator("html")).not.toHaveClass("retro");
});

test("se o módulo falhar, as sete seções voltam a ficar acessíveis", async ({
  page,
}) => {
  await page.route("**/*.js", (route) => route.abort());
  await page.goto("/?edicao=2003#airlock");
  await expect(page.locator("#stage > section:visible")).toHaveCount(7);
  await expect(page.locator("button:visible")).toHaveCount(0);
  await page.click('header [href="#contato"]');
  await expect(page.locator("#emailLink")).toBeInViewport();
});

test.describe("refluxo equivalente a 200% em 1440 px", () => {
  test.use({ viewport: { width: 720, height: 450 }, deviceScaleFactor: 2 });
  test("índice e contato permanecem acessíveis", async ({ page }) => {
    await page.goto("/");
    for (const era of ["hoje", "2003"]) {
      if (era === "2003") await page.click("#theme");
      await page.click('header [href="#contato"]');
      await expect(page.locator("#emailLink")).toBeInViewport();
      expect(
        await page
          .locator("#emailLink")
          .evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
      ).toBeTruthy();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(720);
    }
  });
});
