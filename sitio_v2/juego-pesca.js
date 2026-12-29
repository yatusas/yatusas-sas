"use strict";
// Minijuego · pesca: diez temporadas con una cuota. El stock crece según r·N·(1 − N/K); el rendimiento máximo sostenible está en K/2.
(function () {
  var h = UI.h, Z = Piezas, svgEl = Z.svg;
  JUEGOS.pesca = function (J, caja, terminar) {
    var K = J.K, r = J.r, N, total, hist, intentos = 0, puntos = 0;
    var svg = svgEl("svg", { viewBox: "0 0 480 300", class: "clima", role: "img" }), tit = h("h3", { tabindex: "-1" }), dato = h("p", {}), res = h("div", { "aria-live": "polite" }), pie = h("div", {});
    var sal = h("output", { for: "c-cuota" }), rango = h("input", { id: "c-cuota", type: "range", min: 0, max: J.maxima, step: 10, value: J.cuota }), barco = Z.boton("Pescar esta temporada", temporada);
    var control = h("div", { class: "controles" }, h("div", { class: "control" }, h("label", { for: "c-cuota" }, "Cuota de la temporada"), sal, rango), barco);
    caja.append(h("div", { class: "bioma-rejilla" }, h("div", {}, svg), h("div", {}, tit, dato, control, res, pie)));
    rango.addEventListener("input", cuota); function cuota() { sal.textContent = rango.value + " t"; rango.setAttribute("aria-valuetext", rango.value + " toneladas"); }
    function F(n) { n = Math.round(n); return n < 10000 ? String(n) : String(n).replace(/(\d{3})$/, "\u00a0$1"); }
    function X(i) { return 52 + i * 41; } function Y(v) { return 250 - v / K * 215; }
    function pintar() {
      svg.replaceChildren(); svgEl("rect", { x: 52, y: 35, width: 410, height: 215, fill: "#EAF6FB" }, svg); svgEl("rect", { x: 52, y: Y(J.critico), width: 410, height: 250 - Y(J.critico), fill: "#FBE3DE" }, svg);
      svgEl("path", { d: "M52 " + Y(K / 2) + "H462", fill: "none", stroke: "#5B7480", "stroke-width": 1.5, "stroke-dasharray": "6 5" }, svg);
      function t(x, y, s, a) { var e = svgEl("text", { x: x, y: y, class: "cl-num" }, svg); e.style.setProperty("text-anchor", a || "middle"); e.textContent = s; }
      t(456, 56, "franja roja: colapso", "end"); [0, K / 2, K].forEach(function (v) { t(46, Y(v) + 5, F(v), "end"); }); for (var i = 0; i <= 10; i += 2) t(X(i), 270, String(i)); t(257, 292, "Temporada"); t(4, 22, "Toneladas en el mar (línea) y pescadas (barras)", "start");
      hist.forEach(function (x, i) { if (x.c) svgEl("rect", { x: X(i) - 11, y: Y(x.c), width: 22, height: 250 - Y(x.c), rx: 3, fill: "#E07A2F" }, svg); });
      svgEl("path", { d: "M52 35V250H462", class: "cl-eje" }, svg); svgEl("path", { d: "M" + hist.map(function (x, i) { return X(i) + " " + Y(x.n); }).join("L"), fill: "none", stroke: "#0E6FA8", "stroke-width": 4, "stroke-linejoin": "round" }, svg);
      hist.forEach(function (x, i) { svgEl("circle", { cx: X(i), cy: Y(x.n), r: 5, fill: "#0E6FA8", stroke: "#fff", "stroke-width": 2 }, svg); });
      svg.setAttribute("aria-label", "Gráfico del stock. Temporada " + (hist.length - 1) + " de 10: quedan " + Math.round(N) + " toneladas de peces.");
    }
    function empezar() { N = J.stock; total = 0; hist = [{ n: N, c: 0 }]; tit.textContent = "Temporada 1 de 10"; dato.textContent = J.meta; control.hidden = false; res.replaceChildren(); rango.value = J.cuota; cuota(); pintar(); }
    function temporada() {
      var i = hist.length, malo = i === J.evento.temporada, crece = Math.round(r * N * (1 - N / K) * (malo ? J.evento.factor : 1)), c = Math.min(+rango.value, Math.round(N + crece)); N = Math.max(0, N + crece - c); total += c; hist.push({ n: N, c: c }); pintar();
      dato.textContent = (malo ? J.evento.texto + " " : "") + "Nacieron y crecieron " + crece + " t; pescaste " + c + " t. Quedan " + Math.round(N) + " t en el mar y llevas " + F(total) + " t pescadas.";
      if (N <= J.critico) return acabar(false, "¡La pesquería colapsó!", "Sacaste más de lo que el mar repone, año tras año. Quedan tan pocos peces que casi no nacen nuevos.");
      if (i < 10) { tit.textContent = "Temporada " + (i + 1) + " de 10"; return; }
      if (total < J.captura) return acabar(false, "Alcanzó para pocas familias", "El mar está sano, pero pescaste " + total + " t y la meta era " + J.captura + " t. Busca la cuota que iguala al crecimiento.");
      if (N < J.minimo) return acabar(false, "El stock quedó débil", "Cumpliste con la pesca, pero quedaron " + Math.round(N) + " t, menos de las " + J.minimo + " t necesarias. No podrías repetirlo.");
      acabar(true, "¡Pesca sostenible!", "Pescaste " + F(total) + " t en diez temporadas y el mar puede seguir dando lo mismo. Tu cuota se acercó al rendimiento máximo sostenible: " + Math.round(r * K / 4) + " t por temporada.");
    }
    function acabar(ok, t, x) {
      control.hidden = true; tit.textContent = "Fin de la partida"; var b;
      if (!ok) { intentos++; b = Z.boton("Intentar otra vez", function () { empezar(); tit.focus({ preventScroll: true }); Z.mostrar(svg); }); }
      else { puntos = intentos ? 45 : 60; b = Z.boton("Siguiente", function () { res.replaceChildren(); dato.textContent = ""; Z.preguntas(J.preguntas, pie, function (p) { puntos += p; tit.textContent = "¡Completo! +" + puntos + " XP"; return terminar(puntos); }); }); }
      res.replaceChildren(Z.resultado(ok, t, x), b); b.focus({ preventScroll: true }); Z.mostrar(b);
    }
    empezar();
  };
})();
