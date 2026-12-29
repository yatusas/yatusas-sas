"use strict";
// Desafío final de un tema: un caso por escenas con 3 hojas. Cada escena sin errores da 25 XP; con errores, 10.
(function () {
  var $ = UI.$, h = UI.h, Z = Piezas, P = JSON.parse($("#datos").textContent), N = P.escenas.length, COD = "D" + P.tema;
  var zona = $("[data-desafio]"), intro = $("[data-intro]"), vidas, n, xp;
  function arriba() { zona.scrollIntoView({ block: "start" }); }
  function empezar() { vidas = 3; n = 0; xp = 0; intro.hidden = true; zona.hidden = false; escena(); }
  $("[data-empezar]").addEventListener("click", empezar);
  function escena() {
    var E = P.escenas[n], caja = h("div", { class: "reto" }), pie = h("div", { class: "fila" }), t = h("p", { class: "lema", tabindex: "-1" }, E.texto);
    zona.replaceChildren(h("div", { class: "quiz-cab reto" }, h("p", {}, "Escena " + (n + 1) + " de " + N), Z.hojas(vidas)), h("div", { class: "avance-desafio" }, h("span", {})), h("div", { class: "reto" }, t), caja, h("div", { class: "reto" }, pie));
    $(".avance-desafio span", zona).style.setProperty("width", n / N * 100 + "%");
    Z.reto(E.reto, caja, function (limpio) {
      xp += limpio ? 25 : 10; n++;
      var b = Z.boton(n === N || !vidas ? "Ver resultado" : "Siguiente escena", function () { if (n === N || !vidas) fin(); else escena(); });
      pie.replaceChildren(b); b.focus({ preventScroll: true }); setTimeout(function () { Z.mostrar(b); }, 0);
    }, function () { vidas--; $(".hojas", zona).replaceWith(Z.hojas(vidas)); });
    arriba(); t.focus({ preventScroll: true });
  }
  function fin() {
    UI.pintarXP(Almacen.xp(COD, "desafio", xp));
    var paso = vidas > 0; if (paso && !Almacen.insignia(COD)) Almacen.fiesta(COD, true); if (paso) Almacen.insignia(COD, P.insignia.nombre);
    var premio = h("div", { class: "premio" });
    if (paso) {
      zona.replaceChildren(h("p", { class: "lema reto" }, P.cierre), premio);
      Fiesta.premio(premio, { codigo: COD, sello: String(P.tema), insignia: P.insignia, rotulo: "En este desafío", falta: "", extra: Z.repite("Jugar de nuevo", empezar), boton: ["tema-" + P.tema + ".html", "Volver al tema " + P.tema] });
    } else {
      zona.replaceChildren(h("div", { class: "quiz-fin" }, Z.hojas(0), h("h2", { tabindex: "-1" }, "Se cayeron tus 3 hojas"), h("p", {}, "Llegaste a la escena " + n + " de " + N + " y ganaste " + xp + " XP. Repasa las misiones o inténtalo otra vez."),
        h("div", { class: "fila" }, Z.repite("Jugar de nuevo", empezar), h("a", { class: "boton sec", href: "tema-" + P.tema + ".html" }, "Repasar las misiones"))));
    }
    arriba(); var t = $("h2", zona); t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true });
  }
})();
