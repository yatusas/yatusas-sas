"use strict";
// Minijuego · captura, marcado y recaptura: la población está escondida en 12 zonas; se estima con (M × N) ÷ R.
(function () {
  var $ = UI.$, $$ = UI.$$, h = UI.h, Z = Piezas, svgEl = Z.svg, ZONAS = 12;
  JUEGOS.recaptura = function (J, caja, terminar) {
    var uno = J.animal[0], varios = J.animal[1], bichos = [], salida = 1, redes = J.redes, M = 0, N = 0, R = 0, puntos = 0;
    for (var i = 0; i < J.poblacion - 6 + Math.floor(Math.random() * 13); i++) bichos.push({ m: false });
    var total = bichos.length, tit = h("h3", { tabindex: "-1" }), pista = h("p", {}), campo = h("div", { class: "campo", role: "group", "aria-label": "Zonas del bosque" });
    var datos = h("dl", { class: "marcas" }), pie = h("div", { "aria-live": "polite" });
    caja.append(h("div", { class: "recaptura" }, h("div", {}, campo), h("div", {}, tit, pista, datos, pie)));
    function dato(a, b, c) { return h("div", { "data-dato": a }, h("dt", {}, a + " · " + c), h("dd", {}, b)); }
    function cuenta() {
      datos.replaceChildren(dato("M", String(M), "marcados"));
      if (salida === 2) datos.append(dato("N", String(N), "capturados después"), dato("R", String(R), "con marca"));
    }
    function hojas(b) { // la zona tapada por hojas
      var s = svgEl("svg", { viewBox: "0 0 60 60", "aria-hidden": "true" }, b);
      [[8, 40, -30], [22, 26, 20], [38, 42, -10], [44, 22, 50], [18, 52, 70], [34, 14, -60]].forEach(function (p, k) { svgEl("path", { d: "M0 0C2-11 12-15 20-13C20-4 12 5 0 0z", transform: "translate(" + p[0] + " " + p[1] + ") rotate(" + p[2] + ")", class: "hoja" + k % 3 }, s); });
    }
    function esconder() { // reparte a los animales al azar y tapa todo
      bichos.forEach(function (b) { b.z = Math.floor(Math.random() * ZONAS); });
      campo.replaceChildren(); redes = J.redes;
      for (var z = 0; z < ZONAS; z++) (function (z) {
        var b = h("button", { type: "button", class: "zona", "aria-label": "Lanzar la red en la zona " + (z + 1), clic: function () { red(z, b); } }); hojas(b); campo.append(b);
      })(z);
    }
    function red(z, b) {
      var aqui = bichos.filter(function (x) { return x.z === z; }), marcados = aqui.filter(function (x) { return x.m; }).length;
      b.disabled = true; b.classList.add("abierta"); b.setAttribute("aria-label", "Zona " + (z + 1) + ": " + aqui.length + " " + (aqui.length === 1 ? uno : varios) + (salida === 2 ? ", " + marcados + " con marca" : "")); b.replaceChildren();
      var s = svgEl("svg", { viewBox: "0 0 60 60", "aria-hidden": "true" }, b), lado = Math.max(2, Math.ceil(Math.sqrt(aqui.length))), p = 60 / lado, e = Math.min(1, p / 25), sube = (lado - Math.ceil(aqui.length / lado)) / 2;
      aqui.forEach(function (x, k) {
        var g = svgEl("g", { transform: "translate(" + (k % lado + .5) * p + " " + ((Math.floor(k / lado) + .5 + sube) * p + e) + ") scale(" + e + ")", class: "bicho" + (x.m || salida === 1 ? " con-marca" : "") }, s);
        svgEl("path", { d: "M-7-4L-10-6M-7 1H-11M-7 5L-10 8M7-4L10-6M7 1H11M7 5L10 8" }, g); svgEl("circle", { cx: 0, cy: -7, r: 3.4 }, g); svgEl("ellipse", { cx: 0, cy: 1, rx: 7, ry: 8 }, g); svgEl("circle", { cx: 0, cy: 1, r: 3.6, class: "marca" }, g);
      });
      redes--;
      if (salida === 1) { M += aqui.length; aqui.forEach(function (x) { x.m = true; }); } else { N += aqui.length; R += marcados; }
      cuenta();
      if (redes > 0 || (salida === 1 ? !M : !R) && $$(".zona:not(:disabled)", campo).length) { pista.textContent = redes > 0 ? "Te " + (redes === 1 ? "queda 1 red" : "quedan " + redes + " redes") + "." : "Todavía no hay ninguno con marca. Lanza una red más."; return; }
      $$(".zona", campo).forEach(function (x) { x.disabled = true; });
      if (salida === 1) {
        tit.textContent = "Marcaste " + M + " " + varios; pista.textContent = "Los pintas con un punto que no los daña y los sueltas donde estaban.";
        poner(Z.boton("Esperar unos días", function () { salida = 2; tit.textContent = "Segunda salida"; pista.textContent = "Ya se mezclaron con el resto. Lanza otra vez tus " + J.redes + " redes."; pie.replaceChildren(); esconder(); cuenta(); tit.focus({ preventScroll: true }); Z.mostrar(campo); }));
      } else calcular();
    }
    function poner(b) { pie.replaceChildren(b); b.focus({ preventScroll: true }); Z.mostrar(b); }
    function calcular() {
      var N0 = Math.round(M * N / R), op = Z.mezclar([["(M × N) ÷ R = (" + M + " × " + N + ") ÷ " + R + " ≈ " + N0, 1], ["(M × R) ÷ N = (" + M + " × " + R + ") ÷ " + N + " ≈ " + Math.round(M * R / N), 0], ["M + N − R = " + M + " + " + N + " − " + R + " = " + (M + N - R), 0]]);
      tit.textContent = "¿Cuántos " + varios + " hay en total?"; pista.textContent = "Elige el cálculo con el índice de Lincoln.";
      var res = h("div", {}), malas = { 0: 1 };
      pie.replaceChildren(Z.elegir(op.map(function (o) { return o[0]; }), op.findIndex(function (o) { return o[1]; }), function (ok, fallos, cj) {
        if (!ok) { res.replaceChildren(Z.resultado(false, "Ese cálculo no", "Compara: la parte marcada en la segunda captura (R de N) debe parecerse a la parte marcada en toda la población.")); Z.mostrar(res); return; }
        puntos += fallos ? 20 : 40; $$("button", cj).forEach(function (b) { b.disabled = true; });
        var b = Z.boton("Siguiente", function () { pregunta(0); });
        res.replaceChildren(Z.resultado(true, "Estimas unos " + N0 + " " + varios, "En este bosque había " + total + ". " + (Math.abs(N0 / total - 1) <= .3 ? "Es una estimación: se acerca, pero no tiene que dar exacto." : "Esta vez te alejaste: R fue " + R + " y, con tan pocos animales, el azar pesa mucho. Con muestras más grandes la estimación mejora.")), b); b.focus({ preventScroll: true }); Z.mostrar(b);
      }), res);
    }
    function pregunta(k) {
      var Q = J.preguntas[k], res = h("div", {}), fin = k === J.preguntas.length - 1; tit.textContent = Q.pregunta; pista.textContent = "";
      pie.replaceChildren(Z.elegir(Q.opciones, Q.correcta, function (ok, fallos, cj) {
        if (!ok) { res.replaceChildren(Z.resultado(false, "Todavía no", "Recuerda los supuestos del método y mira la fórmula.")); Z.mostrar(res); return; }
        puntos += fallos ? 15 : 30; $$("button", cj).forEach(function (b) { b.disabled = true; });
        var b; if (fin) { tit.textContent = "¡Completo! +" + puntos + " XP"; b = terminar(puntos); } else b = Z.boton("Siguiente", function () { pregunta(k + 1); });
        res.replaceChildren(Z.resultado(true, "¡Correcto!", Q.explicacion), b); b.focus({ preventScroll: true }); Z.mostrar(b);
      }), res);
      tit.focus({ preventScroll: true });
    }
    tit.textContent = "Primera salida"; pista.textContent = "Tienes " + J.redes + " redes. Toca una zona para lanzar la primera."; esconder(); cuenta();
  };
})();
