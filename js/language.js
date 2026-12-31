/* Closes the language list with Escape or a click elsewhere. Opening it needs no script. */
(() => {
  "use strict";
  const lists = [...document.querySelectorAll("details.language")];
  document.addEventListener("click", (event) => {
    for (const list of lists) if (!list.contains(event.target)) list.open = false;
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    for (const list of lists) {
      if (!list.open) continue;
      const inside = list.contains(document.activeElement);
      list.open = false;
      if (inside) list.querySelector("summary").focus();
    }
  });
})();
