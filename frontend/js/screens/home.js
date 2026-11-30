(() => {
  const { el, button } = Paso.ui;
  const services = [
    { title: "Certificados", description: "Solicite un certificado de un taller y guarde su comprobante.", icon: "document", available: true },
    { title: "Reserva de horas", description: "Practique cómo elegir un día y una hora de atención.", icon: "calendar" },
    { title: "Seguimiento de solicitudes", description: "Practique cómo consultar el estado de una solicitud.", icon: "tracking" }
  ];

  function serviceCard(service, context) {
    const card = el("article", "", "card service-card");
    const icon = el("span", "", "service-icon " + service.icon);
    icon.setAttribute("aria-hidden", "true");
    card.append(icon, el("h3", service.title), el("p", service.description, "muted"));
    if (service.available) {
      const paused = context.session.pausedScreen;
      card.append(paused
        ? button("Retomar mi práctica", context.resume, "primary")
        : button("Iniciar trámite", () => context.start(1), "primary"));
    } else {
      card.append(el("p", "Próximamente", "service-status"));
    }
    return { card, service };
  }

  function search(entries, status, empty) {
    const form = el("form", "", "portal-search");
    form.setAttribute("role", "search");
    const label = el("label", "Buscar un trámite");
    label.htmlFor = "buscar-tramite";
    const input = el("input");
    input.id = label.htmlFor;
    input.type = "search";
    input.placeholder = "Por ejemplo, certificados";
    const actions = el("div", "", "search-actions");
    const submit = el("button", "Buscar", "search-submit");
    submit.type = "submit";
    const clear = button("Ver todos", () => {
      input.value = "";
      filter();
      input.focus();
    });
    clear.hidden = true;
    const normalize = text => text.toLocaleLowerCase("es-CL").normalize("NFD").replace(/\p{M}/gu, "");
    function filter() {
      const terms = normalize(input.value.trim()).split(/\s+/);
      let found = 0;
      for (const { card, service } of entries) {
        const text = normalize(service.title + " " + service.description);
        card.hidden = !terms.every(term => text.includes(term));
        if (!card.hidden) found++;
      }
      clear.hidden = !input.value.trim();
      empty.hidden = found > 0;
      status.textContent = found === 1 ? "1 trámite encontrado" : `${found} trámites encontrados`;
    }
    form.addEventListener("submit", event => {
      event.preventDefault();
      filter();
    });
    input.addEventListener("search", () => { if (!input.value) filter(); });
    actions.append(input, submit, clear);
    form.append(label, actions);
    return form;
  }

  function home(root, context) {
    const entries = services.map(service => serviceCard(service, context));
    const status = el("p", "", "muted search-status");
    status.setAttribute("role", "status");
    const empty = el("p", "Pruebe con otra palabra o seleccione Ver todos.", "card");
    empty.hidden = true;

    const hero = el("section", "", "portal-hero");
    const intro = el("div", "", "hero-copy stack");
    intro.append(el("h1", "Practique trámites en línea"),
      el("p", "Solicite un certificado de un taller y guárdelo en su dispositivo. Use los datos ficticios del portal y avance a su ritmo."),
      search(entries, status, empty));
    const art = el("div", "", "portal-art");
    art.setAttribute("aria-hidden", "true");
    const sheet = el("span", "", "art-document");
    sheet.append(el("span", "", "art-lines"), el("span", "✓", "art-stamp"));
    art.append(sheet);
    hero.append(intro, art);

    const directory = el("section", "", "stack");
    const heading = el("h2", "Catálogo de trámites");
    heading.id = "catalogo";
    heading.tabIndex = -1;
    directory.setAttribute("aria-labelledby", heading.id);
    const grid = el("div", "", "service-grid");
    grid.append(...entries.map(entry => entry.card));
    const results = el("div");
    results.append(status, empty, grid);
    directory.append(heading, results);
    root.append(hero, directory);
  }

  Paso.home = home;
})();
