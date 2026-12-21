export function bindCopy(
  buttonId: string,
  statusId: string,
  value: () => string,
  message: string,
) {
  const button = document.getElementById(buttonId) as HTMLButtonElement;
  const status = document.getElementById(statusId)!;
  if (typeof navigator.clipboard?.writeText !== "function") return;
  button.onclick = async () => {
    if (button.getAttribute("aria-disabled") === "true") return;
    button.setAttribute("aria-disabled", "true");
    status.textContent = "";
    try {
      await navigator.clipboard.writeText(value());
      status.textContent = message;
    } catch {
      status.textContent =
        "Não foi possível copiar. Selecione o texto e copie manualmente.";
    } finally {
      button.removeAttribute("aria-disabled");
    }
  };
  button.hidden = false;
}
