import { defineConfig } from "vite";

// A ordem e os nomes vêm do HTML mesmo sem JavaScript no navegador.
export default defineConfig({
  plugins: [
    {
      name: "project-index",
      transformIndexHtml: {
        order: "pre",
        handler(html) {
          const projects = Array.from(
            html.matchAll(
              /<div class="cover">\s*<small\s*>[\s\S]*?<h2\s+id="title-([\w-]+)"[^>]*>([\s\S]*?)<\/h2>/g,
            ),
          );
          const pad = (n: number) => String(n).padStart(2, "0");
          const links = projects.map(
            ([, id, name], i) =>
              `<a href="#${id}"><i>${pad(i + 1)}</i>${name.replace(/<wbr\s*\/?>/g, "").trim()}</a>`,
          );
          let index = 0;
          const output = html
            .replace("<!-- project-links -->", links.join("\n"))
            .replaceAll(
              "<!-- ordinal -->",
              () => pad(++index) + " / " + pad(projects.length),
            );
          if (
            !index ||
            index !== projects.length ||
            new Set(projects.map((p) => p[1])).size !== index
          )
            throw new Error("Confira os identificadores e as capas do índice.");
          return output;
        },
      },
    },
  ],
});
