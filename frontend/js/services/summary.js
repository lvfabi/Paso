(() => {
  const sources = { reviewed: "Contenido revisado", reviewed_fallback: "Respaldo revisado", ai: "Propuesta de IA validada" };
  function report(session) {
    const { skills } = Paso.mission;
    const total = { completed: 0, obstacles: 0, incorrect: 0, corrections: 0 };
    const aidCounts = new Map();
    const records = session.attempts.map(entry => {
      total.completed += Number(entry.completed);
      total.obstacles += Number(Boolean(entry.obstacle));
      total.incorrect += entry.incorrect;
      total.corrections += entry.corrections;
      const helps = entry.hints.length + entry.aids.length;
      if (helps) aidCounts.set(entry.skill, (aidCounts.get(entry.skill) ?? 0) + helps);
      return {
        title: `Intento ${entry.number} · Nivel ${entry.level} · ${entry.title}`,
        detail: `${entry.completed ? "Completado" : "Incompleto"}. ${skills[entry.skill]}. Obstáculo: ${entry.obstacle ?? "ninguno"}. Intentos incorrectos: ${entry.incorrect}. Correcciones: ${entry.corrections}. ${entry.practicedSkills.length ? "Habilidad adicional: " + entry.practicedSkills.map(id => skills[id]).join(", ") + ". " : ""} Pistas: ${entry.hints.join(", ") || "ninguna"}. Otras ayudas: ${entry.aids.join(", ") || "ninguna"}. Origen: ${sources[entry.origin]}.`
      };
    });
    const highlights = {
      "Tareas completadas por intento": total.completed,
      "Obstáculos presentados": total.obstacles,
      "Intentos incorrectos": total.incorrect,
      "Correcciones logradas": total.corrections,
      "Ayudas por habilidad": [...aidCounts].map(([id, count]) => `${skills[id]} (${count})`).join(", ") || "Sin ayudas usadas",
      "Resultado del Nivel 3": session.level3,
      "Origen de los escenarios": [...new Set(session.attempts.map(entry => sources[entry.origin]))].join(", ") || "Sin escenarios iniciados",
      "Recomendación orientativa": session.recommendation?.reason ?? "Pendiente hasta terminar el Nivel 2."
    };
    const note = Paso.config.historyMessage + ". El contenido copiado, impreso o descargado queda bajo su control.";
    const text = [session.demo ? "Datos de demostración · Resumen de la sesión" : "Resumen de la sesión",
      ...Object.entries(highlights).map(([key, value]) => `${key}: ${value}`),
      ...records.flatMap(row => [row.title, row.detail]), note].join("\n");
    return { highlights, records, note, text };
  }
  Paso.summary = { report };
})();
