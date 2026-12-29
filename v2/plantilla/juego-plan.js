"use strict";
// Minijuego · plan: con un presupuesto limitado se eligen medidas hasta que todos los indicadores llegan a su meta.
// J.indicadores [{t, inicio, meta, sentido: "sube"|"baja"}] en puntos de 0 a 100; J.opciones [{t, costo, efecto: [n…], por}]
(function () {
  var $$ = UI.$$, h = UI.h, Z = Piezas;
  JUEGOS.plan = function (J, caja, terminar) {
    var puesto = J.opciones.map(function () { return false; }), intentos = 0, puntos = 0;
    var tit = h("h3", { tabindex: "-1" }, J.encargo), monedas = h("p", { class: "plan-monedas", role: "status" }), res = h("div", { "aria-live": "polite" }), pie = h("div", {}, res);
    var filas = J.indicadores.map(function (x) {
      var b = h("span", {}), m = h("i", { class: "plan-meta" }), n = h("span", { class: "plan-num" }); m.style.setProperty("left", x.meta + "%");
      return { x: x, b: b, n: n, el: h("div", {}, h("dt", {}, x.t, n), h("dd", { role: "img" }, b, m)) };
    });
    var cartas = J.opciones.map(function (o, i) {
      return h("button", { type: "button", class: "plan-carta", "aria-pressed": "false", clic: function () { cambiar(i); } }, h("span", { class: "plan-nombre" }, o.t), h("span", { class: "plan-costo" }, o.costo + (o.costo === 1 ? " moneda" : " monedas")), h("span", { class: "plan-por" }, o.por));
    });
    var probar = Z.boton("Probar el plan", evaluar), lado = h("div", {}, tit, h("dl", { class: "plan-ind" }, filas.map(function (f) { return f.el; })), monedas, h("div", { class: "fila" }, probar), pie);
    caja.append(h("div", { class: "plan-rejilla" }, h("div", { class: "plan-cartas", role: "group", "aria-label": "Medidas" }, cartas), lado));
    function gasto() { return J.opciones.reduce(function (s, o, i) { return s + (puesto[i] ? o.costo : 0); }, 0); }
    function valor(k) { return Math.max(0, Math.min(100, J.opciones.reduce(function (s, o, i) { return s + (puesto[i] ? o.efecto[k] : 0); }, J.indicadores[k].inicio))); }
    function cumple(k) { var x = J.indicadores[k]; return x.sentido === "baja" ? valor(k) <= x.meta : valor(k) >= x.meta; }
    function pintar() {
      var g = gasto(); monedas.textContent = "Te quedan " + (J.monedas - g) + " de " + J.monedas + " monedas.";
      filas.forEach(function (f, k) { var v = valor(k), ok = cumple(k), x = f.x; f.b.style.setProperty("width", v + "%"); f.el.classList.toggle("logrado", ok); f.n.textContent = (ok ? "✓ " : "") + v + (x.sentido === "baja" ? " (máx. " : " (mín. ") + x.meta + ")"; f.b.parentNode.setAttribute("aria-label", x.t + ": " + v + " de 100. Meta: " + (x.sentido === "baja" ? "bajar a " : "llegar a ") + x.meta); });
      cartas.forEach(function (c, i) { c.setAttribute("aria-pressed", puesto[i] ? "true" : "false"); c.disabled = !puesto[i] && J.opciones[i].costo > J.monedas - g; });
    }
    function cambiar(i) { puesto[i] = !puesto[i]; res.replaceChildren(); pintar(); }
    function evaluar() {
      var faltan = J.indicadores.filter(function (x, k) { return !cumple(k); });
      if (faltan.length) { intentos++; res.replaceChildren(Z.resultado(false, "El plan no alcanza", "Falta: " + faltan.map(function (x) { return x.t.toLowerCase(); }).join(" y ") + ". " + J.pista)); Z.mostrar(res); return; }
      puntos = intentos ? intentos > 2 ? 30 : 45 : 60; cartas.forEach(function (c) { c.disabled = true; }); probar.remove();
      var b = Z.boton("Siguiente", function () { pie.replaceChildren(); Z.preguntas(J.preguntas, pie, function (p, res2) { puntos += p; tit.textContent = "¡Completo! +" + puntos + " XP"; return terminar(puntos); }); });
      res.replaceChildren(Z.resultado(true, "¡El plan funciona!", J.logro), b); b.focus({ preventScroll: true }); Z.mostrar(b);
    }
    pintar();
  };
})();
