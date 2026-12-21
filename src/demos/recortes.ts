import { cropBounds } from "./model";
const clamp = (v: number) => Math.max(-1, Math.min(1, v));
export function recortes(section: HTMLElement) {
  const crop = section.querySelector<HTMLElement>(".crop")!;
  const frame = crop.querySelector<HTMLElement>(".frame")!;
  const img = frame.querySelector("img")!;
  const zoom = section.querySelector("input")!;
  const scale = section.querySelector("#scale")!;
  const info = section.querySelector("#cropInfo")!;
  let x = 0,
    y = 0;
  function bounds() {
    return cropBounds(
      frame.clientWidth,
      frame.clientHeight,
      Number(zoom.value) / 100,
    );
  }
  function draw() {
    const b = bounds();
    if (!b.size) return;
    img.style.width = img.style.height = b.size + "px";
    img.style.transform =
      "translate(" + (x - 1) * b.x + "px," + (y - 1) * b.y + "px)";
    scale.textContent = zoom.value + "%";
    zoom.setAttribute("aria-valuetext", scale.textContent);
    info.textContent =
      "Modelo " +
      (crop.classList.contains("alt") ? 2 : 1) +
      " · Posição X " +
      Math.round(b.x * x) +
      " px, Y " +
      Math.round(b.y * y) +
      " px";
  }
  zoom.oninput = draw;
  section.querySelector<HTMLButtonElement>("#layout")!.onclick = () => {
    crop.classList.toggle("alt");
    draw();
  };
  section.querySelector<HTMLButtonElement>("#center")!.onclick = () => {
    x = y = 0;
    draw();
  };
  for (const button of section.querySelectorAll<HTMLButtonElement>(
    "[data-x],[data-y]",
  )) {
    button.onclick = () => {
      x = clamp(x + Number(button.dataset.x ?? 0) * 0.2);
      y = clamp(y + Number(button.dataset.y ?? 0) * 0.2);
      draw();
    };
  }
  let lastX = 0,
    lastY = 0;
  frame.onpointerdown = (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    frame.setPointerCapture(e.pointerId);
    lastX = e.clientX;
    lastY = e.clientY;
  };
  frame.onpointermove = (e) => {
    if (!frame.hasPointerCapture(e.pointerId)) return;
    const b = bounds();
    if (b.x) x = clamp(x + (e.clientX - lastX) / b.x);
    if (b.y) y = clamp(y + (e.clientY - lastY) / b.y);
    lastX = e.clientX;
    lastY = e.clientY;
    draw();
  };
  new ResizeObserver(draw).observe(frame);
  draw();
}
