"use strict";
(function () {
  var $ = UI.$, $$ = UI.$$, h = UI.h, Z = Piezas, svgEl = Z.svg;
  // ================================================================ H · decide y mira qué pasa (rosquilla)
  JUEGOS.decide = function (J, caja, terminar) {
    var k = 0, puntos = 0, N = J.sectores.length, C = 170, estado = J.sectores.map(function () { return { s: 0, e: 0 }; });
    var svg = svgEl("svg", { viewBox: "0 0 340 340", class: "dona", role: "img" }), lado = h("div", { class: "dona-lado" });
    function pt(r, a) { return (C + r * Math.sin(a)).toFixed(1) + " " + (C - r * Math.cos(a)).toFixed(1); }
    function trozo(r0, r1, i) { var g = .025, a = 2 * Math.PI * i / N + g, b = 2 * Math.PI * (i + 1) / N - g; return "M" + pt(r1, a) + "A" + r1 + " " + r1 + " 0 0 1 " + pt(r1, b) + "L" + pt(r0, b) + "A" + r0 + " " + r0 + " 0 0 0 " + pt(r0, a) + "Z"; }
    J.sectores.forEach(function (s, i) {
      svgEl("path", { d: trozo(122, 160, i), class: "d-techo", "data-i": i }, svg); svgEl("path", { d: trozo(54, 118, i), class: "d-anillo", "data-i": i }, svg); svgEl("path", { d: trozo(12, 50, i), class: "d-base", "data-i": i }, svg);
      var a = 2 * Math.PI * (i + .5) / N, p = pt(87, a).split(" "), t = svgEl("text", { x: p[0], y: +p[1] + 5, class: "d-rot", "data-i": i }, svg); t.textContent = s.t;
    });
    function pintar() {
      estado.forEach(function (x, i) { $$("[data-i='" + i + "']", svg).forEach(function (e) {
        if (e.matches(".d-techo")) e.classList.toggle("falla", !x.e); if (e.matches(".d-base")) e.classList.toggle("falla", !x.s);
        if (e.matches(".d-anillo")) e.classList.toggle("logrado", !!(x.s && x.e)); e.classList.toggle("actual", i === k); }); });
      var ok = estado.filter(function (x) { return x.s && x.e; }).length; svg.setAttribute("aria-label", "Rosquilla de la ciudad: " + ok + " de " + N + " sectores en equilibrio");
    }
    caja.append(h("div", { class: "dona-rejilla" }, h("div", { class: "dona-caja" }, svg, h("p", { class: "ayuda" }, "Rojo adentro: a la gente le falta algo. Rojo afuera: la naturaleza no alcanza a reponerse.")), lado));
    function señal(nombre, ok, si, no) { return h("span", { class: "senal " + (ok ? "bien" : "mal") }, nombre + ": " + (ok ? si + " ✓" : no + " ✕")); }
    function decidir(foco) {
      var s = J.sectores[k], op = Z.mezclar(s.opciones), salida = h("div", { "aria-live": "polite" }), buena = op.findIndex(function (o) { return o.s && o.e; });
      var t = h("h3", { tabindex: "-1" }, s.t + ": " + s.situacion);
      lado.replaceChildren(h("p", { class: "ayuda" }, "Decisión " + (k + 1) + " de " + N), t, Z.elegir(op.map(function (o) { return o.t; }), buena, function (ok, fallos, cj, j) {
        var o = op[j]; estado[k] = { s: o.s, e: o.e }; pintar();
        salida.replaceChildren(h("p", { class: "senales" }, señal("Personas", o.s, "alcanza", "falta"), señal("Naturaleza", o.e, "se repone", "se agota")), Z.resultado(ok, ok ? "¡En equilibrio!" : "Prueba otra decisión", o.por));
        if (!ok) { Z.mostrar(salida); return; }
        $$("button", cj).forEach(function (b) { b.disabled = true; }); puntos += fallos ? 10 : 20;
        var b; if (k + 1 < N) b = Z.boton("Siguiente decisión", function () { k++; decidir(true); });
        else { k = -1; pintar(); b = terminar(puntos); $(".resultado h3", salida).textContent = "¡Completo! +" + puntos + " XP"; }
        salida.append(b); b.focus({ preventScroll: true }); Z.mostrar(b);
      }), salida);
      pintar(); if (foco) { t.focus({ preventScroll: true }); if (caja.getBoundingClientRect().top < 0) $(".dona-rejilla", caja).scrollIntoView({ block: "start", behavior: UI.reducir ? "auto" : "smooth" }); }
    }
    decidir(false);
  };
})();
