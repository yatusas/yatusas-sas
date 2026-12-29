"use strict";
(function () {
  var $ = UI.$, $$ = UI.$$, h = UI.h, Z = Piezas;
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
})();
