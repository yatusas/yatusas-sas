"use strict";
// Glosario general: filtro por tema. Sin JavaScript se ve la lista completa.
(function () {
  var $ = UI.$, $$ = UI.$$, cuenta = $("[data-glo-cuenta]"), botones = $$("[data-glo]");
  function filtrar(t) {
    var n = 0;
    $$(".letra").forEach(function (s) { var hay = 0; $$("[data-temas]", s).forEach(function (d) { var ok = !t || d.dataset.temas.split(" ").indexOf(t) >= 0; d.hidden = !ok; if (ok) hay++; }); s.hidden = !hay; n += hay; });
    $$(".letras a").forEach(function (a) { a.classList.toggle("vacia", $(a.getAttribute("href")).hidden); });
    botones.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.glo === t ? "true" : "false"); });
    cuenta.textContent = n + (n === 1 ? " término" : " términos");
  }
  botones.forEach(function (b) { b.addEventListener("click", function () { filtrar(b.dataset.glo); }); });
  // un resultado de búsqueda siempre debe verse: quita el filtro y va al término
  function alTermino() { var e = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (e) { if (e.offsetParent === null) filtrar(""); e.scrollIntoView({ block: e.matches(".letra") ? "start" : "center" }); } }
  addEventListener("hashchange", alTermino);
  filtrar(""); alTermino();

  // ---- tarjetas de repaso: un mazo por tema. Las que no sabe vuelven pronto; las que sabe, cada vez más tarde (Almacen.carta).
  var h = UI.h, A = window.Almacen, caja = $("[data-repaso]"), titulo = $("#h-repaso"), FRASE = JSON.parse($("#datos").textContent), TEMAS = window.YTS_TEMAS, mazos = {}, SESION = 10;
  TEMAS.forEach(function (T) { mazos[T.n] = []; });
  $$("[data-temas]").forEach(function (d) { // los términos y sus definiciones ya están en la lista de abajo
    var k = d.id.slice(2), vistos = {};
    $$("dd", d).forEach(function (dd, i) { $$("a", dd).forEach(function (a) { var c = a.textContent, t = c.charAt(0); if (vistos[t]) return; vistos[t] = 1; mazos[t].push({ k: k + "-" + t, t: $("dt", d).textContent, d: dd.firstChild.textContent.trim(), e: (FRASE[k] || [])[i], c: c, u: a.getAttribute("href") }); }); });
  });
  function sabidas(n) { return mazos[n].filter(function (x) { var c = A.carta(x.k); return c && c.sabe; }).length; }
  function boton(txt, clic, sec) { return h("button", { type: "button", class: "boton" + (sec ? " sec" : ""), clic: clic }, txt); }
  function pon(e) { caja.replaceChildren(titulo, e); }
  function verMazos(foco) {
    pon(h("div", {}, h("p", {}, "Elige un tema. Las que no sepas volverán antes."), h("ul", { class: "mazos" }, TEMAS.map(function (T) {
      var s = sabidas(T.n), n = mazos[T.n].length, b = h("span", {}); b.style.setProperty("width", s / n * 100 + "%");
      return h("li", { class: "t" + T.n }, h("button", { type: "button", class: "mazo", "data-mazo": T.n, clic: function () { sesion(T, false); } }, h("span", { class: "mazo-n" }, String(T.n)), h("span", { class: "mazo-t" }, T.t), h("small", {}, s ? "Sabes " + s + " de " + n : n + " tarjetas"), h("span", { class: "mazo-barra", "aria-hidden": "true" }, b)));
    })))); if (foco) $("[data-mazo='" + foco + "']").focus();
  }
  function baraja(L) { for (var i = L.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = L[i]; L[i] = L[j]; L[j] = x; } return L; }
  function sesion(T, todas) {
    var L = baraja(mazos[T.n].slice()).map(function (x) { var c = A.carta(x.k); return { x: x, orden: !c ? 1 : !c.sabe ? 0 : c.toca ? 2 : 9 }; }).filter(function (o) { return todas || o.orden < 9; }).sort(function (a, b) { return a.orden - b.orden; });
    var pila = L.slice(0, SESION).map(function (o) { return o.x; }), total = pila.length, listas = 0, primera = 0, falladas = {}, zona = h("div", {}), cuenta2 = h("p", { role: "status" });
    pon(h("div", { class: "sesion t" + T.n }, h("div", { class: "sesion-cab" }, cuenta2, boton("Ver todos los mazos", function () { verMazos(T.n); }, true)), zona));
    if (!total) { cuenta2.textContent = "Tema " + T.n + ": " + T.t; zona.replaceChildren(h("p", {}, "¡Ya sabes todas las de este tema! Vuelve en unos días para comprobar que las recuerdas."), h("div", { class: "fila" }, boton("Repasarlas igual", function () { sesion(T, true); }))); $(".boton", zona).focus(); return; }
    (function carta() {
      if (!pila.length) {
        var mas = A.xp("G" + T.n, "cartas", sabidas(T.n)); if (mas) UI.pintarXP(mas);
        cuenta2.textContent = "Tema " + T.n + ": " + T.t; var otra = boton("Otras " + SESION, function () { sesion(T, false); });
        zona.replaceChildren(h("div", { class: "sesion-fin" }, h("h3", {}, "¡Terminaste este repaso!"), h("p", {}, "Supiste " + primera + " de " + total + " a la primera. En este tema ya sabes " + sabidas(T.n) + " de " + mazos[T.n].length + "."), h("div", { class: "fila" }, otra))); otra.focus(); return;
      }
      var x = pila[0]; cuenta2.textContent = "Tema " + T.n + " · Tarjeta " + (listas + 1) + " de " + total;
      var dorso = h("span", { class: "cara dorso", id: "dorso", "aria-hidden": "true" }, h("small", {}, x.t), h("span", { class: "cara-d" }, x.d), x.e ? h("span", { class: "cara-e" }, "En contexto: " + x.e) : null), frente = h("span", { class: "cara frente" }, h("span", { class: "cara-t" }, x.t), h("small", {}, "Piensa qué significa y toca para girar"));
      var si = boton("Lo sé", function () { A.carta(x.k, true); if (!falladas[x.k]) primera++; pila.shift(); listas++; carta(); }), no = boton("Repasar otra vez", function () { A.carta(x.k, false); falladas[x.k] = 1; pila.splice(Math.min(3, pila.length - 1), 0, pila.shift()); carta(); }, true);
      si.setAttribute("aria-describedby", "dorso"); var fila = h("div", { class: "fila", hidden: true }, si, no), ir = h("p", { class: "sesion-ir", hidden: true }, h("a", { href: x.u }, "Ver el tema en la misión " + x.c));
      var volteo = h("div", { class: "volteo entra" }), b = h("button", { type: "button", clic: function () { var v = volteo.classList.toggle("vuelta"); frente.setAttribute("aria-hidden", v); dorso.setAttribute("aria-hidden", !v); if (fila.hidden) { fila.hidden = ir.hidden = false; si.focus({ preventScroll: true }); if (fila.getBoundingClientRect().bottom > innerHeight) fila.scrollIntoView({ block: "end" }); } } }, frente, dorso);
      volteo.append(b); zona.replaceChildren(volteo, fila, ir); b.focus({ preventScroll: true }); if (caja.getBoundingClientRect().top < 0) caja.scrollIntoView();
    })();
  }
  verMazos();
})();
