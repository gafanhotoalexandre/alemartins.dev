import { differences } from "./model";
import { bindCopy } from "../contact";
export function paralelo(section: HTMLElement) {
  const before = { id: 42, plano: "básico", ativo: false, limite: 10 };
  const after = { ...before, plano: "pro", ativo: "false", limite: 50 };
  const diff = differences(before, after);
  const filter = section.querySelector("input")!;
  const next = section.querySelector<HTMLButtonElement>("#next")!;
  const md = section.querySelector("#markdown")!;
  let index = 0;
  function render() {
    const changes = filter.checked ? diff.filter((i) => i.structural) : diff;
    const current = changes[index];
    next.disabled = changes.length === 1;
    for (const [id, obj] of [
      ["before", before],
      ["after", after],
    ] as const) {
      const lines = JSON.stringify(obj, null, 2).split("\n");
      section.querySelector("#" + id)!.replaceChildren(
        ...lines.map((line, i) => {
          const span = document.createElement("span");
          span.textContent = line;
          if (Object.keys(obj)[i - 1] === current.key)
            span.className = "current";
          return span;
        }),
      );
    }
    section.querySelector("output")!.textContent =
      index +
      1 +
      " de " +
      changes.length +
      " · " +
      (current.structural ? "Tipo" : "Valor") +
      " · " +
      current.description;
    md.textContent =
      "# Diferenças\n\n" +
      diff
        .map(
          (i) =>
            "- " + (i.structural ? "Tipo" : "Valor") + " · " + i.description,
        )
        .join("\n");
    section.querySelector("#reportStatus")!.textContent = "";
  }
  filter.onchange = () => {
    index = 0;
    render();
  };
  next.onclick = () => {
    index = (index + 1) % diff.length;
    render();
  };
  bindCopy(
    "copyReport",
    "reportStatus",
    () => md.textContent!,
    "Relatório copiado.",
  );
  render();
}
