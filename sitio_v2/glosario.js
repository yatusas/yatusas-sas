"use strict";
// Glosario general: buscador, filtro por tema y tarjetas de repaso por subtema. Sin JavaScript se ve la lista completa.
(function () {
  var $ = UI.$, $$ = UI.$$, h = UI.h, norm = UI.norm, cuenta = $("[data-glo-cuenta]"), total = $("[data-glo-total]"), elige = $("[data-glo]"), q = $("#q"), hallados = $("[data-hallados]"), AYUDA = cuenta.textContent, barra = $(".glo-busca"), quedan = null; // quedan: los temas que tienen la palabra buscada; null si no se busca
  function pintaMazos() { var L = $$(".mazos > li[data-de]", $("[data-repaso]")); L.forEach(function (li) { li.hidden = !!quedan && quedan.indexOf(+li.dataset.de) < 0; }); $("[data-repaso]").hidden = !!L.length && !!quedan && !quedan.length; }
  var LISTA = $$("[data-temas]").map(function (d) { return { d: d, temas: d.dataset.temas.split(" "), n: " " + norm($("dt", d).textContent), x: " " + norm($$("dd", d).map(function (e) { return e.firstChild.textContent; }).join(" ")) }; });
  function patron(w) { return "[^a-zñ0-9]" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function tiene(txt, P) { return P.every(function (w) { return new RegExp(patron(w)).test(txt); }); }
  function palabras() { var P = norm(q.value).split(/[^a-z0-9.ñ]+/).filter(Boolean); return P.join("").length > 1 ? P : []; } // con una sola letra todavía no se busca

  // cada frase del curso, con su versión sin tildes. Se prepara al empezar a buscar.
  var FR = null; function frases() { if (!FR) { FR = {}; Object.keys(window.YTS_FRASES).forEach(function (c) { FR[c] = window.YTS_FRASES[c].map(function (t) { return { t: t, n: " " + norm(t) }; }); }); } return FR; }
  function resalta(f, P) { // marca la palabra dentro de la frase (solo si al quitar tildes no cambió el largo)
    var p = h("p", {}); if (f.n.length !== f.t.length + 1) { p.append(f.t); return p; }
    var de = 0, re = new RegExp("(" + P.map(patron).join("|") + ")[a-zñ]*", "g"), m; while ((m = re.exec(f.n))) { var a = m.index, b = m.index + m[0].length - 1; if (a > de) p.append(f.t.slice(de, a)); p.append(h("mark", {}, f.t.slice(a, b))); de = b; re.lastIndex = m.index + m[0].length - 1; } p.append(f.t.slice(de)); return p;
  }
  // quedan solo los temas que tienen la palabra; los demás desaparecen. Todo se lee ahí mismo, sin enlaces.
  function buscar(P) {
    var F = frases(), T = window.YTS_TEMAS.map(function (t) { return { t: t, m: t.c.map(function (c) { return { c: c, f: (F[c] || []).filter(function (f) { return tiene(f.n, P); }) }; }).filter(function (m) { return m.f.length; }) }; }).filter(function (x) { return x.m.length; });
    hallados.replaceChildren(); T.forEach(function (x) {
      hallados.append(h("li", { class: "hallado t" + x.t.n, "data-tema": x.t.n }, h("h2", {}, h("span", { class: "hallado-num" }, String(x.t.n)), h("span", {}, x.t.t)), x.m.map(function (m) { return h("div", {}, h("h3", {}, m.c + " " + window.YTS_MISIONES[m.c].t + " ", h("small", {}, m.f.length === 1 ? "1 frase" : m.f.length + " frases")), m.f.slice(0, 2).map(function (f) { return resalta(f, P); })); })));
    });
    var pal = "«" + q.value.trim() + "»", L = quedan = T.map(function (x) { return x.t.n; });
    cuenta.textContent = !L.length ? pal + " no aparece en ningún tema. Prueba con otra palabra." : pal + (L.length === 1 ? " aparece en el tema " + L[0] : " aparece en los temas " + L.slice(0, -1).join(", ") + " y " + L[L.length - 1]) + ".";
  }
  function filtrar() {
    var antes = barra.getBoundingClientRect().top;
    var P = palabras(), n = 0, tema = P.length ? "" : elige.value, nombres = LISTA.some(function (e) { return P.length && tiene(e.n, P); });
    LISTA.forEach(function (e) { e.d.hidden = !(P.length ? tiene(nombres ? e.n : e.x, P) : !tema || e.temas.indexOf(tema) >= 0); if (!e.d.hidden) n++; });
    $$(".letra").forEach(function (s) { s.hidden = !$("[data-temas]:not([hidden])", s); });
    $$(".letras a").forEach(function (a) { a.classList.toggle("vacia", $(a.getAttribute("href")).hidden); });
    total.textContent = n + (n === 1 ? " término" : " términos"); hallados.hidden = !P.length; $(".letras").hidden = elige.parentNode.hidden = !!P.length; $(".terminos").hidden = !n; $(".terminos").classList.toggle("sin-enlaces", !!P.length); $$(".glo-cod").forEach(function (a) { if (P.length) { if (a.href) { a.dataset.va = a.getAttribute("href"); a.removeAttribute("href"); } } else if (a.dataset.va) a.setAttribute("href", a.dataset.va); }); $("#h-terminos").textContent = P.length ? "En el glosario" : "Todos los términos";
    if (P.length) buscar(P); else { cuenta.textContent = AYUDA; quedan = null; }
    // arriba, las tarjetas también se quedan solo con esos temas; la barra sube para que se vean los resultados y al borrar no se mueve
    $("main").classList.toggle("buscando", !!P.length); pintaMazos(); var d = barra.getBoundingClientRect().top - (P.length ? 16 : antes); if (d) scrollBy({ top: d, behavior: "instant" });
  }
  elige.addEventListener("change", filtrar); q.addEventListener("input", filtrar);
  q.addEventListener("keydown", function (ev) { if (ev.key === "Escape") { q.value = ""; filtrar(); } });
  // un enlace directo a un término siempre debe verse: quita los filtros y va al término
  function alTermino() { var e = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (e) { if (e.offsetParent === null) { elige.value = q.value = ""; filtrar(); } e.scrollIntoView({ block: e.matches(".letra") ? "start" : "center" }); } }
  addEventListener("hashchange", alTermino);
  filtrar(); alTermino();

  // ---- tarjetas de repaso: tema → subtema (o todo el tema) → todas sus tarjetas. Primero salen las que no sabe (Almacen.carta).
  var A = window.Almacen, caja = $("[data-repaso]"), titulo = $("#h-repaso"), FRASE = JSON.parse($("#datos").textContent), TEMAS = window.YTS_TEMAS, MIS = window.YTS_MISIONES, mazos = {};
  TEMAS.forEach(function (T) { mazos[T.n] = []; });
  LISTA.forEach(function (o) { // los términos y sus definiciones ya están en la lista de abajo
    var d = o.d, k = d.id.slice(2), por = {};
    $$("dd", d).forEach(function (dd, i) { $$("a", dd).forEach(function (a) { var c = a.textContent, t = c.charAt(0), x = por[t]; if (!x) mazos[t].push(x = por[t] = { k: k + "-" + t, t: $("dt", d).textContent, en: {} }); x.en[c] = { d: dd.firstChild.textContent.trim(), e: (FRASE[k] || [])[i], c: c, u: a.getAttribute("href") }; }); });
  });
  function mazo(n, cod) { return mazos[n].filter(function (x) { return !cod || x.en[cod]; }); }
  function sabe(x) { var c = A.carta(x.k); return !!c && c.sabe; }
  function sabidas(L) { return L.filter(sabe).length; }
  function boton(txt, clic, sec) { return h("button", { type: "button", class: "boton" + (sec ? " sec" : ""), clic: clic }, txt); }
  function pon(e) { caja.replaceChildren(titulo, e); }
  function tarjetaMazo(t, clave, num, nombre, L, clic) {
    var s = sabidas(L), n = L.length, b = h("span", {}); b.style.setProperty("width", s / n * 100 + "%");
    return h("li", { class: "t" + t, "data-de": num ? null : t }, h("button", { type: "button", class: "mazo", "data-mazo": clave, clic: clic }, num ? h("span", { class: "mazo-n" }, num) : null, h("span", { class: "mazo-t" }, nombre), h("small", {}, s ? "Sabes " + s + " de " + n : n + " tarjetas"), h("span", { class: "mazo-barra", "aria-hidden": "true" }, b)));
  }
  function verMazos(foco) {
    pon(h("div", {}, h("p", {}, "Elige un tema y después el subtema que quieras repasar."), h("ul", { class: "mazos" }, TEMAS.map(function (T) { return tarjetaMazo(T.n, String(T.n), "", T.t, mazo(T.n), function () { verSubtemas(T); }); })))); pintaMazos();
    if (foco) $("[data-mazo='" + foco + "']").focus();
  }
  function verSubtemas(T, foco) {
    var todo = mazo(T.n);
    pon(h("div", { class: "subtemas t" + T.n }, h("div", { class: "sesion-cab" }, h("h3", { tabindex: "-1" }, T.t), boton("Ver los 8 temas", function () { verMazos(T.n); }, true)), h("p", {}, "Elige un subtema, o repasa todo el tema junto."),
      h("ul", { class: "mazos" }, T.c.map(function (c) { return tarjetaMazo(T.n, c, c, MIS[c].t, mazo(T.n, c), function () { sesion(T, c); }); }), tarjetaMazo(T.n, "todo-" + T.n, "Todo", "Todo el tema " + T.n, todo, function () { sesion(T, ""); }))));
    (foco ? $("[data-mazo='" + foco + "']") : $("h3", caja)).focus({ preventScroll: true }); if (caja.getBoundingClientRect().top < 0) caja.scrollIntoView();
  }
  function baraja(L) { for (var i = L.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = L[i]; L[i] = L[j]; L[j] = x; } return L; }
  function sesion(T, cod, soloFaltan) { // pasan todas las tarjetas del mazo: primero las que falló, luego las nuevas y al final las que ya sabe
    var L = mazo(T.n, cod), nombre = cod ? cod + " " + MIS[cod].t : "Todo el tema " + T.n, ya = sabidas(L);
    var pila = baraja(L.filter(function (x) { return !soloFaltan || !sabe(x); })).map(function (x) { var c = A.carta(x.k); return { x: x, orden: !c ? 1 : !c.sabe ? 0 : c.toca ? 2 : 3 }; }).sort(function (a, b) { return a.orden - b.orden; }).map(function (o) { return o.x; });
    var total = pila.length, listas = 0, primera = 0, falladas = {}, zona = h("div", {}), cuenta2 = h("p", { role: "status" }), barra = h("span", {});
    var faltan = ya && ya < L.length && !soloFaltan ? h("button", { type: "button", class: "demo-ver", clic: function () { sesion(T, cod, true); } }, "Solo las que me faltan: " + (L.length - ya)) : null;
    pon(h("div", { class: "sesion t" + T.n }, h("div", { class: "sesion-cab" }, h("h3", {}, nombre), boton("Elegir otro subtema", function () { verSubtemas(T, cod || "todo-" + T.n); }, true)), h("div", { class: "sesion-va" }, cuenta2, faltan), h("div", { class: "nivel", "aria-hidden": "true" }, barra), zona));
    (function carta() {
      barra.style.setProperty("width", listas / total * 100 + "%");
      if (!pila.length) {
        var mas = A.xp("G" + T.n, "cartas", sabidas(mazo(T.n))); if (mas) UI.pintarXP(mas);
        cuenta2.textContent = "Repaso completo"; var otra = boton("Elegir otro subtema", function () { verSubtemas(T, cod || "todo-" + T.n); });
        zona.replaceChildren(h("div", { class: "sesion-fin" }, h("h3", {}, "¡Terminaste este repaso!"), h("p", {}, "Supiste " + primera + " de " + total + " a la primera. Ya sabes " + sabidas(L) + " de las " + L.length + " tarjetas de este mazo."), h("div", { class: "fila" }, otra, boton("Repasar de nuevo", function () { sesion(T, cod); }, true)))); otra.focus(); return;
      }
      var x = pila[0], v = x.en[cod] || x.en[Object.keys(x.en).sort()[0]]; cuenta2.textContent = "Tarjeta " + (listas + 1) + " de " + total;
      var dorso = h("span", { class: "cara dorso", id: "dorso", "aria-hidden": "true" }, h("small", {}, x.t), h("span", { class: "cara-d" }, v.d), v.e ? h("span", { class: "cara-e" }, "En contexto: " + v.e) : null), frente = h("span", { class: "cara frente" }, h("span", { class: "cara-t" }, x.t), h("small", {}, "Piensa qué significa y toca para girar"));
      var si = boton("Lo sé", function () { A.carta(x.k, true); if (!falladas[x.k]) primera++; pila.shift(); listas++; carta(); }), no = boton("Repasar otra vez", function () { A.carta(x.k, false); falladas[x.k] = 1; pila.splice(Math.min(3, pila.length - 1), 0, pila.shift()); carta(); }, true);
      si.setAttribute("aria-describedby", "dorso"); var fila = h("div", { class: "fila", hidden: true }, si, no), ir = h("p", { class: "sesion-ir", hidden: true }, h("a", { href: v.u }, "Ver el tema en la misión " + v.c));
      var volteo = h("div", { class: "volteo entra" }), b = h("button", { type: "button", clic: function () { var g = volteo.classList.toggle("vuelta"); frente.setAttribute("aria-hidden", g); dorso.setAttribute("aria-hidden", !g); if (fila.hidden) { fila.hidden = ir.hidden = false; si.focus({ preventScroll: true }); if (fila.getBoundingClientRect().bottom > innerHeight) fila.scrollIntoView({ block: "end" }); } } }, frente, dorso);
      volteo.append(b); zona.replaceChildren(volteo, fila, ir); b.focus({ preventScroll: true }); if (caja.getBoundingClientRect().top < 0) caja.scrollIntoView();
    })();
  }
  verMazos();
})();
