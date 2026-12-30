"use strict";
// Página de videos: tipo, tema y páginas de 6 (3 columnas por 2 filas). Sin JavaScript se ven todos.
(function () {
  var $ = UI.$, $$ = UI.$$, h = UI.h, POR = 6, tipo = "clase", tema = "", pag = 0, caja = $(".videos"), nav = $("[data-paginas]"), nada = $(".vnada");
  function pintar(mover) {
    var n = 0, sec = $('[data-vgrupo="' + tipo + '"]');
    $$("[data-vgrupo]").forEach(function (s) { s.hidden = s !== sec; });
    var L = $$("li", sec).filter(function (li) { var ok = !tema || li.dataset.tema === tema; li.hidden = true; return ok; }); n = L.length;
    var paginas = Math.ceil(n / POR); pag = Math.max(0, Math.min(paginas - 1, pag)); L.slice(pag * POR, pag * POR + POR).forEach(function (li) { li.hidden = false; });
    $$("[data-vtipo]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.vtipo === tipo ? "true" : "false"); });
    $$("[data-vid]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.vid === tema ? "true" : "false"); });
    $("[data-vid-cuenta]").textContent = n + (n === 1 ? " video" : " videos") + (paginas > 1 ? " · Página " + (pag + 1) + " de " + paginas : "");
    nada.hidden = n > 0; nada.textContent = n ? "" : "Estos videos sirven para todo el curso. Elige «Todos» para verlos.";
    function ir(p) { return function () { pag = p; pintar(true); }; }
    nav.hidden = paginas < 2; nav.replaceChildren();
    if (paginas > 1) {
      nav.append(h("button", { type: "button", class: "boton sec", "data-pag": "ant", disabled: !pag, clic: ir(pag - 1) }, "Anterior"));
      for (var i = 0; i < paginas; i++) nav.append(h("button", { type: "button", class: "num", "aria-label": "Página " + (i + 1), "aria-current": i === pag ? "page" : null, clic: ir(i) }, String(i + 1)));
      nav.append(h("button", { type: "button", class: "boton sec", "data-pag": "sig", disabled: pag === paginas - 1, clic: ir(pag + 1) }, "Siguiente"));
    }
    if (mover) { $("[aria-current]", nav).focus({ preventScroll: true }); caja.scrollIntoView({ block: "start" }); }
  }
  $$("[data-vtipo]").forEach(function (b) { b.addEventListener("click", function () { tipo = b.dataset.vtipo; pag = 0; pintar(); }); });
  $$("[data-vid]").forEach(function (b) { b.addEventListener("click", function () { tema = b.dataset.vid; pag = 0; pintar(); }); });
  pintar(); document.documentElement.classList.add("lista");
})();
