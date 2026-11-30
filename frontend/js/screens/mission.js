(() => {
  const { el, button, box, list } = Paso.ui;

  function dataCard(session, fields) {
    const data = Object.fromEntries(fields.map(key => [
      Paso.mission.fields[key], session.scenario.profile[key]
    ]));
    return box(el("h2", "Use estos datos de práctica"), list(data));
  }

  function field(form, key, value) {
    const wrapper = el("div", "", "field");
    const input = el("input");
    input.id = "campo-" + key;
    input.name = key;
    input.value = value ?? "";
    input.autocomplete = "off";
    input.spellcheck = false;
    if (key === "codigo") input.inputMode = "numeric";
    if (key === "correo") input.inputMode = "email";
    const label = el("label", Paso.mission.fields[key] ?? "Código de cuatro números");
    label.htmlFor = input.id;
    const message = el("p", "", "error");
    message.id = input.id + "-error";
    input.setAttribute("aria-describedby", message.id);
    wrapper.append(label, input, message);
    form.append(wrapper);
    return input;
  }

  function fields(root, session, step, finish, targets) {
    const form = el("form", "", "stack");
    form.noValidate = true;
    if (step.id === "verificacion") root.append(box(el("h2", "Mensaje de práctica"), el("p", "Su código es " + session.scenario.expected.codigo + ". El mensaje se muestra en esta pantalla.")));
    else root.append(dataCard(session, step.fields));
    if (session.active.obstacle) form.append(el("p", "Revise el correo que aparece escrito y compárelo con la tarjeta.", "muted"));
    for (const key of step.fields) targets.push(field(form, key, session.values[key]));
    const submit = el("button", step.id === "verificacion" ? "Verificar código" : "Comprobar información", "primary");
    submit.type = "submit";
    form.append(submit);
    form.addEventListener("submit", event => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(form));
      const errors = finish(values);
      if (!Object.keys(errors).length) return;
      let first;
      for (const input of targets) {
        const error = errors[input.name];
        document.getElementById(input.id + "-error").textContent = error ?? "";
        if (error) {
          input.setAttribute("aria-invalid", "true");
          first ??= input;
        } else input.removeAttribute("aria-invalid");
      }
      first?.focus();
    });
    root.append(form);
  }

  function choices(root, session, step, finish, targets) {
    const options = el("div", "", "stack compact");
    const message = el("p", "", "error");
    message.setAttribute("role", "status");
    const expected = session.scenario.selections?.[step.id] ?? step.expected;
    for (const [id, label] of step.options) {
      const control = button(label, () => { message.textContent = finish(id).choice ?? ""; });
      if (id === expected) targets.push(control);
      options.append(control);
    }
    root.append(options, message);
  }

  function review(root, session, context, finish, targets) {
    const confirm = button("Confirmar información", () => finish("confirmar"), "primary");
    targets.push(confirm);
    root.append(dataCard(session, Object.keys(Paso.mission.fields)), box(
      el("h2", "Información ingresada"),
      list(Object.fromEntries(Object.entries(Paso.mission.fields).map(([key, label]) => [label, session.values[key] ?? "Sin completar"])))
    ), confirm, button("Corregir información", context.correct));
  }

  function download() {
    const url = URL.createObjectURL(new Blob(["DOCUMENTO DE PRÁCTICA · SIN VALIDEZ\nPortal Ciudadano de Práctica\nSolicitud de práctica PASO-006\n"], { type: "text/plain;charset=utf-8" }));
    const link = el("a");
    link.href = url;
    link.download = "documento-de-practica.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function mission(root, context) {
    const session = context.session;
    const step = Paso.state.current(session);
    const number = session.index + 1;
    const count = session.scenario.steps.length;
    const progress = el("div", "", "progress");
    progress.setAttribute("aria-hidden", "true");
    for (let n = 1; n <= count; n++) progress.append(el("span", "", n <= number ? "done" : ""));
    root.append(el("p", count === 1 ? "Refuerzo de formulario" : `Nivel ${session.level} · ${Paso.mission.levels[session.level - 1].title} · Paso ${number} de 6`, "kicker"),
      progress, el("h1", step.title), el("p", step.prompt));
    if (session.level === 3) root.lastElementChild.classList.add("muted");
    const finish = value => {
      const errors = Paso.state.submit(session, value);
      if (!Object.keys(errors).length) context.advance();
      return errors;
    };
    if (step.id === "documento") root.append(box(el("h2", "Su objetivo"), el("p", session.scenario.target)));
    if (step.id === "resultado") root.append(box(el("h2", "Solicitud de práctica completada"), el("p", "Número de práctica PASO-006"), button("Descargar documento de práctica", download)));
    const targets = [];
    if (step.kind === "fields") fields(root, session, step, finish, targets);
    if (step.kind === "choice") choices(root, session, step, finish, targets);
    if (step.kind === "review") review(root, session, context, finish, targets);
    if (session.level === 1) {
      const guidance = el("p", step.help[2][2], "kicker");
      guidance.id = "indicacion";
      root.append(guidance);
      targets.forEach(node => node.classList.add("guided"));
    }
    Paso.renderHelp?.(root, session, step, targets);
    root.append(button("Repetir este paso", context.repeat), button("Empezar de nuevo", context.reset));
  }
  Paso.practice = mission;
})();
