"use strict";
// Página de videos: filtro por tema. Sin JavaScript se ven todos.
(function () {
  var $ = UI.$, $$ = UI.$$, botones = $$("[data-vid]");
  botones.forEach(function (b) { b.addEventListener("click", function () {
    var t = b.dataset.vid, n = 0; botones.forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
    $$(".videos section").forEach(function (s) { var hay = 0; $$(".vgrupo li", s).forEach(function (li) { li.hidden = !!t && li.dataset.tema !== t; if (!li.hidden) hay++; }); s.hidden = !hay; n += hay; });
    $("[data-vid-cuenta]").textContent = n + (n === 1 ? " video" : " videos");
  }); });
})();
