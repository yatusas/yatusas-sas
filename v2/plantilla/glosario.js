"use strict";
// Glosario general: filtro por tema. Sin JavaScript se ve la lista completa.
(function () {
  var $ = UI.$, $$ = UI.$$, cuenta = $("[data-glo-cuenta]"), botones = $$("[data-glo]");
  function filtrar(t) {
    var n = 0;
    $$(".letra").forEach(function (s) { var hay = 0; $$("[data-temas]", s).forEach(function (d) { var ok = !t || d.dataset.temas.split(" ").indexOf(t) >= 0; d.hidden = !ok; if (ok) hay++; }); s.hidden = !hay; n += hay; });
    $$(".letras a").forEach(function (a) { a.classList.toggle("vacia", $(a.getAttribute("href")).hidden); });
    botones.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.glo === t ? "true" : "false"); });
    cuenta.textContent = n + (n === 1 ? " término" : " términos");
  }
  botones.forEach(function (b) { b.addEventListener("click", function () { filtrar(b.dataset.glo); }); });
  // un resultado de búsqueda siempre debe verse: quita el filtro y va al término
  function alTermino() { var e = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (e) { if (e.offsetParent === null) filtrar(""); e.scrollIntoView({ block: e.matches(".letra") ? "start" : "center" }); } }
  addEventListener("hashchange", alTermino);
  filtrar(""); alTermino();
})();
