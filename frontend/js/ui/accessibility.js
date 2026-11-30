(() => {
  const preferences = { size: 0, contrast: false };
  function connect() {
    const smaller = document.getElementById("smaller");
    const larger = document.getElementById("larger");
    const contrast = document.getElementById("contrast");
    function update() {
      document.documentElement.style.fontSize = Paso.config.textSizes[preferences.size] + "%";
      document.documentElement.dataset.contrast = String(preferences.contrast);
      smaller.setAttribute("aria-disabled", String(preferences.size === 0));
      larger.setAttribute("aria-disabled", String(preferences.size === Paso.config.textSizes.length - 1));
      contrast.setAttribute("aria-pressed", String(preferences.contrast));
    }
    smaller.onclick = () => { preferences.size = Math.max(0, preferences.size - 1); update(); };
    larger.onclick = () => { preferences.size = Math.min(Paso.config.textSizes.length - 1, preferences.size + 1); update(); };
    contrast.onclick = () => { preferences.contrast = !preferences.contrast; update(); };
    update();
  }

  function focusTitle(root) {
    const title = root.querySelector("h1");
    title.tabIndex = -1;
    title.focus();
  }

  Paso.access = { connect, focusTitle, preferences };
})();
