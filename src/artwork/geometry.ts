export const designs = {
  duble: {
    layers: 44,
    description:
      "Desloquei os centros das elipses ao longo de uma senoide e variei a inclinação de cada uma.",
  },
  airlock: {
    layers: 44,
    description:
      "Diminuí o tamanho de cada quadrado enquanto girava o conjunto em 45 graus.",
  },
  paralelo: {
    layers: 41,
    description: "Girei as folhas em ângulos diferentes para abrir o leque.",
  },
  customershub: {
    layers: 41,
    description:
      "Desloquei as elipses em duas direções para sugerir uma pilha de discos.",
  },
  recortes: {
    layers: 41,
    description:
      "Girei molduras vazadas para que cada recorte revelasse parte da camada anterior.",
  },
};
export type Project = keyof typeof designs;
function shape(id: Project, t: number, i: number): string {
  if (id === "duble") {
    const x = 84 + t * 264,
      y = 208 + Math.sin(2 * Math.PI * t) * 65;
    return (
      '<ellipse cx="' +
      x +
      '" cy="' +
      y +
      '" rx="70" ry="136" transform="rotate(' +
      (32 - 64 * t) +
      " " +
      x +
      " " +
      y +
      ')" stroke="var(--paper)" stroke-width="1.5" fill="' +
      (i === 22 || i === 23 ? "#fff7e8" : "#17171c") +
      '"/>'
    );
  }
  if (id === "airlock") {
    const size = 182 - 128 * t;
    return (
      '<g transform="translate(' +
      (209 + 29 * t) +
      " " +
      (208 - 28 * t) +
      ") rotate(" +
      45 * t +
      ')"><rect x="' +
      -size +
      '" y="' +
      -size +
      '" width="' +
      size * 2 +
      '" height="' +
      size * 2 +
      '" rx="' +
      size * 0.36 +
      '" fill="' +
      (i === 34 ? "#ff612e" : "#16161b") +
      '" stroke="var(--paper)" stroke-width="1.5"/></g>'
    );
  }
  const accent = i === 26 || i === 27;
  const color = accent ? "#ff532c" : "#17171c";
  const config = {
    paralelo: {
      path: '<rect x="-133" y="-133" width="266" height="266" rx="17"/>',
      angle: -33 + 92 * t,
      scale: 0.52,
    },
    customershub: { path: '<ellipse rx="166" ry="73"/>', angle: -24, scale: 1 },
    recortes: {
      path: '<path fill-rule="evenodd" d="M-135 -115H135V115H-135Z M-75 -60V60H75V-60Z"/>',
      angle: 40 - 70 * t,
      scale: 0.62,
    },
  }[id];
  const transform =
    "translate(" +
    (247 - 65 * t) +
    " " +
    (105 + 200 * t) +
    ") rotate(" +
    config.angle +
    ") scale(1 " +
    config.scale +
    ")";
  return (
    '<g transform="' +
    transform +
    '" fill="' +
    color +
    '" stroke="var(--paper)" stroke-width="1.7">' +
    config.path +
    "</g>"
  );
}
export function sculpture(id: Project, prefix = "") {
  const key = prefix + id;
  const count = designs[id].layers;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 430 420");
  svg.setAttribute("aria-hidden", "true");
  // Apenas formas internas. Os dados das demonstrações nunca entram no SVG.
  svg.innerHTML = Array.from(
    { length: count },
    (_, i) => "<g>" + shape(id, i / (count - 1), i) + "</g>",
  ).join("");
  const layers = Array.from(svg.querySelectorAll<SVGGElement>(":scope > g"));
  layers.forEach((group, n) => {
    group.style.animationDelay = n * 4 + "ms";
    const paint = group.querySelector<SVGElement>("[fill]") || group;
    const bright = ["#fff7e8", "#ff612e", "#ff532c"].includes(
      paint.getAttribute("fill") ?? "",
    );
    paint.style.setProperty(
      "--finish",
      "url(#" + key + (bright ? "-hot" : "-metal") + ")",
    );
    paint.classList.add("surface");
  });
  // Gradientes locais evitam referências a um SVG oculto.
  const gradient = (name: string, colors: [number, string][]) =>
    '<linearGradient id="' +
    key +
    "-" +
    name +
    '" x1="0" x2="0.85" y1="0" y2="1">' +
    colors
      .map(([p, c]) => '<stop offset="' + p + '%" stop-color="' + c + '"/>')
      .join("") +
    "</linearGradient>";
  svg.insertAdjacentHTML(
    "afterbegin",
    "<defs>" +
      gradient("metal", [
        [0, "#061022"],
        [13, "var(--tone)"],
        [24, "white"],
        [29, "var(--tone)"],
        [45, "#0a1734"],
        [51, "#020817"],
        [65, "var(--mid)"],
        [82, "var(--tone)"],
        [95, "#101932"],
        [100, "white"],
      ]) +
      gradient("hot", [
        [0, "#ff7900"],
        [32, "#fff"],
        [52, "#ffe02a"],
        [95, "#ff4800"],
      ]) +
      gradient("edge", [
        [0, "#061020"],
        [26, "white"],
        [54, "var(--tone)"],
        [74, "#070927"],
        [100, "#b8f9ff"],
      ]) +
      "</defs>",
  );
  svg.style.setProperty("--edge", "url(#" + key + "-edge)");
  return svg;
}
