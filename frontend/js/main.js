(() => {
  const root = document.getElementById("contenido");
  Paso.access.connect();
  const homeControl = document.getElementById("portal-home");
  document.getElementById("portal-catalog").addEventListener("click", () => goHome(true));
  homeControl.addEventListener("click", () => goHome());
  let normal = Paso.state.create();
  let session = normal;

  function render(focus = true) {
    root.replaceChildren();
    root.className = "stack screen-" + session.screen;
    if (session.screen === "home") homeControl.setAttribute("aria-current", "page");
    else homeControl.removeAttribute("aria-current");
    if (session.demo) root.append(Paso.ui.el("p", "Solo demostración · Datos de demostración", "kicker"));
    const screens = { home: Paso.home, mission: Paso.practice, end: Paso.results,
      team: Paso.team, summary: Paso.showSummary };
    screens[session.screen](root, context());
    if (focus) Paso.access.focusTitle(root);
  }

  function goHome(catalog = false) {
    if (session.screen !== "home") {
      session.pausedScreen = session.screen;
      const form = root.querySelector(".task-form");
      session.pausedFields = form ? new FormData(form) : null;
    }
    session.screen = "home";
    render(!catalog);
    if (catalog) document.getElementById("catalogo").focus();
  }

  function resume() {
    session.screen = session.pausedScreen;
    session.pausedScreen = null;
    render();
    if (session.pausedFields) {
      for (const [name, value] of session.pausedFields) {
        root.querySelector(".task-form").elements.namedItem(name).value = value;
      }
      session.pausedFields = null;
    }
  }

  function start(level, exercise) {
    session.pausedScreen = null;
    Paso.state.start(session, level, Paso.mission.setup(level, exercise));
    render();
  }

  function advance() {
    const step = Paso.state.current(session);
    if (session.reviewing) {
      session.reviewing = false;
      Paso.state.enter(session, session.index + 1);
    } else if (session.returnTo !== null) {
      const screen = session.returnTo;
      session.returnTo = null;
      session.screen = screen;
      session.recommendation = Paso.adaptation.recommend(session.attempts);
    } else if (session.index + 1 < session.scenario.steps.length) {
      Paso.state.enter(session, session.index + 1);
    } else {
      if (session.level === 3) session.level3 = "Completado";
      if (session.level === 2 && step.id !== "refuerzo") session.recommendation = Paso.adaptation?.recommend(session.attempts);
      session.screen = "end";
    }
    render();
  }

  function reset() {
    if (!window.confirm("¿Quiere empezar de nuevo? Se borrará el progreso de esta práctica.")) return;
    session = Paso.state.create(session.demo);
    if (!session.demo) normal = session;
    else session.screen = "team";
    render();
  }

  function context() {
    return { session, start, advance, reset, resume, repeat: () => { Paso.state.repeat(session); render(); },
      correct: () => {
        const index = session.scenario.steps.findIndex(step => step.id === "formulario");
        if (index >= 0) {
          session.reviewing = true;
          Paso.state.enter(session, index, true);
          render();
        }
      },
      revisit: id => {
        session.scenario = Paso.mission.setup(session.level);
        const index = session.scenario.steps.findIndex(step => step.id === id);
        session.returnTo = "end";
        Paso.state.enter(session, index);
        render();
      },
      summary: () => { session.screen = "summary"; render(); },
      back: () => { session.screen = "end"; render(); },
      leaveTeam: clean => {
        if (clean && !window.confirm("¿Quiere abrir una sesión limpia? Se borrará el progreso de la sesión normal.")) return;
        if (clean) normal = Paso.state.create();
        location.hash = "";
        session = normal;
        render();
      },
      render
    };
  }

  function route() {
    if (location.hash === "#equipo") {
      session = Paso.state.create(true);
      session.screen = "team";
      render();
    } else if (session.demo && location.hash !== "#contenido") {
      session = normal;
      render();
    }
  }

  document.querySelector('footer a[href="#equipo"]').addEventListener("click", event => {
    if (location.hash === "#equipo") { event.preventDefault(); route(); }
  });
  window.addEventListener("hashchange", route);
  render(false);
  if (location.hash === "#equipo") route();
})();
