import { canStop, type Instance } from "./model";

const examples: Instance[] = [
  {
    port: "46241",
    pid: 8132,
    start: "09:04",
    project: "Loja",
    process: "node.exe · Vite",
    eligible: true,
  },
  {
    port: "46242",
    pid: 8540,
    start: "09:15",
    project: "Painel",
    process: "node.exe · Vite",
    eligible: true,
  },
  {
    port: "5080, 7080",
    pid: 4140,
    start: "08:32",
    project: "Sample.Api",
    process: "dotnet.exe · ASP.NET Core",
    eligible: true,
  },
  {
    port: "4200",
    pid: 6360,
    start: "09:42",
    project: "Admin",
    process: "node.exe · Angular",
    eligible: false,
  },
];
export function airlock(section: HTMLElement) {
  const search = section.querySelector("input")!;
  const list = section.querySelector<HTMLElement>("#ports")!;
  const evidence = section.querySelector<HTMLElement>("#evidence")!;
  const dialog = section.querySelector("dialog")!;
  const notice = section.querySelector("output")!;
  const replace = section.querySelector<HTMLButtonElement>("#replace")!;
  let running = [...examples],
    selected: Instance | undefined,
    pending: Instance | undefined;
  function inspect(item?: Instance) {
    selected = item;
    for (const button of list.querySelectorAll("button"))
      button.setAttribute("aria-pressed", String(button.value === item?.port));
    evidence.replaceChildren();
    if (!item) {
      evidence.textContent = "Nenhuma instância encontrada.";
      return;
    }
    const name = document.createElement("h4"),
      title = document.createElement("small"),
      details = document.createElement("p");
    name.textContent = item.project;
    title.textContent = item.process;
    details.textContent =
      "PID " +
      item.pid +
      " · Porta " +
      item.port +
      " · Início às " +
      item.start;
    const reason = document.createElement("p");
    reason.textContent = item.process.includes("Vite")
      ? "A entrada do Vite confere com o manifesto do projeto."
      : item.eligible
        ? "As duas portas pertencem à mesma instância .NET em modo de desenvolvimento."
        : "O comando indica Angular. Esse indício não autoriza o encerramento.";
    evidence.append(title, name, details, reason);
    if (!item.eligible || !dialog.showModal) {
      evidence.append("Somente consulta neste exemplo.");
      return;
    }
    const stop = document.createElement("button");
    stop.id = "stop";
    stop.textContent = "Simular encerramento";
    stop.onclick = () => {
      // close() devolve o foco antes de disparar o evento close.
      if (pending) return;
      pending = item;
      dialog.querySelector("#target")!.textContent =
        name.textContent + " · " + details.textContent;
      replace.disabled = false;
      dialog.showModal();
    };
    evidence.append(stop);
  }
  function render(message = "") {
    notice.textContent =
      "Simulação local · " + (message || "Os processos são fictícios.");
    const q = search.value.trim().toLowerCase();
    const matches = running.filter((i) =>
      [i.port, i.pid, i.project, i.process].some((field) =>
        String(field).toLowerCase().includes(q),
      ),
    );
    list.replaceChildren();
    for (const item of matches) {
      const button = document.createElement("button");
      button.textContent = ":" + item.port + " · " + item.project;
      button.value = item.port;
      button.onclick = () => inspect(item);
      list.append(button);
    }
    inspect(matches.find((i) => i.port === selected?.port) ?? matches[0]);
  }
  search.oninput = () => render();
  section.querySelector<HTMLButtonElement>("#restore")!.onclick = () => {
    running = [...examples];
    search.value = "";
    selected = undefined;
    render();
  };
  replace.onclick = () => {
    if (!pending) return;
    const current = pending;
    const next = { ...current, pid: current.pid + 1, start: "10:00" };
    running = running.map((i) => (i === current ? next : i));
    dialog.querySelector("#target")!.textContent =
      "A porta " +
      current.port +
      " agora pertence ao PID " +
      next.pid +
      ". O pedido ainda aponta para o PID " +
      current.pid +
      ".";
    replace.disabled = true;
    dialog.querySelector<HTMLButtonElement>("#cancel")!.focus();
  };
  dialog.querySelector<HTMLButtonElement>("#cancel")!.onclick = () =>
    dialog.close();
  dialog.querySelector<HTMLButtonElement>("#confirm")!.onclick = () =>
    dialog.close("confirm");
  dialog.onclose = () => {
    const item = pending;
    if (!item) return;
    pending = undefined;
    const confirm = dialog.returnValue === "confirm";
    dialog.returnValue = "";
    const current = running.find((i) => i.port === item.port);
    if (!confirm && current === item) {
      if (!section.hidden)
        evidence.querySelector<HTMLButtonElement>("#stop")?.focus();
      return;
    }
    const allowed = confirm && canStop(item, current);
    if (allowed) running = running.filter((i) => i !== current);
    render(
      allowed
        ? "PID " + item.pid + " encerrado."
        : "Encerramento cancelado. A instância mudou e continua ativa.",
    );
    if (!section.hidden)
      (
        list.querySelector<HTMLButtonElement>("[aria-pressed=true]") ?? search
      ).focus();
  };
  render();
}
