import { setupNavigation } from "./navigation";
import { setupEdition } from "./edition";
import { bindCopy } from "./contact";
import { duble } from "./demos/duble";
import { airlock } from "./demos/airlock";
import { paralelo } from "./demos/paralelo";
import { customershub } from "./demos/customershub";
import { recortes } from "./demos/recortes";
import type { Project } from "./artwork/geometry";

const restoreEdition = setupEdition();
setupNavigation(restoreEdition);
const demos: Record<Project, (section: HTMLElement) => void> = {
  duble,
  airlock,
  paralelo,
  customershub,
  recortes,
};
for (const [id, setup] of Object.entries(demos)) {
  const section = document.getElementById(id)!;
  try {
    setup(section);
    section.querySelector<HTMLElement>(".interactive")!.hidden = false;
    const jump = section.querySelector<HTMLButtonElement>("[data-jump]");
    if (jump) {
      jump.onclick = () => {
        const field = document.getElementById(jump.dataset.jump!)!;
        field.focus({ preventScroll: true });
        field.scrollIntoView({ block: "center" });
      };
      jump.hidden = false;
    }
  } catch (error) {
    console.error("Falha na demonstração", id, error);
  }
}
const mail = document.querySelector<HTMLAnchorElement>("#emailLink")!;
bindCopy(
  "copyEmail",
  "copyStatus",
  () => decodeURIComponent(mail.href.slice("mailto:".length).split("?")[0]),
  "E-mail copiado.",
);
