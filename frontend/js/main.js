(() => {
  const root = document.getElementById("contenido");
  Paso.access.connect();
  let normal = Paso.state.create();
  let session = normal;

  function render(focus = true) {
    root.replaceChildren();
    root.className = "stack";
    if (session.demo) root.append(Paso.ui.el("p", "Solo demostración · Datos de demostración", "kicker"));
    const screens = { home: Paso.home, mission: Paso.practice, end: Paso.results ?? showEnd, team: Paso.team };
    screens[session.screen](root, context());
    if (focus) Paso.access.focusTitle(root);
  }

  function showEnd(container) {
    container.append(Paso.ui.el("h1", "Práctica completada"), Paso.ui.button("Empezar de nuevo", reset));
  }

  function start(level, exercise) {
    Paso.state.start(session, level, Paso.mission.setup(level, exercise));
    render();
  }

  function advance() {
    const step = Paso.state.current(session);
    if (session.returnTo !== null) {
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
    render();
  }

  function context() {
    return { session, start, advance, reset, repeat: () => { Paso.state.repeat(session); render(); },
      correct: () => {
        const index = session.scenario.steps.findIndex(step => step.id === "formulario");
        if (index >= 0) { Paso.state.enter(session, index, true); render(); }
      },
      revisit: id => {
        session.scenario = Paso.mission.setup(session.level);
        const index = session.scenario.steps.findIndex(step => step.id === id);
        session.returnTo = "end";
        Paso.state.enter(session, index);
        render();
      },
      render
    };
  }

  render(false);
  Paso.controller = { render };
})();
