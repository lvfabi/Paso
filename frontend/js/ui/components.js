(() => {
  function el(tag, value = "", className = "") {
    const node = document.createElement(tag);
    node.textContent = value;
    if (className) node.className = className;
    return node;
  }

  function button(label, action, className = "") {
    const node = el("button", label, className);
    node.type = "button";
    node.addEventListener("click", event => action(node, event));
    return node;
  }

  function box(...children) {
    const node = el("div", "", "card stack");
    node.append(...children);
    return node;
  }

  function list(data) {
    const node = el("dl");
    for (const [label, value] of Object.entries(data)) node.append(el("dt", label, "muted"), el("dd", value));
    return node;
  }

  Paso.ui = { el, button, box, list };
})();

Paso.renderHelp = (root, session, step, targets) => {
  const { el, button, box } = Paso.ui;
  const panel = box(el("h2", "Ayudas"));
  panel.id = "ayudas";
  panel.hidden = true;
  const message = el("p");
  message.setAttribute("role", "status");
  const toggle = button("Necesito ayuda", () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute("aria-expanded", String(!panel.hidden));
  });
  toggle.setAttribute("aria-controls", panel.id);
  toggle.setAttribute("aria-expanded", "false");
  function show(text, highlight = false) {
    message.textContent = text;
    targets.forEach(node => node.classList.toggle("guided", highlight));
  }
  function use(id, text) {
    session.active.aids.push(id);
    show(text);
  }
  panel.append(
    button("Ver otra explicación", () => use("explicación", step.help[0])),
    button("Ver un ejemplo", () => use("ejemplo", step.help[1])),
    button("Pedir una pista", () => {
      const tier = Math.min(3, session.active.hints.length + 1);
      session.active.hints.push(tier);
      show(`Pista ${tier} de 3. ${step.help[2][tier - 1]}`, tier === 3);
    }),
    button("Intentarlo sin indicaciones", () => {
      session.active.aids.push("ocultar indicaciones");
      session.hiddenHelp = true;
      if (session.level === 1) root.querySelector("#indicacion")?.classList.remove("kicker");
      show("Puede seguir con la actividad.");
      panel.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus();
    }), message
  );
  root.append(toggle, panel);
};
