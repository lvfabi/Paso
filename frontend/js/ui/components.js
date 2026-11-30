(() => {
  function el(tag, value = "", className = "") {
    const node = document.createElement(tag);
    node.textContent = value;
    if (className) node.className = className;
    return node;
  }

  function button(label, action, className = "") {
    const node = el("button", label, className);
    node.type = "button";
    node.addEventListener("click", event => action(node, event));
    return node;
  }

  function box(...children) {
    const node = el("div", "", "card stack");
    node.append(...children);
    return node;
  }

  function list(data) {
    const node = el("dl");
    for (const [label, value] of Object.entries(data)) node.append(el("dt", label, "muted"), el("dd", value));
    return node;
  }

  Paso.ui = { el, button, box, list };
})();
