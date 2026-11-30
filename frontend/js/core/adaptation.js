(() => {
  function recommend(attempts) {
    const current = Paso.metrics.latest(attempts.filter(entry => entry.level === 2 && entry.step !== "refuerzo"));
    const candidate = current.find(entry => !entry.completed) ??
      current.find(entry => entry.hints.length + entry.incorrect >= 3);
    if (!candidate) return { step: null, skill: null, reason: "En los últimos intentos registrados no se activó la regla de repaso. Puede continuar con una variante." };
    const detail = candidate.completed ?
      `último intento con ${candidate.hints.length} solicitudes de pista y ${candidate.incorrect} intentos incorrectos` :
      "último intento incompleto";
    return { step: candidate.step, skill: candidate.skill, reason: `Se sugiere repasar «${candidate.title}». Se registró un ${detail}.`, hints: candidate.hints.length, incorrect: candidate.incorrect };
  }

  Paso.adaptation = { recommend };
})();
