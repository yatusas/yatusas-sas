"use strict";
// Recorrido de una misión: pasos, retos, tarjetas de memoria, minijuego, quiz con 3 intentos (hojas) y recompensa.
(function () {
  var $ = UI.$, $$ = UI.$$, h = UI.h, Z = Piezas, P = JSON.parse($("#datos").textContent), COD = P.codigo;
  var pant = $$(".pantalla"), act = 0, espera = 0;
  function sumar(parte, puntos) { UI.pintarXP(Almacen.xp(COD, parte, puntos)); }

  // ---------------------------------------------------------------- recorrido horizontal
  function pasoDe(i) { return +pant[i].dataset.paso; }
  function ir(i, foco) {
    if (i < 0 || i >= pant.length) return;
    var dir = i >= act ? "der" : "izq";
    pant.forEach(function (p, k) { p.hidden = k !== i; p.classList.remove("der", "izq"); });
    if (i !== act) { pant[i].classList.add(dir); UI.cierraVideo(); }
    act = i;
    var paso = pasoDe(i), del = pant.filter(function (p) { return +p.dataset.paso === paso; });
    $$("[data-paso-ir]").forEach(function (b) { var n = +b.dataset.pasoIr; b.classList.toggle("hecho", n < paso); if (n === paso) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    $("[data-avance]").style.setProperty("width", (i / (pant.length - 1)) * 100 + "%");
    $("[data-cuenta]").textContent = del.length > 1 ? (del.indexOf(pant[i]) + 1) + " de " + del.length : "";
    $$(".mandos [data-ir]").forEach(function (b) { b.disabled = b.dataset.ir === "ant" ? i === 0 : i === pant.length - 1; });
    if (paso === 5) premio();
    clearTimeout(espera); if (pant[i].id === "juego" && !$("[data-juego]").hidden && !Almacen.demo(COD)) espera = setTimeout(function () { if ($("dialog[open]")) return; Almacen.demo(COD, true); Demo.ver($("[data-juego]"), P.juego.plantilla); }, 700);
    history.replaceState(null, "", "#" + pant[i].id);
    Almacen.ultimo({ url: P.url + "#" + pant[i].id, titulo: COD + " " + P.titulo });
    globo.hidden = true;
    scrollTo(0, 0); requestAnimationFrame(function () { scrollTo(0, 0); }); // el navegador intenta bajar hasta el ancla
    if (foco) pant[i].focus({ preventScroll: true });
  }
  function siguiente(d) { ir(act + d, true); }
  $$("[data-ir]").forEach(function (b) { b.addEventListener("click", function () { siguiente(b.dataset.ir === "sig" ? 1 : -1); }); });
  $$("[data-paso-ir]").forEach(function (b) { b.addEventListener("click", function () { ir(pant.findIndex(function (p) { return p.dataset.paso === b.dataset.pasoIr; }), true); }); });
  document.addEventListener("keydown", function (ev) {
    if (ev.altKey || ev.ctrlKey || ev.metaKey || $("dialog[open]") || ev.target.closest("input, textarea, .diagrama-marco, .tablero, .bandeja, .cestos")) return;
    if (ev.key === "ArrowRight") siguiente(1); else if (ev.key === "ArrowLeft") siguiente(-1);
  });
  var tx = null, ty = 0;
  $(".mision").addEventListener("touchstart", function (ev) { tx = ev.target.closest(".diagrama-marco, .juego, table, textarea") ? null : ev.touches[0].clientX; ty = ev.touches[0].clientY; }, { passive: true });
  $(".mision").addEventListener("touchend", function (ev) { if (tx === null) return; var dx = ev.changedTouches[0].clientX - tx, dy = ev.changedTouches[0].clientY - ty; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) siguiente(dx < 0 ? 1 : -1); }, { passive: true });

  // ---------------------------------------------------------------- glosario: globo y panel
  var globo = $(".globo"), moch = $(".mochila"), origen = null;
  $$(".termino").forEach(function (b) {
    b.addEventListener("click", function (ev) {
      ev.stopPropagation();
      if (!globo.hidden && origen === b) { globo.hidden = true; return; }
      origen = b; var g = P.glosario[+b.dataset.termino];
      globo.replaceChildren(h("h3", {}, g.t), h("p", {}, g.d)); globo.hidden = false;
      var r = b.getBoundingClientRect(), w = globo.offsetWidth, alto = globo.offsetHeight;
      globo.style.setProperty("left", Math.max(12, Math.min(innerWidth - w - 12, r.left)) + "px");
      globo.style.setProperty("top", (r.bottom + alto + 80 > innerHeight && r.top > alto + 12 ? r.top - alto - 8 : r.bottom + 8) + "px");
    });
  });
  document.addEventListener("click", function (ev) { if (!globo.contains(ev.target)) globo.hidden = true; });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && !globo.hidden) { globo.hidden = true; origen.focus(); } });
  addEventListener("scroll", function () { globo.hidden = true; }, { passive: true });
  $("[data-mochila]").addEventListener("click", function () { moch.showModal(); });
  $("[data-cerrar]").addEventListener("click", function () { moch.close(); });
  moch.addEventListener("click", function (ev) { if (ev.target === moch) moch.close(); });

  // ---------------------------------------------------------------- retos entre tarjetas
  $$("[data-reto]").forEach(function (c) { var i = +c.dataset.reto; Z.reto(P.retos[i], c, function (limpio) { sumar("reto" + i, limpio ? 10 : 5); }); });

  // ---------------------------------------------------------------- pregunta tipo IB, después del minijuego
  Z.abierta(P.ib, $("[data-ib]"), function () { sumar("ib", 10); });

  // ---------------------------------------------------------------- tarjetas de memoria: las que no sabe vuelven al final de la pila
  (function () {
    var c = $("[data-memoria]"), pila = P.memoria.slice(), total = pila.length, zona = h("div", { class: "memoria" }); c.append(zona);
    function carta(foco) {
      if (!pila.length) { sumar("memoria", 10); zona.replaceChildren(Z.resultado(true, "¡Repasaste las " + total + " tarjetas!"), Z.boton("Repasar otra vez", function () { pila = P.memoria.slice(); carta(true); }, true)); Z.mostrar(zona); return; }
      var t = pila[0], b = h("button", { type: "button", class: "naipe", clic: function () {
        b.classList.add("vuelta"); b.disabled = true; b.replaceChildren(h("small", {}, t.f), h("span", { role: "status" }, t.r));
        var si = Z.boton("La sabía", function () { pila.shift(); carta(true); });
        zona.append(h("div", { class: "fila" }, si, Z.boton("Repasar después", function () { pila.push(pila.shift()); carta(true); }, true)));
        si.focus({ preventScroll: true }); Z.mostrar(si);
      } }, h("span", {}, t.f), h("small", {}, "Piensa tu respuesta y toca para girar"));
      zona.replaceChildren(h("p", { class: "ayuda" }, pila.length === 1 ? "Queda 1 tarjeta" : "Quedan " + pila.length + " tarjetas"), b);
      if (foco) b.focus({ preventScroll: true });
    }
    carta(false);
  })();

  // ---------------------------------------------------------------- minijuego
  (function () {
    var caja = $("[data-juego]"); $(".ayuda", caja).after(Demo.boton(caja, P.juego.plantilla));
    JUEGOS[P.juego.plantilla](P.juego, caja, function (puntos) {
      sumar("juego", puntos);
      return Z.boton(P.juego.boton_fin, function () { caja.hidden = true; var f = $(".juego-fin"); f.hidden = false; scrollTo(0, 0); $("h2", f).setAttribute("tabindex", "-1"); $("h2", f).focus(); });
    });
  })();

  // ---------------------------------------------------------------- quiz con 3 intentos: cada error gasta uno. Sin intentos, se vuelve al inicio de la misión y el quiz empieza de nuevo
  function quiz(otra) {
    var L = otra ? Z.mezclar(P.quiz) : P.quiz; // al repetir cambia el orden de las preguntas
    var c = $("[data-quiz]"), tit = $("h2", c), vidas = 3, n = 0, buenas = 0, zona = h("div", {});
    c.replaceChildren(tit, zona);
    function marcador() { return h("div", { class: "intentos" }, h("p", {}, vidas === 1 ? "Te queda 1 intento" : "Te quedan " + vidas + " intentos"), Z.hojas(vidas)); }
    function pregunta() {
      var Q = L[n], salida = h("div", {});
      zona.replaceChildren(h("div", { class: "quiz-cab" }, h("p", {}, "Pregunta " + (n + 1) + " de " + L.length), marcador()), h("h3", { tabindex: "-1" }, Q.pregunta),
        Z.elegir(Q.opciones, Q.correcta, function (ok, f, caja) {
          $$("button", caja).forEach(function (b, j) { b.disabled = true; if (j === Q.correcta) b.classList.add("bien"); });
          if (ok) buenas++; else { vidas--; $(".intentos", zona).replaceWith(marcador()); }
          var ultima = n === P.quiz.length - 1, b = Z.boton(!vidas || ultima ? "Ver resultado" : "Siguiente pregunta", function () { n++; if (!vidas || ultima) fin(); else { pregunta(); $("h3", zona).focus({ preventScroll: true }); } });
          salida.append(Z.resultado(ok, ok ? "¡Correcto!" : (vidas ? "No es esa: gastaste un intento" : "No es esa: era tu último intento"), Q.explicacion), b); b.focus({ preventScroll: true }); Z.mostrar(b);
        }), salida);
    }
    function fin() {
      sumar("quiz", buenas * 20); Almacen.quiz(COD, Math.round(buenas / P.quiz.length * 100));
      var paso = vidas > 0; if (paso) Almacen.insignia(COD, P.insignia.nombre);
      zona.replaceChildren(h("div", { class: "quiz-fin" }, Z.hojas(vidas), h("h3", { tabindex: "-1" }, paso ? buenas + " de " + P.quiz.length + " correctas" : "Se acabaron tus 3 intentos"),
        h("p", {}, paso ? "Ganaste la insignia de la misión." : "Vuelve al inicio de la misión, repasa y haz el quiz otra vez desde la primera pregunta. Tendrás 3 intentos nuevos."),
        h("div", { class: "fila" }, paso ? [Z.boton("Ver mi recompensa", function () { siguiente(1); }), Z.boton("Repetir el quiz", function () { quiz(true); $("h3", c).focus({ preventScroll: true }); }, true)]
          : Z.boton("Volver al inicio de la misión", function () { quiz(true); ir(0, true); }))));
      $("h3", zona).focus({ preventScroll: true });
    }
    pregunta();
  }
  quiz();

  // ---------------------------------------------------------------- recompensa
  function premio() { UI.premio($("[data-premio]"), { codigo: COD, insignia: P.insignia, rotulo: "En esta misión", falta: "Termina el quiz sin gastar tus 3 intentos para ganarla.", boton: ["tema-" + P.tema + ".html", "Volver al tema " + P.tema] }); }

  // ---------------------------------------------------------------- entrada por enlace (#ancla)
  function desdeAncla() { var id = decodeURIComponent(location.hash.slice(1)), i = pant.findIndex(function (p) { return p.id === id; }); ir(i < 0 ? act : i, i > 0); }
  addEventListener("hashchange", desdeAncla);
  document.documentElement.classList.add("lista");
  desdeAncla();
})();
