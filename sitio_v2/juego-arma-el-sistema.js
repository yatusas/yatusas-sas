"use strict";
// Minijuego A · arma el sistema. J.mapa describe el tablero (360 × 540): bandas, flechas, puntos de cada pieza y piezas fijas.
(function () {
  var $$ = UI.$$, h = UI.h, Z = Piezas, svgEl = Z.svg;
  JUEGOS["arma-el-sistema"] = function (J, caja, terminar) {
    var M = J.mapa, tablero = h("div", { class: "tablero" }), svg = svgEl("svg", { viewBox: "0 0 360 540", "aria-hidden": "true" }, tablero);
    function lugar(e, x, y) { e.style.setProperty("left", x / 3.6 + "%"); e.style.setProperty("top", y / 5.4 + "%"); }
    function flecha(id, d, fija, doble) {
      var c = fija ? "tb-fija" : "f-" + id;
      svgEl("path", { d: "M0 0L10 5L0 10z", class: "tb-punta " + c }, svgEl("marker", { id: "p-" + id, viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 5, markerHeight: 5, orient: "auto-start-reverse" }, svg));
      var p = svgEl("path", { d: d, class: "tb-flecha " + c, "marker-end": "url(#p-" + id + ")" }, svg); if (doble) p.setAttribute("marker-start", "url(#p-" + id + ")");
    }
    M.bandas.forEach(function (b) {
      svgEl("rect", { x: 0, y: b.y, width: 360, height: b.h, rx: 14, class: "tb-" + b.c }, svg);
      var r = h("p", { class: "tb-rot" }, b.t); lugar(r, 180, b.y + b.h / 2); tablero.append(r);
    });
    if (M.limite) svgEl("rect", { x: M.limite[0], y: M.limite[1], width: M.limite[2], height: M.limite[3], rx: 20, class: "tb-limite" }, svg);
    Object.keys(M.flechas).forEach(function (k) { flecha(k, M.flechas[k]); });
    function tamano(e) { e.style.setProperty("width", M.caja[0] / 3.6 + "%"); e.style.setProperty("height", M.caja[1] / 5.4 + "%"); }
    (M.fijas || []).forEach(function (f, i) {
      if (f.d) flecha("fija" + i, f.d, true, f.doble);
      var e = h("p", { class: "tb-fijo" + (f.caja ? " es-caja" : "") }, f.t); lugar(e, f.x, f.y); if (f.caja) tamano(e); tablero.append(e);
    });
    var ronda = 0, puntos = 0, elegida = null, fallos = {}, casillas = {};
    var tit = h("h3", {}), pista = h("p", {}), bandeja = h("div", { class: "bandeja", role: "group", "aria-label": "Piezas" }), aviso = h("div", { class: "tb-aviso", "aria-live": "polite" });
    J.rondas.forEach(function (r, n) { r.piezas.forEach(function (p) {
      var c = h("button", { type: "button", class: "casilla c-" + p.id + (n ? " es-flujo" : " es-caja"), "data-casilla": p.id, clic: function () { if (elegida) poner(elegida, p.id); else aviso.replaceChildren(h("p", {}, "Primero elige una pieza.")); } }, "?");
      lugar(c, M.puntos[p.id][0], M.puntos[p.id][1]); if (!n) tamano(c);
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
})();
