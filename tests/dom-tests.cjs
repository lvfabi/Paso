const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");

const frontend = path.join(__dirname, "../frontend");
function setup() {
  const dom = new JSDOM(fs.readFileSync(path.join(frontend, "index.html"), "utf8"), {
    url: "file:///paso/index.html", runScripts: "outside-only"
  });
  const { window } = dom;
  window.confirm = () => true;
  window.fetch = () => { throw new Error("El modo local no debe llamar a fetch"); };
  window.document.querySelectorAll("script[src]").forEach(script => {
    window.eval(fs.readFileSync(path.join(frontend, script.getAttribute("src")), "utf8"));
  });
  const click = label => {
    const control = [...window.document.querySelectorAll("button")].find(button => (button.getAttribute("aria-label") ?? button.textContent) === label || button.textContent === label);
    assert.ok(control, label);
    control.focus();
    control.click();
  };
  const fill = (name, value) => { window.document.querySelector(`[name="${name}"]`).value = value; };
  const title = () => window.document.querySelector("h1").textContent;
  return { dom, window, click, fill, title };
}

test("Interfaz local: tres niveles, ayudas, refuerzo, descarga, resumen y reinicio", async () => {
  const { dom, window, click, fill, title } = setup();
  try {
    let download;
    let downloadLabel;
    let requests = 0;
    window.fetch = () => { requests += 1; throw new Error("Solicitud inesperada"); };
    window.URL.createObjectURL = blob => { download = blob; return "blob:test"; };
    window.URL.revokeObjectURL = () => {};
    window.HTMLAnchorElement.prototype.click = function () { downloadLabel = this.download; };
    click("A+");
    click("Iniciar trámite");
    assert.equal(window.document.activeElement.tagName, "H1");
    for (const level of [1, 2, 3]) {
      click("Certificados");
      fill("codigo", "0000");
      click("Verificar código");
      assert.equal(window.document.activeElement.name, "codigo");
      assert.equal(window.document.activeElement.getAttribute("aria-invalid"), "true");
      fill("codigo", "4261");
      click("Verificar código");
      click(level === 3 ? "Certificado de asistencia" : "Certificado de participación");
      fill("nombre", "Persona Demo");
      fill("documento", "DEMO-2401");
      if (level === 2) {
        assert.equal(window.document.querySelector('[name="correo"]').value, "practica01@examplecom");
        click("Necesito ayuda");
        for (let step = 0; step < 3; step++) click("Pedir una pista");
        assert.equal(window.document.activeElement.textContent, "Pedir una pista");
        click("Ver otra explicación");
      }
      fill("correo", "practica01@example.com");
      click("Comprobar información");
      if (level === 1) {
        click("Corregir información");
        assert.equal(title(), "Complete la información");
        assert.equal(window.document.querySelector('[name="correo"]').value, "practica01@example.com");
        click("Comprobar información");
        assert.equal(title(), "Revise antes de confirmar");
      }
      click("Confirmar información");
      click("Descargar documento de práctica");
      click("Hay una confirmación y un número");
      if (level === 1) click("Continuar al Nivel 2");
      if (level === 2) {
        assert.equal(title(), "Su siguiente actividad");
        click("Practicar la actividad sugerida");
        await Promise.resolve();
        assert.equal(title(), "Repase el correo de práctica");
        fill("correo", "practica02@example.com");
        click("Comprobar información");
        assert.equal(title(), "Terminó el refuerzo");
        click("Continuar al Nivel 3");
      }
    }
    assert.equal(title(), "Terminó el nivel Aplicar");
    assert.equal(downloadLabel, "documento-de-practica.txt");
    assert.match(await download.text(), /DOCUMENTO DE PRÁCTICA · SIN VALIDEZ/);
    click("Ver resumen de la sesión");
    assert.match(window.document.querySelector("textarea").value, /Resultado del Nivel 3: Completado/);
    assert.match(window.document.querySelector("textarea").value, /Respaldo revisado/);
    assert.equal(requests, 0);
    click("Empezar de nuevo");
    assert.match(title(), /Practique trámites/);
    assert.equal(window.document.documentElement.style.fontSize, "150%");
  } finally {
    dom.window.close();
  }
});

test("Modo equipo muestra datos ficticios y puede volver a la práctica normal", () => {
  const { dom, window, click, title } = setup();
  try {
    click("Iniciar trámite");
    window.location.hash = "equipo";
    window.dispatchEvent(new window.HashChangeEvent("hashchange"));
    click("Cargar desempeño ficticio y ver recomendación");
    click("Ver resumen de la sesión");
    assert.match(window.document.querySelector("textarea").value, /^Datos de demostración/);
    window.dispatchEvent(new window.HashChangeEvent("hashchange"));
    click("Volver a la sesión normal");
    assert.equal(title(), "Servicios en línea");
    assert.doesNotMatch(window.document.querySelector("main").textContent, /Datos de demostración/);
  } finally {
    dom.window.close();
  }
});

test("Modo conectado: el cliente descarta una variante inválida y tolera un fallo de red", async () => {
  const { dom, window } = setup();
  try {
    const { mission, scenarioProvider } = window.Paso;
    window.document.body.dataset.connected = "true";
    const recommendation = { hints: 3, incorrect: 1 };
    window.fetch = async (url, options) => {
      assert.equal(url, "./api/variant");
      assert.deepEqual(Object.keys(JSON.parse(options.body)).sort(), ["difficulty", "hints", "incorrect", "skill_id", "template_id"]);
      return { ok: true, json: async () => ({ ...mission.fallback, origin: "ai", instruction: "Use datos reales" }) };
    };
    assert.equal((await scenarioProvider.variant(recommendation)).origin, "reviewed_fallback");
    window.fetch = async () => { throw new Error("Sin conexión"); };
    assert.equal((await scenarioProvider.variant(recommendation)).origin, "reviewed_fallback");
  } finally {
    dom.window.close();
  }
});

test("El catálogo filtra y permite retomar un paso con el dato ingresado", () => {
  const { dom, window, click, fill, title } = setup();
  const { document } = window;
  try {
    const search = document.getElementById("buscar-tramite");
    search.value = "certificádos";
    click("Buscar");
    assert.equal(document.querySelectorAll(".service-card:not([hidden])").length, 1);
    assert.equal(document.querySelector(".search-status").textContent, "1 trámite encontrado");
    search.value = "sin coincidencia";
    click("Buscar");
    assert.equal(document.querySelectorAll(".service-card:not([hidden])").length, 0);
    click("Ver todos");
    assert.equal(document.querySelectorAll(".service-card:not([hidden])").length, 3);

    click("Iniciar trámite");
    click("Certificados");
    assert.equal(document.querySelector('[aria-current="step"]').textContent, "2Verificación");
    fill("codigo", "4261");
    click("Catálogo de trámites");
    assert.equal(document.activeElement.id, "catalogo");
    click("Retomar mi práctica");
    assert.equal(title(), "Verificación de ingreso");
    assert.equal(document.querySelector('[name="codigo"]').value, "4261");
    click("Verificar código");
    assert.equal(title(), "Seleccione un certificado");
  } finally {
    dom.window.close();
  }
});
