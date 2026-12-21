import { chromium } from "@playwright/test";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: "reduce",
  });
  await page.goto("http://127.0.0.1:4183/");
  await page.waitForSelector("#duble .cover > svg");
  await page.evaluate(() => {
    const art = document.querySelector("#duble .cover > svg");
    const brand = document.querySelector(".brand");
    const name = document.querySelector("h1");
    const block = document.createElement("div");
    block.className = "cover";
    const role = document.createElement("p");
    role.textContent = "C# / .NET e Angular";
    block.append(name, role, art);
    document.body.replaceChildren(brand, block);
  });
  await page.addStyleTag({
    content: `
 body{width:100%;padding:48px 56px}
 .brand{font-size:38px;display:block;font-weight:bold;margin-bottom:28px}
 .cover{--paper:#ffa28c;padding:48px;height:448px;display:flex;flex-direction:column;justify-content:center}
 h1{color:var(--ink);font-size:98px;max-width:54%;letter-spacing:-.075em;line-height:.98}
 .cover p{font-size:32px;font-weight:bold;margin:30px 0 0}
 .cover>svg{width:51%}
 `,
  });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "public/social-card.png" });
} finally {
  await browser.close();
}
