"use strict";
// Minijuego · selección natural: el estudiante es el ave. En cada generación caza a los que resaltan; los que quedan se reproducen.
(function () {
  var $ = UI.$, $$ = UI.$$, h = UI.h, Z = Piezas, svgEl = Z.svg, TOTAL = 12, CAZA = 4;
  JUEGOS.seleccion = function (J, caja, terminar) {
    var oscuros = 3, gen = 1, puntos = 0, cazados = 0, limpio = true, vivos = [], hist = [oscuros];
    var campo = h("div", { class: "campo corteza", role: "group", "aria-label": "Escarabajos sobre la corteza" }), tit = h("h3", { tabindex: "-1" }), pista = h("p", {}), graf = h("ol", { class: "sel-graf", "aria-label": "Escarabajos oscuros en cada generación" }), pie = h("div", { "aria-live": "polite" });
    caja.append(h("div", { class: "recaptura" }, h("div", {}, campo), h("div", {}, tit, pista, graf, pie)));
    function grafico() {
      graf.replaceChildren.apply(graf, hist.map(function (n, i) { var b = h("span", { class: "sel-barra" }), p = Math.round(n / TOTAL * 100); b.style.setProperty("width", p + "%"); return h("li", {}, h("span", {}, "Generación " + (i + 1)), h("span", { class: "sel-caja" }, b), h("span", {}, p + " %")); }));
    }
    function bicho(o) {
      var b = h("button", { type: "button", class: "zona bicho-sel " + (o ? "oscuro" : "claro"), "aria-label": "Escarabajo " + (o ? "oscuro, se confunde con la corteza" : "claro, resalta sobre la corteza"), clic: function () { cazar(o, b); } }), s = svgEl("svg", { viewBox: "0 0 60 60", "aria-hidden": "true" }, b), g = svgEl("g", { transform: "translate(30 31) rotate(" + (Math.floor(Math.random() * 60) - 30) + ") scale(1.9)", class: "sel-bicho" }, s);
      svgEl("path", { d: "M-7-4L-10-6M-7 1H-11M-7 5L-10 8M7-4L10-6M7 1H11M7 5L10 8" }, g); svgEl("circle", { cx: 0, cy: -7, r: 3.4 }, g); svgEl("ellipse", { cx: 0, cy: 1, rx: 7, ry: 8 }, g); return b;
    }
    function generacion() {
      cazados = 0; limpio = true; vivos = []; for (var i = 0; i < TOTAL; i++) vivos.push(i < oscuros); campo.replaceChildren.apply(campo, Z.mezclar(vivos).map(bicho));
      tit.textContent = "Generación " + gen; pista.textContent = "Eres un ave con hambre. Caza a " + CAZA + " escarabajos: los que ves primero."; grafico();
    }
    function cazar(o, b) {
      if (cazados >= CAZA) return;
      if (o) { limpio = false; Z.tiembla(b); pie.replaceChildren(Z.resultado(false, "A ese no lo viste", "Tiene el color de la corteza. Las aves cazan primero a los que resaltan.")); return; }
      cazados++; b.disabled = true; b.classList.add("cazado"); b.setAttribute("aria-label", "Escarabajo cazado"); pie.replaceChildren(h("p", {}, "Llevas " + cazados + " de " + CAZA + "."));
      if (cazados < CAZA) return;
      $$("button", campo).forEach(function (x) { x.disabled = true; }); puntos += limpio ? 15 : 10; var quedan = TOTAL - CAZA;
      var antes = oscuros; oscuros = Math.floor(oscuros * TOTAL / quedan); var s = Z.boton("Que se reproduzcan", function () { hist.push(oscuros); gen++; grafico(); pie.replaceChildren(); pregunta(gen - 2); });
      pie.replaceChildren(Z.resultado(true, "Quedan " + quedan + " escarabajos", antes + " son oscuros y " + (quedan - antes) + ", claros. Ahora se reproducen, y las crías heredan el color de sus padres."), s); s.focus({ preventScroll: true }); Z.mostrar(s);
    }
    function pregunta(k) {
      tit.textContent = "Nace la generación " + gen; pista.textContent = "Los oscuros pasaron de " + hist[k] + " a " + hist[k + 1] + " de cada " + TOTAL + ".";
      campo.replaceChildren.apply(campo, Z.mezclar(vivos.map(function (x, i) { return i < oscuros; })).map(function (o) { var b = bicho(o); b.disabled = true; return b; }));
      var ult = k === J.preguntas.length - 1;
      Z.preguntas([J.preguntas[k]], pie, function (p) {
        puntos += p; if (!ult) return Z.boton("Siguiente generación", function () { pie.replaceChildren(); generacion(); tit.focus({ preventScroll: true }); Z.mostrar(campo); });
        tit.textContent = "¡Completo! +" + puntos + " XP"; pista.textContent = ""; return terminar(puntos);
      });
    }
    generacion();
  };
})();
