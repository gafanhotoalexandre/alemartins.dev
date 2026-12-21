export function customershub(section: HTMLElement) {
  const form = section.querySelector("form")!;
  const input = form.querySelector("input")!;
  const output = section.querySelector("output")!;
  const list = section.querySelector("#clients")!;
  let id = 0;
  function add(name: string) {
    const client = { id: ++id, name };
    const button = document.createElement("button");
    button.textContent = "#" + client.id + " " + name;
    button.onclick = () => {
      output.textContent =
        "GET /api/Customer/" + client.id + " → 200 · " + JSON.stringify(client);
    };
    list.append(button);
    return client;
  }
  add("Ada");
  add("Alan");
  output.textContent = "Selecione um cliente para consultar pelo ID.";
  input.oninput = () => input.setCustomValidity("");
  form.onsubmit = (e) => {
    e.preventDefault();
    const name = input.value.trim();
    if (!name) {
      input.setCustomValidity("Digite um nome fictício.");
      input.reportValidity();
      return;
    }
    const client = add(name);
    output.textContent = "POST /api/Customer → 201 · " + JSON.stringify(client);
    form.reset();
  };
  section.querySelector<HTMLButtonElement>("#reset")!.onclick = () => {
    id = 0;
    form.reset();
    input.setCustomValidity("");
    list.replaceChildren();
    output.textContent = "Dados removidos.";
  };
}
