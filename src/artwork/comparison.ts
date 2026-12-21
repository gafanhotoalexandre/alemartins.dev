import { designs, sculpture, type Project } from "./geometry";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const root = document.documentElement;
export function showCover(cover: HTMLElement, id: Project) {
  cover.classList.remove("animate");
  if (!reduced.matches) cover.classList.add("animate");
  if (cover.querySelector(":scope > svg")) return;
  const svg = sculpture(id);
  cover.append(svg);
  const ribbons = Array.from(
    { length: 13 },
    (_, i) =>
      '<path d="M-20 ' +
      (195 + i * 8) +
      " C260 " +
      (450 - i * 4) +
      " 365 " +
      (30 + i * 9) +
      " 640 " +
      (180 + i * 10) +
      " S880 60 1030 " +
      (65 + i * 6) +
      '"/>',
  ).join("");
  cover.insertAdjacentHTML(
    "afterbegin",
    '<div class="wave" aria-hidden="true"><svg viewBox="0 0 1000 400" preserveAspectRatio="none" fill="none" stroke="currentColor">' +
      ribbons +
      "</svg></div>",
  );
  let frame: number;
  cover.addEventListener("pointermove", (e) => {
    if (
      reduced.matches ||
      e.pointerType === "touch" ||
      !root.classList.contains("retro")
    )
      return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const r = cover.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width,
        y = (e.clientY - r.top) / r.height;
      cover.style.setProperty("--mx", x * 100 + "%");
      cover.style.setProperty("--my", y * 100 + "%");
      svg.style.setProperty("--pitch", (0.5 - y) * 14 + "deg");
      svg.style.setProperty("--yaw", (x - 0.5) * 20 + "deg");
    });
  });
  cover.addEventListener("pointerleave", () => {
    cancelAnimationFrame(frame);
    ["--mx", "--my"].forEach((k) => cover.style.removeProperty(k));
    ["--pitch", "--yaw"].forEach((k) => svg.style.removeProperty(k));
  });
  reduced.addEventListener("change", () => {
    if (reduced.matches) {
      cancelAnimationFrame(frame);
      cover.classList.remove("animate");
      svg.style.removeProperty("--pitch");
      svg.style.removeProperty("--yaw");
      cover.style.removeProperty("--mx");
      cover.style.removeProperty("--my");
    }
  });
}
export function setupComparison(projects: HTMLElement[]) {
  const piece = document.querySelector<HTMLSelectElement>("#piece")!;
  const mix = document.querySelector<HTMLInputElement>("#mix")!;
  const proof = document.querySelector<HTMLElement>(".stage-proof")!;
  for (const project of projects)
    piece.add(
      new Option(project.querySelector("h2")!.textContent!.trim(), project.id),
    );
  function showProof() {
    const id = piece.value as Project;
    if (proof.dataset.art === id) return;
    proof.dataset.art = id;
    for (const side of ["today", "then"]) {
      const pane = proof.querySelector("." + side)!;
      pane.querySelector("svg")?.remove();
      pane.append(sculpture(id, side + "-"));
    }
    const { layers, description } = designs[id];
    document.querySelector("#count")!.textContent = layers + " camadas SVG";
    document.querySelector("#geometry")!.textContent =
      description +
      " Nas duas versões, o navegador desenha as mesmas " +
      layers +
      " camadas. O acabamento muda com as cores dos contornos e os gradientes.";
  }
  piece.addEventListener("change", showProof);
  function split() {
    proof.style.setProperty("--split", mix.value + "%");
    mix.setAttribute(
      "aria-valuetext",
      mix.value + "% atual, " + (100 - Number(mix.value)) + "% retrô",
    );
  }
  mix.addEventListener("input", split);
  split();
  return (previous: string) => {
    if (!proof.dataset.art) piece.value = previous;
    showProof();
    document.querySelector<HTMLElement>(".proof-controls")!.hidden = false;
  };
}
