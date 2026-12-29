"use strict";
// Minijuego · fabrica un bioma: dos controles (temperatura y lluvia) mueven un punto en el climograma simplificado.
(function () {
  var $$ = UI.$$, h = UI.h, Z = Piezas, svgEl = Z.svg;
  var X = function (t) { return 54 + (t + 15) * 8.6; }, Y = function (p) { return 262 - p * .056; };
  function menos(n) { return String(n).replace("-", "−"); }
  JUEGOS.bioma = function (J, caja, terminar) {
    var E = J.encargos, k = 0, puntos = 0, limpio = true, T = 10, P = 1000;
    var svg = svgEl("svg", { viewBox: "0 0 460 312", class: "clima", role: "img" }), zonas = {};
    J.biomas.forEach(function (b) {
      var g = zonas[b.id] = svgEl("g", { class: "cl-zona" }, svg), z0 = b.zonas[0];
      b.zonas.forEach(function (z) { svgEl("rect", { x: X(z[0]), y: Y(z[3]), width: X(z[1]) - X(z[0]), height: Y(z[2]) - Y(z[3]), fill: b.c }, g); });
      var cx = (X(z0[0]) + X(z0[1])) / 2, alto = Y(z0[2]) - Y(z0[3]); b.t.split(" ").forEach(function (w, i) { svgEl("text", { x: cx, y: alto < 60 ? Y(z0[3]) + alto / 2 + 6 : Y(z0[3]) + 24 + i * 19 }, g).textContent = w; });
    });
    svgEl("path", { d: "M54 8V262H446", class: "cl-eje" }, svg);
    [-10, 0, 10, 20, 30].forEach(function (t) { svgEl("text", { x: X(t), y: 280, class: "cl-num" }, svg).textContent = menos(t); });
    [0, 1000, 2000, 3000, 4000].forEach(function (p) { svgEl("text", { x: 48, y: Y(p) + 5, class: "cl-num fin" }, svg).textContent = p; });
    svgEl("text", { x: 250, y: 303, class: "cl-num" }, svg).textContent = "Temperatura media (°C) y lluvia (mm al año)";
    var guia = svgEl("path", { class: "cl-guia" }, svg), punto = svgEl("circle", { r: 9, class: "cl-punto" }, svg);
    function control(id, rotulo, min, max, paso, valor, alMover) {
      var s = h("output", { for: id }), i = h("input", { type: "range", id: id, min: min, max: max, step: paso, value: valor }); i.value = valor;
      i.addEventListener("input", function () { alMover(+i.value); }); return { caja: h("div", { class: "control" }, h("label", { for: id }, rotulo), s, i), i: i, s: s };
    }
    var ct = control("c-temp", "Temperatura media", -15, 30, 1, T, function (v) { T = v; pintar(); }), cp = control("c-lluvia", "Lluvia al año", 0, 4400, 100, P, function (v) { P = v; pintar(); });
    var tit = h("h3", { tabindex: "-1" }), guiaTxt = h("p", { class: "ayuda" }), pie = h("div", { "aria-live": "polite" }), probar = Z.boton("Probar este clima", prueba), mandos = h("div", { class: "controles" }, ct.caja, cp.caja, probar);
    caja.append(h("div", { class: "bioma-rejilla" }, h("div", {}, svg), h("div", {}, guiaTxt, tit, mandos, pie)));
    function cual(t, p) { return J.biomas.filter(function (b) { return b.zonas.some(function (z) { return t >= z[0] && t <= z[1] && p >= z[2] && p <= z[3]; }); }); }
    function pintar() {
      punto.setAttribute("cx", X(T)); punto.setAttribute("cy", Y(P)); guia.setAttribute("d", "M54 " + Y(P) + "H" + X(T) + "V262");
      ct.s.textContent = menos(T) + " °C"; cp.s.textContent = P + " mm"; ct.i.setAttribute("aria-valuetext", ct.s.textContent); cp.i.setAttribute("aria-valuetext", cp.s.textContent);
      svg.setAttribute("aria-label", "Gráfico de temperatura y lluvia. Tu clima: " + menos(T) + " °C y " + P + " mm al año.");
    }
    function encargo(foco) { limpio = true; var b = J.biomas.find(function (x) { return x.id === E[k].id; }); guiaTxt.textContent = "Bioma " + (k + 1) + " de " + E.length; tit.textContent = "Crea este bioma: " + b.t.toLowerCase(); mandos.hidden = false; pie.replaceChildren(); if (foco) { tit.focus({ preventScroll: true }); Z.mostrar(svg); } }
    function prueba() {
      var meta = J.biomas.find(function (x) { return x.id === E[k].id; }), aqui = cual(T, P), z = meta.zonas[0];
      if (aqui.indexOf(meta) < 0) {
        limpio = false; if (aqui[0]) zonas[aqui[0].id].classList.add("vista-zona");
        var f = []; if (T < z[0]) f.push("más calor"); if (T > z[1]) f.push("más frío"); if (P < z[2]) f.push("más lluvia"); if (P > z[3]) f.push("menos lluvia");
        pie.replaceChildren(Z.resultado(false, aqui[0] ? "Con ese clima crece: " + aqui[0].t.toLowerCase() : "Ese clima es muy raro en la Tierra", "Te falta " + f.join(" y ") + ".")); Z.mostrar(pie); return;
      }
      puntos += limpio ? 16 : 8; zonas[meta.id].classList.add("vista-zona"); mandos.hidden = true;
      var b = Z.boton(k + 1 < E.length ? "Siguiente bioma" : "Ahora, calienta el planeta", function () { if (++k < E.length) encargo(true); else calor(); });
      pie.replaceChildren(Z.resultado(true, "¡Apareció! " + meta.t, E[k].por), b); b.focus({ preventScroll: true }); Z.mostrar(b);
    }
    function calor() {
      var C = J.calentamiento, res = h("div", {}); T = C.t; P = C.p; pintar(); guiaTxt.textContent = "Última prueba"; tit.textContent = C.pregunta;
      pie.replaceChildren(Z.elegir(C.opciones, C.correcta, function (ok, f, cj) {
        if (!ok) { res.replaceChildren(Z.resultado(false, "Todavía no", "Imagina que el punto se mueve 4 °C hacia la derecha, sin cambiar la lluvia.")); Z.mostrar(res); return; }
        puntos += f ? 10 : 20; T = C.t + C.sube; pintar(); $$("button", cj).forEach(function (b) { b.disabled = true; }); $$(".cl-zona", svg).forEach(function (z) { z.classList.add("vista-zona"); });
        guiaTxt.textContent = "¡Completo! +" + puntos + " XP"; var b = terminar(puntos); res.replaceChildren(Z.resultado(true, "¡Correcto!", C.explicacion), b); b.focus({ preventScroll: true }); Z.mostrar(b);
      }), res); tit.focus({ preventScroll: true }); Z.mostrar(svg);
    }
    pintar(); encargo(false);
  };
})();
