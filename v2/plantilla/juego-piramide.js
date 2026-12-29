"use strict";
// Minijuego · pirámide de energía: 1) quién va en cada nivel, 2) cuánta energía llega, 3) dónde se concentra el contaminante.
(function () {
  var $ = UI.$, $$ = UI.$$, h = UI.h, Z = Piezas, svgEl = Z.svg;
  function num(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0"); }
  JUEGOS.piramide = function (J, caja, terminar) {
    var L = J.niveles, puntos = 0, elegida = null, fallos = {}, filas = [];
    var tit = h("h3", { tabindex: "-1" }), pista = h("p", {}), pie = h("div", {}), aviso = h("div", { "aria-live": "polite" }), pir = h("div", { class: "piramide" });
    L.forEach(function (n, i) {
      var b = h("button", { type: "button", class: "piso", "data-nivel": i, clic: function () { tocar(i); } }, h("span", { class: "piso-papel" }, n.papel), h("span", { class: "piso-nombre" }, "?"));
      var barra = h("span", { class: "barra-energia n" + i }), valor = h("span", { class: "piso-valor" });
      filas[i] = { b: b, barra: barra, valor: valor }; pir.prepend(h("div", { class: "fila-piso" }, b, h("div", { class: "piso-barra" }, barra), valor));
    });
    var bandeja = h("div", { class: "bandeja", role: "group", "aria-label": "Seres vivos" }), fase = 1;
    caja.append(h("div", { class: "piramide-rejilla" }, pir, h("div", {}, tit, pista, h("div", { class: "juego-pie" }, pie, aviso))));

    // 1 · la cadena
    tit.textContent = "Primero, quién va en cada nivel"; pista.textContent = "La base es el productor. Arrastra cada ser vivo, o tócalo y luego toca su nivel.";
    pie.append(bandeja); bandeja.append.apply(bandeja, Z.mezclar(L.map(function (n, i) { return i; })).map(ficha));
    function marcar(i) { elegida = i; $$(".ficha", bandeja).forEach(function (f) { f.setAttribute("aria-pressed", +f.dataset.pieza === i ? "true" : "false"); }); pir.classList.toggle("esperando", i !== null); }
    function ficha(i) {
      var f = h("button", { type: "button", class: "ficha", "data-pieza": i, "aria-pressed": "false", clic: function () { if (!f.dataset.solto) marcar(elegida === i ? null : i); } }, L[i].t);
      Z.arrastrable(f, { empezar: function () { marcar(i); }, destinos: function () { return $$(".piso:not(:disabled)", pir); }, soltar: function (d) { colocar(i, +d.dataset.nivel); } });
      return f;
    }
    function tocar(i) {
      if (fase === 1) { if (elegida === null) aviso.replaceChildren(h("p", {}, "Primero elige un ser vivo.")); else colocar(elegida, i); }
      else if (fase === 3) mercurio(i);
    }
    function colocar(i, k) {
      if (i !== k) { fallos[i] = 1; Z.tiembla(filas[k].b); aviso.replaceChildren(Z.resultado(false, L[i].t + " no va ahí", L[i].pista)); return; }
      puntos += fallos[i] ? 5 : 10; filas[i].b.disabled = true; filas[i].b.classList.add("puesto"); $(".piso-nombre", filas[i].b).textContent = L[i].t; marcar(null);
      $$(".ficha", bandeja).forEach(function (f) { if (+f.dataset.pieza === i) f.remove(); }); aviso.replaceChildren(Z.resultado(true, L[i].t, L[i].por));
      if (bandeja.children.length) { bandeja.children[0].focus({ preventScroll: true }); return; }
      fase = 2; llenar(0); energia(1);
    }
    // 2 · la energía: la barra se dibuja a escala
    function llenar(i) { filas[i].barra.style.setProperty("width", Math.max(.6, L[i].energia / L[0].energia * 100) + "%"); filas[i].valor.textContent = num(L[i].energia); }
    function energia(i) {
      if (i === L.length) { fase = 3; var C = J.contaminante; tit.textContent = C.titulo; pista.textContent = C.pista; pie.replaceChildren(); aviso.replaceChildren(); filas.forEach(function (f) { f.b.disabled = false; }); pir.classList.add("esperando"); tit.focus({ preventScroll: true }); Z.mostrar(pir); return; }
      var a = L[i - 1], n = L[i]; tit.textContent = "¿Cuánta energía llega a este nivel: " + n.t.toLowerCase() + "?"; pista.textContent = a.t + " tiene " + num(a.energia) + " " + J.unidad + ". Pasa el 10 %.";
      pie.replaceChildren(Z.elegir(n.opciones.map(num), n.opciones.indexOf(n.energia), function (ok, f, cj) {
        if (!ok) { aviso.replaceChildren(Z.resultado(false, "Revisa la cuenta", "El 10 % es una décima parte: divide entre 10.")); return; }
        puntos += f ? 5 : 10; llenar(i); $$("button", cj).forEach(function (b) { b.disabled = true; });
        var b = Z.boton("Seguir", function () { aviso.replaceChildren(); energia(i + 1); });
        aviso.replaceChildren(Z.resultado(true, "Llegan " + num(n.energia), "Los otros " + num(a.energia - n.energia) + " se quedan en el camino: lo que no se come, lo que no se digiere y, sobre todo, el calor de la respiración.")); pie.replaceChildren(b); b.focus({ preventScroll: true });
      }));
      $("button", pie).focus({ preventScroll: true });
    }
    // 3 · el contaminante
    var errado = false;
    function mercurio(i) {
      var C = J.contaminante, tope = L.length - 1;
      if (i !== tope) { errado = true; Z.tiembla(filas[i].b); aviso.replaceChildren(Z.resultado(false, "Ahí no es", C.error)); return; }
      puntos += errado ? 8 : 15; fase = 4; pir.classList.remove("esperando");
      filas.forEach(function (f, k) {
        f.b.disabled = true; var s = svgEl("svg", { viewBox: "0 0 90 30", class: "gotas", "aria-hidden": "true" });
        for (var j = 0; j < C.puntos[k]; j++) svgEl("circle", { cx: 5 + j % 9 * 10, cy: 20 - Math.ceil(C.puntos[k] / 9) * 5 + Math.floor(j / 9) * 10, r: 4 }, s); f.valor.replaceChildren(s);
      });
      tit.textContent = L[tope].t + ": la más contaminada"; pista.textContent = C.por;
      var Q = J.pregunta, res = h("div", {}); aviso.replaceChildren();
      pie.replaceChildren(h("h3", {}, Q.pregunta), Z.elegir(Q.opciones, Q.correcta, function (ok, f, cj) {
        if (!ok) { res.replaceChildren(Z.resultado(false, "Todavía no", "Compara qué le pasa a cada uno al pasar de un nivel al siguiente.")); Z.mostrar(res); return; }
        puntos += f ? 7 : 15; $$("button", cj).forEach(function (b) { b.disabled = true; }); tit.textContent = "¡Completo! +" + puntos + " XP";
        var b = terminar(puntos); res.replaceChildren(Z.resultado(true, "¡Correcto!", Q.explicacion), b); b.focus({ preventScroll: true }); Z.mostrar(b);
      }), res);
      tit.focus({ preventScroll: true }); Z.mostrar(pie);
    }
  };
})();
