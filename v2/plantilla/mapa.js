"use strict";
// Mapa de misiones de un tema: completada (insignia a color), en curso (anillo y pulso suave) y por hacer.
// El mapa sugiere el orden; nunca bloquea: todos los nodos son enlaces y sin este archivo también funcionan.
(function () {
  var $ = UI.$, $$ = UI.$$, A = window.Almacen, M = window.YTS_MISIONES || {}, mapa = $(".mapa"); if (!mapa) return;
  var COPA = [["M19 8h26v15a13 13 0 0 1-26 0z", "sol"], ["M19 12H9q0 14 12 15M45 12h10q0 14-12 15", "rayo"], ["M29 35h6v9h-6z", "sol"], ["M20 44h24v7H20z", "tronco"]];
  function pintar() {
    var nodos = $$("a[data-sub]", mapa).map(function (a) {
      var cod = a.dataset.sub, final = cod[0] === "D", m = M[cod] || {}, pos = A.pos(cod), partes = A.partes(cod), hecha = !!A.insignia(cod);
      return { a: a, cod: cod, final: final, hecha: hecha, curso: !hecha && (partes > 0 || !!A.quiz(cod) || !!pos && pos !== "intro"), xp: A.xpDe(cod), icono: final ? COPA : m.d, prog: final ? 0 : partes / (m.n + 4), real: final ? +hecha : Math.min(1, partes / (m.n + 4)) };
    });
    var mis = nodos.filter(function (n) { return !n.final; }), listas = mis.filter(function (n) { return n.hecha; }).length, alguna = nodos.some(function (n) { return n.curso; });
    var sigue = alguna ? null : nodos.filter(function (n) { return !n.hecha; })[0];
    nodos.forEach(function (n, i) {
      var li = n.a.parentNode, xp = n.xp ? " · " + n.xp + " XP" : "";
      li.className = n.hecha ? "hecha" : n.curso ? "en-curso" : n === sigue ? "por-hacer sigue" : "por-hacer";
      $(".cam-est", n.a).textContent = n.hecha ? (n.final ? "Completado" : "Completada") + xp : n.curso ? "En curso" + xp : n === sigue ? (listas ? "Sigue aquí" : "Empieza aquí") : "Por hacer";
      n.a.setAttribute("aria-description", Math.round(n.real * 100) + " % de avance");
      $(".cam-sello", n.a).replaceChildren(Fiesta.insignia({ texto: n.final ? "Final" : n.cod, icono: n.icono, prog: n.prog, real: n.real, ganada: n.hecha }));
      $$('[data-tramo="' + (i + 1) + '"]', mapa).forEach(function (t) { t.classList.toggle("andado", n.hecha); }); // el tramo que sale de una misión completada se pinta
    });
    $("[data-mapa-cuenta]").textContent = listas === mis.length ? "¡Completaste las " + mis.length + " misiones!" : listas + " de " + mis.length + " misiones completadas. Puedes entrar a la que quieras.";
  }
  pintar();
  addEventListener("pageshow", function (e) { if (e.persisted) location.reload(); }); // al volver con «Atrás» desde una misión, el avance ya cambió
})();
