export function setupEdition() {
  const root = document.documentElement;
  const planet = document.querySelector<HTMLButtonElement>("#theme")!;
  const edition = document.querySelector<HTMLButtonElement>("#edition")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function sync() {
    const retro = root.classList.contains("retro");
    edition.textContent = retro
      ? "Voltar pra Hoje"
      : "Ver o site com a cara de 2003";
    planet.setAttribute(
      "aria-label",
      retro
        ? "Voltar pra Hoje — abrir a edição atual"
        : "E se fosse 2003? Abrir a edição retrô",
    );
    document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    )!.content = retro ? "#06102a" : "#141419";
  }
  sync();
  planet.hidden = false;
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && planet.matches(":hover, :focus-visible"))
      planet.classList.add("quiet");
  });
  for (const event of ["pointerleave", "blur"])
    planet.addEventListener(event, () => planet.classList.remove("quiet"));
  let active: ViewTransition | undefined;
  let revision = 0;
  reduced.addEventListener("change", () => {
    if (reduced.matches) active?.skipTransition();
  });
  async function change(button: HTMLButtonElement) {
    if (active) return;
    if (button === planet) planet.classList.add("quiet");
    const request = ++revision;
    const rect = button.getBoundingClientRect();
    const retro = !root.classList.contains("retro");
    const apply = () => {
      if (request !== revision) return;
      root.classList.toggle("retro", retro);
      sync();
      const url = new URL(location.href);
      if (url.searchParams.has("edicao")) {
        url.searchParams.set("edicao", retro ? "2003" : "hoje");
        history.replaceState(null, "", url);
      }
      if (button === edition)
        window.scrollBy(0, button.getBoundingClientRect().top - rect.top);
      try {
        localStorage.setItem("indice-orbita", retro ? "retro" : "original");
      } catch {
        /* preferência apenas nesta visita */
      }
    };
    if (
      reduced.matches ||
      !document.startViewTransition ||
      !CSS.supports("clip-path", "circle(1px at 0 0)")
    ) {
      apply();
      return;
    }
    const x = rect.left + rect.width / 2,
      y = rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y),
    );
    const circle = (r: number) =>
      "circle(" + r + "px at " + x + "px " + y + "px)";
    try {
      active = document.startViewTransition(apply);
      await active.ready;
      if (!reduced.matches)
        root.animate(
          { clipPath: [circle(0), circle(radius)] },
          {
            duration: 540,
            easing: "cubic-bezier(.38,0,.18,1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
    } catch {
      if (active) active.skipTransition();
      else apply();
    } finally {
      await active?.finished.catch(() => {
        if (root.classList.contains("retro") !== retro) apply();
      });
      active = undefined;
    }
  }
  for (const button of [planet, edition]) button.onclick = () => change(button);

  return function restoreEdition() {
    // Uma transição interrompida ainda pode executar seu callback.
    revision++;
    active?.skipTransition();
    const value = new URLSearchParams(location.search).get("edicao");
    if (value === "hoje" || value === "2003") {
      root.classList.toggle("retro", value === "2003");
      sync();
    }
  };
}
