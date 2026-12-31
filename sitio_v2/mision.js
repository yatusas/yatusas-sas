"use strict";
// Recorrido de una misión: bloques cortos con su reto, minijuego, repaso, quiz con 3 intentos (hojas) y recompensa.
// Todo se puede repetir sin recargar la página; el XP solo sube si mejora la mejor marca.
(function () {
  var $ = UI.$, $$ = UI.$$, h = UI.h, Z = Piezas, P = JSON.parse($("#datos").textContent), COD = P.codigo;
  var pant = $$(".pantalla"), act = 0, espera = 0;
  var BL = P.bloques, NB = BL ? BL.filter(function (b) { return !b.juego; }).length : 0, PARTES = P.retos.length + 4; // retos + minijuego + pregunta IB + tarjetas + quiz
  function sumar(parte, puntos) { UI.pintarXP(Almacen.xp(COD, parte, puntos)); pintaAvance(); }
  function hecho(parte) { return Almacen.mejor(COD, parte) !== undefined; }
  function avance() { return Almacen.partes(COD) / PARTES; }
  function sello(ganada) { return Fiesta.insignia({ texto: COD, icono: P.insignia.icono, prog: avance(), ganada: ganada === undefined ? !!Almacen.insignia(COD) : ganada }); }

  // ---------------------------------------------------------------- repetir: barra con «¿Cómo se juega?», «Reiniciar» y el mejor puntaje
  function mejorTxt(parte, pie) { var m = parte === "quiz" ? (Almacen.quiz(COD) || {}).mejor : Almacen.mejor(COD, parte); return m === undefined ? "" : "Mejor puntaje: " + m + (pie || " XP"); }
  function barraJuego(caja, parte, reiniciar) {
    var d = $(".demo-ver", caja), b = h("div", { class: "juego-barra" }), r = Z.repite("Reiniciar", reiniciar, "reinicia"), m = h("span", { class: "mejor" }, mejorTxt(parte)); d.replaceWith(b); b.append(d, r, m);
    return { fin: function () { r.hidden = true; m.textContent = mejorTxt(parte); } };
  }
  function esteDe(antes, puntos) { return antes === undefined ? "" : puntos > antes ? " ¡Superaste tu marca!" : " Esta vez: " + puntos + " XP. El XP sube solo si superas tu marca."; }

  // ---------------------------------------------------------------- bloques
  function bloqueDe(i) { return BL && pant[i].dataset.bloque !== undefined ? +pant[i].dataset.bloque : -1; }
  function numBloque(k) { return BL.slice(0, k + 1).filter(function (b) { return !b.juego; }).length; }
  function donde(i) { // [texto para la barra, texto para el botón «Continuar»]
    var paso = pasoDe(i), k = bloqueDe(i), del = pant.filter(function (p) { return k >= 0 ? p.dataset.bloque === pant[i].dataset.bloque : p.dataset.paso === pant[i].dataset.paso; }), j = del.indexOf(pant[i]) + 1;
    if (k >= 0 && !BL[k].juego) return ["Bloque " + numBloque(k) + " de " + NB + " · Pantalla " + j + " de " + del.length, "Bloque " + numBloque(k)];
    var n = k >= 0 ? "Minijuego" : ["", "Intro", "Teoría", "Juego", pant[i].id === "quiz" ? "Quiz" : "Repaso", "Recompensa"][paso];
    return [n + (k < 0 && del.length > 1 && n !== "Quiz" ? " · " + j + " de " + (n === "Repaso" ? del.length - 1 : del.length) : ""), n];
  }
  function bloqueHecho(k) { return hecho(BL[k].juego ? "juego" : BL[k].parte); }
  function pintaAvance() { // la barra dice lo ya logrado (guardado) y, en el bloque actual, hasta qué pantalla llegó
    var b5 = $('[data-paso-ir="5"]'), ic = $("svg", b5); ic.replaceWith(sello());
    $$("[data-gana]").forEach(function (g) { g.replaceChildren(sello()); });
    if (!BL) return;
    var ya = [true, act > 0, BL.every(function (b, k) { return b.juego || bloqueHecho(k); }), hecho("juego"), !!Almacen.quiz(COD), !!Almacen.insignia(COD)];
    $$("[data-paso-ir]").forEach(function (b) { b.classList.toggle("hecho", ya[+b.dataset.pasoIr]); });
    $$("[data-bloque-ir]").forEach(function (b) {
      var k = +b.dataset.bloqueIr, del = pant.filter(function (p) { return p.dataset.bloque === String(k); }), f = bloqueHecho(k) ? 1 : k === bloqueDe(act) ? del.indexOf(pant[act]) / del.length + .12 : 0;
      b.classList.toggle("hecho", bloqueHecho(k)); if (k === bloqueDe(act)) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      $("i", b).style.setProperty("width", Math.round(f * 100) + "%"); b.setAttribute("aria-label", b.dataset.rotulo + (bloqueHecho(k) ? ". Hecho" : ""));
    });
  }
  function pendiente() { // primera pantalla de lo que falta para la insignia
    if (BL) for (var k = 0; k < BL.length; k++) if (!bloqueHecho(k)) return [pant.findIndex(function (p) { return p.dataset.bloque === String(k); }), BL[k].juego ? "Jugar el minijuego" : "Seguir en el bloque " + numBloque(k)];
    return [pant.findIndex(function (p) { return p.id === "quiz"; }), "Hacer el quiz"];
  }
  // al completar un reto o un juego: seguir o repetir, sin salir de la página
  function salidaDe(caja, parte, extra, repetir, quieta) {
    var f = h("div", { class: "fin-reto" }, h("p", { class: "mejor", role: "status" }, mejorTxt(parte) + "." + extra), h("div", { class: "fila" }, h("button", { type: "button", class: "boton", clic: function () { siguiente(1); } }, rotuloSig()), Z.repite("Jugar de nuevo", repetir)));
    caja.append(f); if (!quieta) setTimeout(function () { Z.mostrar(f); }, UI.reducir ? 0 : 350);
  }
  function rotuloSig() { if (!act) return "Empezar la misión"; var a = bloqueDe(act), b = act + 1 < pant.length ? bloqueDe(act + 1) : -1; return !BL || a === b || act === pant.length - 1 ? "Siguiente" : b >= 0 && BL[b].juego ? "¡A jugar!" : b >= 0 ? "Siguiente bloque" : "Siguiente"; }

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
    $(".mandos").classList.toggle("al-inicio", !i); $(".mandos [data-ir=sig] span").textContent = rotuloSig();
    if (BL) $("[data-donde]").textContent = donde(i)[0];
    else { $("[data-avance]").style.setProperty("width", (i / (pant.length - 1)) * 100 + "%"); $("[data-cuenta]").textContent = del.length > 1 ? (del.indexOf(pant[i]) + 1) + " de " + del.length : ""; }
    pintaAvance(); $$(".retomas").forEach(function (r) { r.remove(); });
    $$(".mandos [data-ir]").forEach(function (b) { b.disabled = b.dataset.ir === "ant" ? i === 0 : i === pant.length - 1; });
    if (paso === 5) premio();
    clearTimeout(espera); if (pant[i].id === "juego" && !$("[data-juego]").hidden && !Almacen.demo(COD)) espera = setTimeout(function () { if ($("dialog[open]")) return; Almacen.demo(COD, true); Demo.ver($("[data-juego]"), P.juego.plantilla); }, 700);
    history.replaceState(null, "", "#" + pant[i].id);
    Almacen.ultimo({ url: P.url + "#" + pant[i].id, titulo: COD + " " + P.titulo, donde: donde(i)[1] }); Almacen.pos(COD, pant[i].id);
    globo.hidden = true;
    scrollTo(0, 0); requestAnimationFrame(function () { scrollTo(0, 0); }); // el navegador intenta bajar hasta el ancla
    if (foco) pant[i].focus({ preventScroll: true });
  }
  function siguiente(d) { if (act + d >= 0 && act + d < pant.length) Z.suena("paso"); ir(act + d, true); }
  $$("[data-ir]").forEach(function (b) { b.addEventListener("click", function () { siguiente(b.dataset.ir === "sig" ? 1 : -1); }); });
  $$("[data-paso-ir]").forEach(function (b) { b.addEventListener("click", function () { var n = b.dataset.pasoIr, q = n === "2" && BL ? pendiente()[0] : -1; ir(q >= 0 && pasoDe(q) === 2 ? q : pant.findIndex(function (p) { return n === "4" ? p.id === "quiz" : p.dataset.paso === n; }), true); }); });
  $$("[data-bloque-ir]").forEach(function (b) { b.addEventListener("click", function () { ir(pant.findIndex(function (p) { return p.dataset.bloque === b.dataset.bloqueIr; }), true); }); });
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
  $$("[data-reto]").forEach(function (c) {
    var R = P.retos[+c.dataset.reto], ruta = c.firstElementChild;
    (function monta(foco) {
      c.replaceChildren(ruta);
      Z.reto(R, c, function (limpio) { var ptos = limpio ? 10 : 5, antes = Almacen.mejor(COD, R.parte); sumar(R.parte, ptos); barra.fin(); salidaDe(c, R.parte, esteDe(antes, ptos), function () { monta(true); }); });
      var barra = barraJuego(c, R.parte, function () { monta(true); });
      if (foco) { var t = $("h2", c); t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); scrollTo(0, 0); }
    })(false);
  });

  // ---------------------------------------------------------------- pregunta tipo IB, después del minijuego
  (function monta() { var c = $("[data-ib]"), ruta = c.firstElementChild; c.replaceChildren(ruta); Z.abierta(P.ib, c, function () { sumar("ib", 10); c.append(h("div", { class: "fila" }, Z.repite("Responder de nuevo", function () { monta(); $("textarea", c).focus(); }))); }); })();

  // ---------------------------------------------------------------- tarjetas de memoria: las que no sabe vuelven al final de la pila
  (function () {
    var c = $("[data-memoria]"), pila = P.memoria.slice(), total = pila.length, zona = h("div", { class: "memoria" }); c.append(zona);
    function carta(foco) {
      if (!pila.length) { sumar("memoria", 10); zona.replaceChildren(Z.resultado(true, "¡Repasaste las " + total + " tarjetas!"), Z.repite("Repasar de nuevo", function () { pila = P.memoria.slice(); carta(true); })); Z.mostrar(zona); return; }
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
    var caja = $("[data-juego]"), fin = $(".juego-fin"), ayuda = $(".ayuda", caja), pieFin = h("div", {}); $("p", fin).after(pieFin); // los botones van antes del diagrama: se ven sin bajar
    $$(".juego-fin > .boton").forEach(function (b) { b.remove(); });
    function monta(foco) {
      while (ayuda.nextSibling) ayuda.nextSibling.remove();
      ayuda.after(Demo.boton(caja, P.juego.plantilla)); caja.hidden = false; fin.hidden = true; var barra = barraJuego(caja, "juego", function () { monta(true); });
      JUEGOS[P.juego.plantilla](P.juego, caja, function (puntos) {
        var antes = Almacen.mejor(COD, "juego"); sumar("juego", puntos); barra.fin(); caja.classList.add("ganado");
        var b = Z.boton(P.juego.boton_fin, function () {
          caja.hidden = true; fin.hidden = false; pieFin.replaceChildren(); salidaDe(pieFin, "juego", esteDe(antes, puntos), function () { monta(true); }, true);
          scrollTo(0, 0); $("h2", fin).setAttribute("tabindex", "-1"); $("h2", fin).focus({ preventScroll: true });
        });
        setTimeout(function () { b.after(Z.repite("Jugar de nuevo", function () { monta(true); }), h("p", { class: "mejor" }, mejorTxt("juego") + "." + esteDe(antes, puntos))); }, 0);
        return b;
      });
      if (foco) { var t = $("h2", caja); t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); scrollTo(0, 0); }
    }
    monta(false);
  })();

  // ---------------------------------------------------------------- quiz con 3 intentos: cada error gasta uno. Sin intentos, se vuelve al inicio de la misión y el quiz empieza de nuevo
  function quiz(otra) {
    var L = otra ? Z.mezclar(P.quiz) : P.quiz; // al repetir cambia el orden de las preguntas
    var c = $("[data-quiz]"), tit = $("h2", c), vidas = 3, n = 0, buenas = 0, zona = h("div", {});
    c.replaceChildren(tit, zona);
    function marcador() { return h("div", { class: "intentos" }, h("p", {}, vidas === 1 ? "Te queda 1 intento" : "Te quedan " + vidas + " intentos"), Z.hojas(vidas)); }
    function pregunta() {
      var Q = L[n], salida = h("div", {});
      var F = Q.foto, img = "recursos/img/" + F.k, foto = h("figure", { class: "quiz-foto" }, h("img", { src: img + "-640.webp", srcset: img + "-640.webp 640w, " + img + "-1280.webp 1280w", sizes: "(min-width: 900px) 400px, 90vw", width: F.w, height: F.h, alt: F.alt, decoding: "async" }), h("figcaption", {}, "Foto: ", h("a", { href: F.url, target: "_blank", rel: "noopener noreferrer" }, F.autor), ", " + F.lic));
      zona.replaceChildren(h("div", { class: "quiz-cab" }, h("p", {}, "Pregunta " + (n + 1) + " de " + L.length), marcador()), h("div", { class: "quiz-cuerpo" }, foto, h("div", {}, h("h3", { tabindex: "-1" }, Q.pregunta),
        Z.elegir(Q.opciones, Q.correcta, function (ok, f, caja) {
          $$("button", caja).forEach(function (b, j) { b.disabled = true; if (j === Q.correcta) b.classList.add("bien"); });
          if (!ok) { vidas--; $(".intentos", zona).replaceWith(marcador()); } else buenas++;
          var ultima = n === P.quiz.length - 1, b = Z.boton(!vidas || ultima ? "Ver resultado" : "Siguiente pregunta", function () { n++; if (!vidas || ultima) fin(); else { pregunta(); $("h3", zona).focus({ preventScroll: true }); } });
          salida.append(Z.resultado(ok, ok ? "¡Correcto!" : (vidas ? "No es esa: gastaste un intento" : "No es esa: era tu último intento"), Q.explicacion), b); b.focus({ preventScroll: true }); Z.mostrar(b);
        }, true), salida)));
    }
    function fin() {
      sumar("quiz", buenas * 20); Almacen.quiz(COD, Math.round(buenas / P.quiz.length * 100));
      var paso = vidas > 0; if (paso && !Almacen.insignia(COD)) Almacen.fiesta(COD, true); if (paso) Almacen.insignia(COD, P.insignia.nombre); pintaAvance();
      zona.replaceChildren(h("div", { class: "quiz-fin" }, Z.hojas(vidas), h("h3", { tabindex: "-1" }, paso ? buenas + " de " + P.quiz.length + " correctas" : "Se acabaron tus 3 intentos"),
        h("p", { class: "mejor" }, mejorTxt("quiz", " %")), h("p", {}, paso ? "Ganaste la insignia de la misión." : "Vuelve al inicio de la misión, repasa y haz el quiz otra vez desde la primera pregunta. Tendrás 3 intentos nuevos."),
        h("div", { class: "fila" }, paso ? [Z.boton("Ver mi recompensa", function () { siguiente(1); }), Z.repite("Repetir el quiz", function () { quiz(true); $("h3", c).focus({ preventScroll: true }); })]
          : Z.boton("Volver al inicio de la misión", function () { quiz(true); ir(0, true); }))));
      $("h3", zona).focus({ preventScroll: true });
    }
    pregunta();
  }
  quiz();

  // ---------------------------------------------------------------- recompensa
  function premio() {
    var q = pendiente(), n = P.retos.filter(function (r) { return !hecho(r.parte); }).length, L = [];
    if (n) L.push(n === 1 ? "1 reto" : n + " retos"); if (!hecho("juego")) L.push("el minijuego"); if (!Almacen.insignia(COD)) L.push("el quiz");
    Fiesta.premio($("[data-premio]"), { codigo: COD, icono: P.insignia.icono, insignia: P.insignia, rotulo: "En esta misión", prog: avance(), falta: (avance() > .05 ? "Vas bien. " : "") + "Se desbloquea al pasar el quiz con tus 3 intentos. Te falta" + (L.length > 1 || n > 1 ? "n " : " ") + (L.length > 1 ? L.slice(0, -1).join(", ") + " y " + L[L.length - 1] : L[0]) + ".", seguir: Z.boton(q[1], function () { ir(q[0], true); }), boton: ["tema-" + P.tema + ".html", "Volver al tema " + P.tema] });
  }

  // ---------------------------------------------------------------- entrada por enlace (#ancla)
  function indice(id) { return pant.findIndex(function (p) { return p.id === id; }); }
  function desdeAncla() { var i = indice(decodeURIComponent(location.hash.slice(1))); ir(i < 0 ? act : i, i > 0); }
  // sin ancla: vuelve a la misma pantalla del mismo bloque donde se quedó
  function retoma() {
    var i = indice(Almacen.pos(COD)); if (i <= 0 || pasoDe(i) === 5) return false;
    ir(i, false); $(".mision").prepend(h("div", { class: "retomas", role: "status" }, h("p", {}, "Sigues donde te quedaste: " + donde(i)[1] + "."), h("button", { type: "button", class: "demo-ver", clic: function () { ir(0, true); } }, "Ir al inicio"))); return true;
  }
  addEventListener("hashchange", desdeAncla);
  document.documentElement.classList.add("lista");
  if (location.hash || !retoma()) desdeAncla();
})();
