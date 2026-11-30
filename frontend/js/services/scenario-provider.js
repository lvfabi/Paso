(() => {
  async function variant() {
    return { ...Paso.mission.fallback };
  }

  Paso.scenarioProvider = { variant };
})();
