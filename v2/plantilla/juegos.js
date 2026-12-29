"use strict";
// Plantillas de minijuego. Cada una recibe (J, caja, terminar): los datos, dónde dibujarse y terminar(puntos), que devuelve el botón final.
(function () {
  var $ = UI.$, $$ = UI.$$, h = UI.h, Z = Piezas, svgEl = Z.svg;
  window.JUEGOS = {};

  // ================================================================ A · arma el sistema
  JUEGOS["arma-el-sistema"] = function (J, caja, terminar) {
    var FLECHAS = {
      fotosintesis: "M56 62V184", respiracion: "M142 184V62", lluvia: "M324 62V284", caida: "M166 222H232Q262 222 262 284",
      descomposicion: "M286 352V360Q286 392 256 392H166", absorcion: "M90 352V260", lixiviacion: "M90 424V494"
    };
    var tablero = h("div", { class: "tablero" }), svg = svgEl("svg", { viewBox: "0 0 360 540", "aria-hidden": "true" }, tablero);
    svgEl("rect", { x: 0, y: 0, width: 360, height: 54, rx: 14, class: "tb-aire" }, svg); svgEl("rect", { x: 0, y: 500, width: 360, height: 40, rx: 14, class: "tb-agua" }, svg);
    svgEl("rect", { x: 6, y: 96, width: 348, height: 350, rx: 20, class: "tb-limite" }, svg);
    Object.keys(FLECHAS).forEach(function (k) {
      svgEl("path", { d: "M0 0L10 5L0 10z", class: "tb-punta f-" + k }, svgEl("marker", { id: "p-" + k, viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 5, markerHeight: 5, orient: "auto" }, svg));
      svgEl("path", { d: FLECHAS[k], class: "tb-flecha f-" + k, "marker-end": "url(#p-" + k + ")" }, svg);
    });
    var ronda = 0, puntos = 0, elegida = null, fallos = {}, casillas = {};
    tablero.append(h("p", { class: "tb-rot aire" }, J.fuera[0]), h("p", { class: "tb-rot rios" }, J.fuera[1]));
    var tit = h("h3", {}), pista = h("p", {}), bandeja = h("div", { class: "bandeja", role: "group", "aria-label": "Piezas" }), aviso = h("div", { class: "tb-aviso", "aria-live": "polite" });
    J.rondas.forEach(function (r, n) { r.piezas.forEach(function (p) {
      var c = h("button", { type: "button", class: "casilla c-" + p.id + (n ? " es-flujo" : " es-caja"), "data-casilla": p.id, clic: function () { if (elegida) poner(elegida, p.id); else aviso.replaceChildren(h("p", {}, "Primero elige una pieza.")); } }, "?");
      c.disabled = n > 0; casillas[p.id] = c; tablero.append(c);
    }); });
    caja.append(h("div", { class: "juego-rejilla" }, tablero, h("div", { class: "juego-lado" }, tit, pista, h("div", { class: "juego-pie" }, bandeja, aviso))));

    function empezar() {
      var R = J.rondas[ronda]; tit.textContent = R.titulo; pista.textContent = R.pista; elegida = null;
      // cada casilla vacía se distingue también para quien usa lector de pantalla
      R.piezas.forEach(function (p) { casillas[p.id].disabled = false; casillas[p.id].setAttribute("aria-label", "Casilla vacía. " + p.pista); });
      bandeja.replaceChildren.apply(bandeja, Z.mezclar(R.piezas).map(ficha));
    }
    function marcar(p) { elegida = p; $$(".ficha", bandeja).forEach(function (f) { f.setAttribute("aria-pressed", f.dataset.pieza === (p && p.id) ? "true" : "false"); }); tablero.classList.toggle("esperando", !!p); }
    function ficha(p) {
      var f = h("button", { type: "button", class: "ficha", "data-pieza": p.id, "aria-pressed": "false" }, p.t);
      f.addEventListener("click", function () {
        if (f.dataset.solto) return;
        marcar(elegida === p ? null : p);
        if (elegida && tablero.getBoundingClientRect().bottom > innerHeight - 170) tablero.scrollIntoView({ block: "start", behavior: UI.reducir ? "auto" : "smooth" });
      });
      Z.arrastrable(f, { empezar: function () { marcar(p); }, destinos: function () { return $$(".casilla:not(:disabled)", tablero); }, soltar: function (c) { poner(p, c.dataset.casilla); } });
      return f;
    }
    function poner(p, id) {
      var c = casillas[id];
      if (p.id !== id) { fallos[p.id] = 1; Z.tiembla(c); aviso.replaceChildren(Z.resultado(false, p.t + " no va ahí", p.pista)); return; }
      c.textContent = p.t; c.removeAttribute("aria-label"); c.disabled = true;
      var tipo = p.f === undefined ? "caja" : p.f ? "transforma" : "transfiere"; c.classList.add("puesta", tipo);
      $$(".f-" + p.id, svg).forEach(function (e) { e.classList.add(tipo); });
      puntos += fallos[p.id] ? 5 : 10; marcar(null);
      $$(".ficha", bandeja).forEach(function (f) { if (f.dataset.pieza === p.id) f.remove(); });
      aviso.replaceChildren(Z.resultado(true, p.t, p.por));
      if (bandeja.children.length) { bandeja.children[0].focus({ preventScroll: true }); return; }
      if (++ronda < J.rondas.length) { empezar(); return; }
      tit.textContent = "¡Completo! +" + puntos + " XP"; pista.textContent = "En naranja, las transformaciones; en azul, las transferencias.";
      var b = terminar(puntos); bandeja.replaceChildren(b); b.focus({ preventScroll: true });
    }
    empezar();
  };

  // ================================================================ B · clasifica en grupos o en una escala (de a una tarjeta)
  JUEGOS.clasifica = function (J, caja, terminar) {
    var ronda = 0, n = 0, puntos = 0, limpio = true, pila = [], cestos = [], total = J.rondas.reduce(function (s, r) { return s + r.items.length; }, 0), hechas = 0;
    var tit = h("h3", {}), pista = h("p", {}), cuenta = h("p", { class: "ayuda" }), mesa = h("div", { class: "mesa" }), zona = h("div", { class: "cestos" }), aviso = h("div", { class: "cl-aviso", "aria-live": "polite" });
    caja.append(tit, pista, cuenta, mesa, zona, aviso);
    function empezar() {
      var R = J.rondas[ronda]; tit.textContent = R.titulo; pista.textContent = R.pista; pila = Z.mezclar(R.items); n = 0;
      zona.className = "cestos n" + R.grupos.length + (R.escala ? " escala" : "");
      cestos = R.grupos.map(function (g, k) {
        return h("div", { class: "cesto g" + k, "data-g": k }, h("button", { type: "button", clic: function () { poner(k); } }, g), h("ul", { "aria-label": "Tarjetas en " + g }));
      });
      zona.replaceChildren.apply(zona, cestos); tarjeta();
    }
    function tarjeta() {
      var it = pila[n], c = h("div", { class: "carta-juego" }, it.t); limpio = true;
      cuenta.textContent = "Tarjeta " + (hechas + 1) + " de " + total; mesa.replaceChildren(c);
      Z.arrastrable(c, { destinos: function () { return cestos; }, soltar: function (d) { poner(+d.dataset.g); } });
    }
    function poner(k) {
      var it = pila[n]; if (!it) return;
      if (k !== it.g) { limpio = false; Z.tiembla($(".carta-juego", mesa)); aviso.replaceChildren(Z.resultado(false, "Ahí no va", it.pista)); return; }
      puntos += limpio ? 10 : 5; hechas++; n++;
      $("ul", cestos[k]).append(h("li", {}, it.t)); aviso.replaceChildren(Z.resultado(true, J.rondas[ronda].grupos[k], it.por));
      if (n < pila.length) { tarjeta(); return; }
      pila = []; cuenta.textContent = "";
      if (ronda + 1 < J.rondas.length) { var s = Z.boton("Siguiente ronda", function () { ronda++; aviso.replaceChildren(); empezar(); $("button", zona).focus({ preventScroll: true }); }); mesa.replaceChildren(s); s.focus({ preventScroll: true }); Z.mostrar(s); return; }
      tit.textContent = "¡Completo! +" + puntos + " XP"; pista.textContent = "";
      var b = terminar(puntos); mesa.replaceChildren(b); b.focus({ preventScroll: true }); Z.mostrar(b);
    }
    empezar();
  };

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
