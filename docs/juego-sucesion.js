"use strict";
// Minijuego · sucesión: cada decisión correcta hace crecer la escena y mueve las barras.
(function () {
  var $ = UI.$, $$ = UI.$$, h = UI.h, Z = Piezas, svgEl = Z.svg;
  var SUELO = [0, 7, 18, 32, 52, 46, 48]; // grosor del suelo en cada escena
  JUEGOS.sucesion = function (J, caja, terminar) {
    var k = 0, puntos = 0, barras = [], svg = svgEl("svg", { viewBox: "0 0 480 270", class: "escena", role: "img" });
    var nombres = ["roca desnuda", "líquenes y musgos sobre la roca", "gramíneas sobre un suelo delgado", "arbustos entre los pastos", "bosque con varios estratos", "bosque quemado con el suelo intacto", "hierbas y arbustos que rebrotan entre troncos quemados"];
    var medidas = h("dl", { class: "medidas" }, J.medidas.map(function (m, i) { var b = barras[i] = h("span", {}); return h("div", {}, h("dt", {}, m), h("dd", { role: "img" }, b)); }));
    var lado = h("div", {}); caja.append(h("div", { class: "sucesion-rejilla" }, h("div", {}, svg, medidas), lado));
    function medir(v) { v.forEach(function (n, i) { barras[i].style.setProperty("width", n + "%"); barras[i].parentNode.setAttribute("aria-label", n < 6 ? "casi nada" : n < 35 ? "bajo" : n < 70 ? "medio" : "alto"); }); }
    function planta(tipo, x, y, e) {
      var g = svgEl("g", { transform: "translate(" + x + " " + y + ") scale(" + (e || 1) + ")", class: "pl pl-" + tipo }, svg);
      if (tipo === "liquen") { svgEl("ellipse", { cx: 0, cy: 1, rx: 13, ry: 5, class: "v1" }, g); svgEl("ellipse", { cx: 11, cy: 2, rx: 7, ry: 4, class: "v4" }, g); }
      else if (tipo === "pasto") svgEl("path", { d: "M-8 0Q-9-14-14-20M-3 0Q-3-18-6-28M2 0Q3-18 6-30M7 0Q9-12 14-19", class: "tallo" }, g);
      else if (tipo === "arbusto") { svgEl("path", { d: "M0 0V-16M0-8L-9-18M0-8L9-18", class: "rama" }, g); [[-13, -24, 12], [0, -32, 15], [14, -23, 12]].forEach(function (c, i) { svgEl("circle", { cx: c[0], cy: c[1], r: c[2], class: i % 2 ? "v2" : "v1" }, g); }); }
      else if (tipo === "arbol") { svgEl("path", { d: "M-5 0Q-3-40-4-70H4Q3-40 6 0z", class: "tronco" }, g); [[-22, -78, 22], [20, -76, 21], [0, -98, 28], [-2, -72, 20]].forEach(function (c, i) { svgEl("circle", { cx: c[0], cy: c[1], r: c[2], class: "v" + (i % 3 + 1) }, g); }); }
      else svgEl("path", { d: "M-5 0L-3-62L0-50L4-70L6 0zM-2-34L-16-50M3-40L15-52", class: "quemado" }, g);
    }
    function escena(n) {
      var s = SUELO[n], y = 222 - s; svg.replaceChildren(); svg.setAttribute("aria-label", "Escena: " + nombres[n]);
      svgEl("rect", { width: 480, height: 270, class: n === 5 ? "cielo-humo" : "cielo" }, svg); svgEl("circle", { cx: 420, cy: 46, r: 22, class: "sol" }, svg);
      svgEl("path", { d: "M0 222L60 214L130 223L210 215L300 224L380 215L480 222V270H0z", class: "roca" }, svg); svgEl("path", { d: "M40 246l26-8M170 250l30-10M300 244l24 8M410 250l28-9", class: "grieta" }, svg);
      if (s) svgEl("path", { d: "M0 " + y + "Q120 " + (y - 6) + " 240 " + y + "T480 " + y + "V222L380 215L300 224L210 215L130 223L60 214L0 222z", class: "suelo" }, svg);
      var P = [];
      if (n === 1) [40, 105, 170, 250, 330, 410].forEach(function (x, i) { P.push(["liquen", x, y + 3, .9 + i % 3 * .2]); });
      if (n === 2) for (var i = 0; i < 17; i++) P.push(["pasto", 16 + i * 28, y + 2, .8 + i % 3 * .22]);
      if (n === 3) { for (i = 0; i < 9; i++) P.push(["pasto", 20 + i * 54, y + 2, .85]); [70, 165, 255, 350, 435].forEach(function (x, j) { P.push(["arbusto", x, y + 2, 1 + j % 2 * .35]); }); }
      if (n === 4) { [55, 215, 375].forEach(function (x) { P.push(["arbol", x, y + 2, 1.12]); }); [135, 298, 448].forEach(function (x) { P.push(["arbol", x, y + 3, .85]); }); [95, 255, 335].forEach(function (x) { P.push(["arbusto", x, y + 3, .8]); }); [20, 175, 415].forEach(function (x) { P.push(["pasto", x, y + 3, .8]); }); }
      if (n >= 5) [55, 135, 215, 298, 375, 448].forEach(function (x, j) { P.push(["quemado", x, y + 2, 1 - j % 2 * .25]); });
      if (n === 6) { for (i = 0; i < 12; i++) P.push(["pasto", 20 + i * 40, y + 2, .9]); [95, 180, 260, 335, 415].forEach(function (x, j) { P.push(["arbusto", x, y + 2, .8 + j % 2 * .25]); }); }
      P.forEach(function (p) { planta.apply(null, p); });
    }
    function etapa(foco) {
      var E = J.etapas[k], op = Z.mezclar(E.opciones), res = h("div", { "aria-live": "polite" }), t = h("h3", { tabindex: "-1" }, E.situacion);
      if (E.antes) { escena(E.antes.escena); medir(E.antes.medidas); }
      lado.replaceChildren(h("p", { class: "ayuda" }, "Etapa " + (k + 1) + " de " + J.etapas.length), t, Z.elegir(op.map(function (o) { return o.t; }), op.findIndex(function (o) { return o.ok; }), function (ok, f, cj, j) {
        res.replaceChildren(Z.resultado(ok, ok ? "¡Prospera!" : "No prospera", op[j].por)); if (!ok) { Z.mostrar(res); return; }
        puntos += f ? E.xp / 2 : E.xp; escena(E.escena); medir(E.medidas); $$("button", cj).forEach(function (b) { b.disabled = true; });
        var b; if (k + 1 < J.etapas.length) b = Z.boton("Seguir", function () { k++; etapa(true); }); else { $(".resultado h3", res).textContent = "¡Completo! +" + puntos + " XP"; b = terminar(puntos); }
        res.append(b); b.focus({ preventScroll: true }); Z.mostrar(b);
      }), res);
      if (foco) { t.focus({ preventScroll: true }); Z.mostrar(svg); }
    }
    escena(0); medir(J.inicio); etapa(false);
  };
})();
