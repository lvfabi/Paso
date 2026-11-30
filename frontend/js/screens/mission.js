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
    const form = el("form", "", "stack task-form");
    form.noValidate = true;
    if (step.id === "verificacion") {
      const message = box(el("h2", "Mensaje de práctica"),
        el("p", "Su código de verificación es"),
        el("p", session.scenario.expected.codigo, "verification-code"));
      message.classList.add("verification-message");
      root.append(message);
    }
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
    const tiles = step.id === "servicio" || step.id === "documento";
    const options = el("div", "", tiles ? "portal-options" : "stack compact");
    const message = el("p", "", "error");
    message.setAttribute("role", "status");
    const expected = session.scenario.selections?.[step.id] ?? step.expected;
    for (const [id, label] of step.options) {
      const control = button(label, () => { message.textContent = finish(id).choice ?? ""; }, tiles ? "portal-option" : "");
      if (tiles) {
        const icon = el("span", "", "service-icon " + (id === "horarios" ? "calendar" : id === "consultas" ? "tracking" : "document"));
        const arrow = el("span", "→", "option-arrow");
        icon.setAttribute("aria-hidden", "true");
        arrow.setAttribute("aria-hidden", "true");
        control.replaceChildren(icon, el("span", label), arrow);
        control.setAttribute("aria-label", label);
      }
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

  function itinerary(session) {
    const rail = el("aside", "", "card stack itinerary");
    rail.append(el("h2", "Etapas de la solicitud"));
    const steps = el("ol");
    const names = ["Servicio", "Verificación", "Documento", "Información", "Revisión", "Resultado"];
    names.forEach((name, index) => {
      const item = el("li");
      if (index === session.index) item.setAttribute("aria-current", "step");
      item.append(el("span", String(index + 1), "stage-number"), el("span", name));
      item.firstElementChild.setAttribute("aria-hidden", "true");
      steps.append(item);
    });
    rail.append(steps);
    return rail;
  }

  function confirmation() {
    const panel = box(el("h2", "Solicitud de práctica completada"),
      el("p", "Número de práctica PASO-006"),
      button("Descargar documento de práctica", download, "primary"));
    panel.classList.add("confirmation");
    return panel;
  }

  function mission(root, context) {
    const session = context.session;
    const step = Paso.state.current(session);
    const count = session.scenario.steps.length;
    const layout = el("div", "", "application-layout");
    const task = el("section", "", "card stack task-panel");
    task.setAttribute("aria-labelledby", "task-title");
    const title = el("h1", step.title);
    title.id = "task-title";
    task.append(el("p", count === 1 ? "Refuerzo de formulario" : `Paso ${session.index + 1} de 6 · Nivel ${session.level}`, "kicker"),
      title);
    if (step.id === "resultado") task.append(confirmation());
    task.append(el("p", step.prompt, "muted"));

    const finish = value => {
      const errors = Paso.state.submit(session, value);
      if (!Object.keys(errors).length) context.advance();
      return errors;
    };
    if (step.id === "documento") {
      const goal = box(el("h2", "Su objetivo"), el("p", session.scenario.target));
      goal.classList.add("goal-card");
      task.append(goal);
    }
    const targets = [];
    if (step.kind === "fields") fields(task, session, step, finish, targets);
    if (step.kind === "choice") choices(task, session, step, finish, targets);
    if (step.kind === "review") review(task, session, context, finish, targets);
    if (session.level === 1 && !session.hiddenHelp) {
      const guidance = el("p", step.help[2][2], "kicker");
      guidance.id = "indicacion";
      task.append(guidance);
      targets.forEach(node => node.classList.add("guided"));
    }
    Paso.renderHelp(task, session, step, targets);
    const actions = el("div", "", "actions practice-actions");
    actions.append(button("Repetir este paso", context.repeat), button("Empezar de nuevo", context.reset));
    task.append(actions);
    const trail = el("p", count === 1 ? "Certificados / Refuerzo" : (step.id === "servicio" ? "Inicio / Servicios en línea" : "Servicios en línea / Certificados"), "breadcrumb");
    layout.append(task);
    if (count === 6) layout.append(itinerary(session));
    root.append(trail, layout);
  }
  Paso.practice = mission;
})();
