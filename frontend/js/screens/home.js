(() => {
  const { el, button, box } = Paso.ui;
  function home(root, context) {
    const hero = box(
      el("h1", "Practique trámites digitales a su ritmo"),
      el("p", "Aprenda a elegir un servicio, completar un formulario y reconocer cuándo termina una solicitud."),
      el("p", "Use los datos ficticios que le entregamos. Puede pedir ayuda, repetir o detenerse cuando quiera.", "muted")
    );
    hero.classList.add("hero");
    root.append(hero, el("h2", "Mapa de misiones"), box(
      el("p", "Disponible · 3 niveles", "kicker"),
      el("h3", "Obtener un certificado de práctica"),
      el("p", "Imagine que participó en un taller y quiere guardar un comprobante en su celular."),
      button("Comenzar la misión", () => context.start(1), "primary")
    ));
  }
  Paso.home = home;
})();
