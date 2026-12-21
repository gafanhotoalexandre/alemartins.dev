import { response } from "./model";
export function duble(section: HTMLElement) {
  const [mode, qty] = section.querySelectorAll("select");
  const invoke = section.querySelector<HTMLButtonElement>("#invoke")!;
  const cancel = section.querySelector<HTMLButtonElement>("#cancelWait")!;
  const timeline = section.querySelector<HTMLElement>(".timeline")!;
  const report = section.querySelector("output")!;
  let attempt = 0,
    start = 0,
    timer: number | undefined;
  function endWait() {
    window.clearTimeout(timer);
    timer = undefined;
    invoke.removeAttribute("aria-disabled");
    if (document.activeElement === cancel) invoke.focus();
    cancel.hidden = true;
  }
  function reset() {
    endWait();
    attempt = 0;
    timeline.replaceChildren();
    const n = qty.value;
    report.textContent =
      "Simulação local · " +
      [
        n + " × 503, depois 200.",
        "429 por " + n + " s a partir do primeiro POST, depois 200.",
        "200 após " + n + " s de espera.",
      ][mode.selectedIndex];
  }
  function configure() {
    const windowed = mode.selectedIndex === 1;
    section.querySelector("#unit")!.textContent = mode.selectedIndex
      ? "Segundos"
      : "Falhas";
    qty.replaceChildren();
    for (let i = 1; i <= (windowed ? 10 : 5); i++)
      qty.add(new Option(String(i), String(i)));
    qty.value = windowed ? "5" : "2";
    reset();
  }
  mode.onchange = configure;
  qty.onchange = reset;
  configure();
  section.querySelector<HTMLButtonElement>("#restart")!.onclick = reset;
  cancel.onclick = () => {
    endWait();
    timeline.lastElementChild!.textContent = "#" + attempt + " cancelada";
    report.textContent =
      "Simulação local · Espera cancelada. A tentativa " +
      attempt +
      " continua na contagem.";
  };
  invoke.onclick = () => {
    if (timer !== undefined) return;
    const n = Number(qty.value),
      now = performance.now();
    if (!attempt) start = now;
    const result = response(mode.selectedIndex, n, ++attempt, now - start);
    const token = document.createElement("span");
    timeline.append(token);
    if (timeline.childElementCount > 6) timeline.firstElementChild!.remove();
    const prefix = "#" + attempt + " · ";
    function complete() {
      endWait();
      token.textContent = prefix + result.code;
      token.className = result.code === 200 ? "ok" : "bad";
      report.textContent =
        "Simulação local · POST " +
        prefix +
        result.code +
        " · " +
        result.detail;
    }
    if (mode.selectedIndex !== 2) {
      complete();
      return;
    }
    invoke.setAttribute("aria-disabled", "true");
    cancel.hidden = false;
    token.textContent = prefix + "…";
    report.textContent =
      "Simulação local · Aguardando resposta por " + n + " s.";
    timer = window.setTimeout(complete, n * 1000);
  };
}
