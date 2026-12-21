import { setupComparison, showCover } from "./artwork/comparison";
import type { Project } from "./artwork/geometry";

export function setupNavigation(restoreEdition: () => void) {
  const sections = Array.from(
    document.querySelectorAll<HTMLElement>("#stage > section"),
  );
  const projects = sections.filter((s) => s.querySelector(".cover"));
  const compare = setupComparison(projects);
  let last = projects[0];
  const first = last.id;
  const originalTitle = document.title;
  const links =
    document.querySelectorAll<HTMLAnchorElement>('aside a[href^="#"]');
  const profileAnchors = ["sobre", "experiencia", "stack", "contato"];
  const stage = document.querySelector<HTMLElement>("#stage")!;
  const dialog = document.querySelector("dialog")!;
  const pad = (n: number) => String(n).padStart(2, "0");
  function render(initial = false) {
    let key = location.hash.slice(1);
    if (key === "conteudo" && !initial) {
      stage.focus();
      return;
    }
    const profile = profileAnchors.includes(key);
    let current = sections.find((s) => s.id === (profile ? "perfil" : key));
    if (!current) {
      current = projects[0];
      if (key && !["inicio", "projetos", "conteudo"].includes(key)) {
        history.replaceState(null, "", "#" + first);
        key = first;
      }
    }
    if (dialog.open && !current.contains(dialog)) dialog.close();
    for (const s of sections) s.hidden = s !== current;
    for (const link of links) {
      if (link.hash === "#" + current.id)
        link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    const number = projects.indexOf(current);
    const title = current.querySelector("h2")!;
    document.querySelector("#track")!.textContent =
      current.id === "indice"
        ? "Bastidores"
        : current.id === "perfil"
          ? "Perfil"
          : "Projeto " + pad(number + 1) + " / " + pad(projects.length);
    if (number >= 0) {
      last = current;
      showCover(
        current.querySelector<HTMLElement>(".cover")!,
        current.id as Project,
      );
    } else if (current.id === "indice") compare(last.id);
    for (const link of document.querySelectorAll<HTMLAnchorElement>(
      "#back,#resume",
    ))
      link.href = "#" + last.id;
    document.querySelector("#resume")!.textContent =
      "← Voltar para " + last.querySelector("h2")!.textContent!.trim();
    document.title =
      current.id === "perfil" || current.id === first
        ? originalTitle
        : title.textContent!.trim() + " — Alexandre Martins | C# e .NET";
    let target: HTMLElement = title;
    if (key === "stack") {
      const details = document.querySelector<HTMLDetailsElement>("#stack")!;
      details.open = true;
      target = details.querySelector("summary")!;
    } else if (key === "experiencia" || key === "contato")
      target = document.getElementById(key)!;
    if (!initial) target.focus({ preventScroll: true });
    if (profile && key !== "sobre") target.scrollIntoView({ block: "start" });
    else if (
      !initial &&
      matchMedia("(max-width:900px)").matches &&
      !["inicio", "projetos"].includes(key)
    )
      stage.scrollIntoView();
    else window.scrollTo(0, 0);
  }
  document.querySelector<HTMLAnchorElement>(".skip")!.onclick = (e) => {
    e.preventDefault();
    stage.focus();
    stage.scrollIntoView();
  };
  for (const link of document.querySelectorAll<HTMLAnchorElement>(
    'a[href^="#"]:not(.skip)',
  )) {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      render();
    });
  }
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  // A travessia pode mudar a query e o fragmento sem emitir hashchange.
  window.addEventListener("popstate", () => {
    restoreEdition();
    render();
  });
  render(true);
  document.body.classList.add("enhanced");
}
