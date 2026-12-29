"use strict";
// Recorrido de una misión: pasos, retos, minijuego «arma el sistema», quiz con hojas (vidas) y recompensa.
(function () {
  var $ = UI.$, $$ = UI.$$, h = UI.h, P = JSON.parse($("#datos").textContent), COD = P.codigo;
  var pant = $$(".pantalla"), act = 0;
  function mezclar(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function sumar(parte, puntos) { Almacen.xp(COD, parte, puntos); UI.pintarXP(); }
  // lleva a la vista lo que acaba de aparecer, sin que lo tape la barra inferior
  function mostrar(e) { e.scrollIntoView({ block: "nearest", behavior: UI.reducir ? "auto" : "smooth" }); }
  function resultado(ok, titulo, texto) { return h("div", { class: "resultado " + (ok ? "bien" : "mal"), role: "status" }, h("h3", {}, titulo), texto ? h("p", {}, texto) : null); }

  // ---------------------------------------------------------------- recorrido horizontal
  function pasoDe(i) { return +pant[i].dataset.paso; }
  function ir(i, foco) {
    if (i < 0 || i >= pant.length) return;
    var dir = i >= act ? "der" : "izq";
    pant.forEach(function (p, k) { p.hidden = k !== i; p.classList.remove("der", "izq"); });
    if (i !== act) pant[i].classList.add(dir);
    act = i;
    var paso = pasoDe(i), del = pant.filter(function (p) { return +p.dataset.paso === paso; });
    $$("[data-paso-ir]").forEach(function (b) { var n = +b.dataset.pasoIr; b.classList.toggle("hecho", n < paso); if (n === paso) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    $("[data-avance]").style.setProperty("width", (i / (pant.length - 1)) * 100 + "%");
    $("[data-cuenta]").textContent = del.length > 1 ? (del.indexOf(pant[i]) + 1) + " de " + del.length : "";
    $$(".mandos [data-ir]").forEach(function (b) { b.disabled = b.dataset.ir === "ant" ? i === 0 : i === pant.length - 1; });
    if (paso === 5) premio();
    history.replaceState(null, "", "#" + pant[i].id);
    Almacen.ultimo({ url: P.url + "#" + pant[i].id });
    globo.hidden = true;
    scrollTo(0, 0); requestAnimationFrame(function () { scrollTo(0, 0); }); // el navegador intenta bajar hasta el ancla
    if (foco) pant[i].focus({ preventScroll: true });
  }
  function siguiente(d) { ir(act + d, true); }
  $$("[data-ir]").forEach(function (b) { b.addEventListener("click", function () { siguiente(b.dataset.ir === "sig" ? 1 : -1); }); });
  $$("[data-paso-ir]").forEach(function (b) { b.addEventListener("click", function () { ir(pant.findIndex(function (p) { return p.dataset.paso === b.dataset.pasoIr; }), true); }); });
  document.addEventListener("keydown", function (ev) {
    if (ev.altKey || ev.ctrlKey || ev.metaKey || $("dialog[open]") || ev.target.closest("input, .diagrama-marco, .tablero, .bandeja")) return;
    if (ev.key === "ArrowRight") siguiente(1); else if (ev.key === "ArrowLeft") siguiente(-1);
  });
  var tx = null, ty = 0;
  $(".mision").addEventListener("touchstart", function (ev) { tx = ev.target.closest(".diagrama-marco, .juego, table") ? null : ev.touches[0].clientX; ty = ev.touches[0].clientY; }, { passive: true });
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
  var hechos = {};
  function retoHecho(i, limpio) { if (hechos[i]) return; hechos[i] = limpio ? 10 : 5; sumar("reto" + i, hechos[i]); }
  function elegir(op, correcta, alResponder) {
    var caja = h("div", { class: "opciones" }), fallos = 0;
    op.forEach(function (t, j) {
      caja.append(h("button", { type: "button", class: "opcion", clic: function (ev) {
        var b = ev.currentTarget, ok = j === correcta;
        b.classList.add(ok ? "bien" : "mal"); b.disabled = true;
        if (!ok) fallos++;
        alResponder(ok, fallos, caja);
      } }, t));
    });
    return caja;
  }
  $$("[data-reto]").forEach(function (c) {
    var i = +c.dataset.reto, R = P.retos[i], salida = h("div", {});
    c.append(h("h2", {}, R.pregunta));
    if (R.tipo === "elige") {
      c.append(elegir(R.opciones, R.correcta, function (ok, fallos, caja) {
        if (ok) { $$("button", caja).forEach(function (b) { b.disabled = true; }); salida.replaceChildren(resultado(true, "¡Correcto!", R.explicacion)); retoHecho(i, !fallos); }
        else salida.replaceChildren(resultado(false, "Todavía no", "Mira de nuevo y prueba con otra opción."));
      }));
    } else if (R.tipo === "clasifica") {
      var faltan = R.items.length, limpio = true;
      c.append(h("ul", { class: "clasifica" }, R.items.map(function (it) {
        var nota = h("p", { class: "nota", role: "status" });
        var fila = h("li", {}, h("p", {}, it.t), h("div", { class: "grupos", role: "group", "aria-label": it.t }, R.grupos.map(function (g, k) {
          return h("button", { type: "button", class: "opcion", clic: function (ev) {
            var ok = k === it.g;
            if (ok) { $$("button", fila).forEach(function (b) { b.disabled = true; }); ev.currentTarget.classList.add("bien"); nota.textContent = it.por; if (!--faltan) { salida.replaceChildren(resultado(true, "¡Todo en su lugar!")); retoHecho(i, limpio); } }
            else { limpio = false; ev.currentTarget.classList.add("mal"); ev.currentTarget.disabled = true; nota.textContent = "No es esa. " + it.por; }
          } }, g);
        })), nota);
        return fila;
      })));
    } else {
      var va = 0, bien = true, lista = h("ol", { class: "ordenados" }), pila = h("div", { class: "opciones" });
      mezclar(R.pasos).forEach(function (t) {
        pila.append(h("button", { type: "button", class: "opcion", clic: function (ev) {
          var b = ev.currentTarget;
          if (t !== R.pasos[va]) { bien = false; b.classList.remove("tiembla"); void b.offsetWidth; b.classList.add("tiembla"); salida.replaceChildren(resultado(false, "Ese paso va después", va ? "¿Qué ocurre justo después de «" + R.pasos[va - 1] + "»?" : "Busca el cambio que inicia todo.")); return; }
          lista.append(h("li", {}, t)); b.remove(); va++; salida.replaceChildren();
          if (va === R.pasos.length) { salida.replaceChildren(resultado(true, "¡Bucle completo!", R.explicacion)); retoHecho(i, bien); }
          else $("button", pila).focus({ preventScroll: true });
        } }, t));
      });
      c.append(lista, pila);
    }
    c.append(salida);
    new MutationObserver(function () { if (salida.firstChild) mostrar(salida); }).observe(salida, { childList: true });
  });

  // ---------------------------------------------------------------- tarjetas de memoria: las que no sabe vuelven al final de la pila
  (function () {
    var c = $("[data-memoria]"), pila = P.memoria.slice(), total = pila.length, zona = h("div", { class: "memoria" }); c.append(zona);
    function carta(foco) {
      if (!pila.length) {
        sumar("memoria", 10);
        zona.replaceChildren(resultado(true, "¡Repasaste las " + total + " tarjetas!"), h("button", { type: "button", class: "boton sec", clic: function () { pila = P.memoria.slice(); carta(true); } }, "Repasar otra vez")); mostrar(zona); return;
      }
      var t = pila[0], b = h("button", { type: "button", class: "naipe", clic: function () {
        b.classList.add("vuelta"); b.disabled = true; b.replaceChildren(h("small", {}, t.f), h("span", { role: "status" }, t.r));
        var si = h("button", { type: "button", class: "boton", clic: function () { pila.shift(); carta(true); } }, "La sabía");
        zona.append(h("div", { class: "fila" }, si, h("button", { type: "button", class: "boton sec", clic: function () { pila.push(pila.shift()); carta(true); } }, "Repasar después")));
        si.focus({ preventScroll: true }); mostrar(si);
      } }, h("span", {}, t.f), h("small", {}, "Piensa tu respuesta y toca para girar"));
      zona.replaceChildren(h("p", { class: "ayuda" }, pila.length === 1 ? "Queda 1 tarjeta" : "Quedan " + pila.length + " tarjetas"), b);
      if (foco) b.focus({ preventScroll: true });
    }
    carta(false);
  })();

  // ---------------------------------------------------------------- minijuego: arma el sistema
  (function () {
    var J = P.juego, caja = $("[data-juego]"), S = "http://www.w3.org/2000/svg";
    var FLECHAS = {
      fotosintesis: "M56 62V184", respiracion: "M142 184V62", lluvia: "M324 62V284", caida: "M166 222H232Q262 222 262 284",
      descomposicion: "M286 352V360Q286 392 256 392H166", absorcion: "M90 352V260", lixiviacion: "M90 424V494"
    };
    var svg = document.createElementNS(S, "svg"); svg.setAttribute("viewBox", "0 0 360 540"); svg.setAttribute("aria-hidden", "true");
    function s(tag, a) { var e = document.createElementNS(S, tag); Object.keys(a).forEach(function (k) { e.setAttribute(k, a[k]); }); svg.append(e); return e; }
    s("rect", { x: 0, y: 0, width: 360, height: 54, rx: 14, class: "tb-aire" }); s("rect", { x: 0, y: 500, width: 360, height: 40, rx: 14, class: "tb-agua" });
    s("rect", { x: 6, y: 96, width: 348, height: 350, rx: 20, class: "tb-limite" });
    Object.keys(FLECHAS).forEach(function (k) {
      var m = document.createElementNS(S, "marker"); [["id", "p-" + k], ["viewBox", "0 0 10 10"], ["refX", 8], ["refY", 5], ["markerWidth", 5], ["markerHeight", 5], ["orient", "auto"]].forEach(function (a) { m.setAttribute(a[0], a[1]); });
      var q = document.createElementNS(S, "path"); q.setAttribute("d", "M0 0L10 5L0 10z"); q.setAttribute("class", "tb-punta f-" + k); m.append(q); svg.append(m);
      s("path", { d: FLECHAS[k], class: "tb-flecha f-" + k, "marker-end": "url(#p-" + k + ")" });
    });
    var tablero = h("div", { class: "tablero" }), ronda = 0, puntos = 0, elegida = null, fallos = {};
    tablero.append(svg, h("p", { class: "tb-rot aire" }, J.fuera[0]), h("p", { class: "tb-rot rios" }, J.fuera[1]));
    var tit = h("h3", {}), pista = h("p", {}), bandeja = h("div", { class: "bandeja", role: "group", "aria-label": "Piezas" }), aviso = h("div", { class: "tb-aviso", "aria-live": "polite" });
    var casillas = {};
    J.rondas.forEach(function (r, n) { r.piezas.forEach(function (p) {
      var c = h("button", { type: "button", class: "casilla c-" + p.id + (n ? " es-flujo" : " es-caja"), "data-casilla": p.id, clic: function () { if (elegida) poner(elegida, p.id); else aviso.replaceChildren(h("p", {}, "Primero elige una pieza.")); } }, "?");
      c.disabled = n > 0; casillas[p.id] = c; tablero.append(c);
    }); });
    caja.append(h("div", { class: "juego-rejilla" }, tablero, h("div", { class: "juego-lado" }, tit, pista, h("div", { class: "juego-pie" }, bandeja, aviso))));

    function nombrar() { // cada casilla vacía se distingue también para quien usa lector de pantalla
      J.rondas[ronda].piezas.forEach(function (p) { if (casillas[p.id].textContent === "?") casillas[p.id].setAttribute("aria-label", "Casilla vacía. " + p.pista); });
    }
    function empezar() {
      var R = J.rondas[ronda]; tit.textContent = R.titulo; pista.textContent = R.pista; elegida = null;
      R.piezas.forEach(function (p) { casillas[p.id].disabled = false; });
      bandeja.replaceChildren.apply(bandeja, mezclar(R.piezas).map(ficha)); nombrar();
    }
    function marcar(p) { elegida = p; $$(".ficha", bandeja).forEach(function (f) { f.setAttribute("aria-pressed", f.dataset.pieza === (p && p.id) ? "true" : "false"); }); tablero.classList.toggle("esperando", !!p); }
    function ficha(p) {
      var f = h("button", { type: "button", class: "ficha", "data-pieza": p.id, "aria-pressed": "false" }, p.t), ini = null, fan = null;
      f.addEventListener("click", function () { if (f.dataset.solto) { delete f.dataset.solto; return; } marcar(elegida === p ? null : p);
        if (elegida && tablero.getBoundingClientRect().bottom > innerHeight - 170) tablero.scrollIntoView({ block: "start", behavior: UI.reducir ? "auto" : "smooth" }); });
      f.addEventListener("pointerdown", function (ev) { if (ev.button) return; ini = [ev.clientX, ev.clientY]; f.setPointerCapture(ev.pointerId); });
      f.addEventListener("pointermove", function (ev) {
        if (!ini) return;
        var dx = ev.clientX - ini[0], dy = ev.clientY - ini[1];
        if (!fan && Math.hypot(dx, dy) > 7) { fan = f.cloneNode(true); fan.classList.add("fantasma"); fan.setAttribute("aria-hidden", "true"); document.body.append(fan); f.classList.add("en-viaje"); marcar(p); }
        if (fan) { fan.style.setProperty("left", ev.clientX + "px"); fan.style.setProperty("top", ev.clientY + "px"); var c = bajo(ev); $$(".casilla", tablero).forEach(function (o) { o.classList.toggle("sobre", o === c); }); }
      });
      function fin(ev) {
        if (fan) { var c = ev.type === "pointerup" ? bajo(ev) : null; fan.remove(); fan = null; f.classList.remove("en-viaje"); f.dataset.solto = "1"; setTimeout(function () { delete f.dataset.solto; }, 50); $$(".casilla.sobre").forEach(function (o) { o.classList.remove("sobre"); }); if (c) poner(p, c.dataset.casilla); }
        ini = null;
      }
      f.addEventListener("pointerup", fin); f.addEventListener("pointercancel", fin);
      return f;
    }
    function bajo(ev) { // casilla más cercana al dedo, con margen
      var mejor = null, d = 46;
      $$(".casilla:not(:disabled)", tablero).forEach(function (c) { var r = c.getBoundingClientRect(), x = Math.max(r.left - ev.clientX, 0, ev.clientX - r.right), y = Math.max(r.top - ev.clientY, 0, ev.clientY - r.bottom), k = Math.hypot(x, y); if (k < d) { d = k; mejor = c; } });
      return d <= 24 ? mejor : null;
    }
    function poner(p, id) {
      var c = casillas[id];
      if (p.id !== id) { fallos[p.id] = 1; c.classList.remove("tiembla"); void c.offsetWidth; c.classList.add("tiembla"); aviso.replaceChildren(resultado(false, p.t + " no va ahí", p.pista)); return; }
      c.textContent = p.t; c.removeAttribute("aria-label"); c.disabled = true;
      var tipo = p.f === undefined ? "caja" : p.f ? "transforma" : "transfiere"; c.classList.add("puesta", tipo);
      $$(".f-" + p.id, svg).forEach(function (e) { e.classList.add(tipo); });
      puntos += fallos[p.id] ? 5 : 10; marcar(null);
      $$(".ficha", bandeja).forEach(function (f) { if (f.dataset.pieza === p.id) f.remove(); });
      aviso.replaceChildren(resultado(true, p.t, p.por));
      if (bandeja.children.length) { bandeja.children[0].focus({ preventScroll: true }); return; }
      if (++ronda < J.rondas.length) { empezar(); return; }
      sumar("juego", puntos);
      tit.textContent = "¡Completo! +" + puntos + " XP"; pista.textContent = "En naranja, las transformaciones; en azul, las transferencias.";
      var b = h("button", { type: "button", class: "boton", clic: function () { caja.hidden = true; var f = $(".juego-fin"); f.hidden = false; scrollTo(0, 0); $("h2", f).setAttribute("tabindex", "-1"); $("h2", f).focus(); } }, "Ver el bosque completo");
      bandeja.replaceChildren(b); b.focus({ preventScroll: true });
    }
    empezar();
  })();

  // ---------------------------------------------------------------- quiz con 3 hojas
  function hojas(n) {
    var r = h("p", { class: "hojas", role: "img", "aria-label": n + " de 3 hojas" });
    for (var i = 0; i < 3; i++) { var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), p = document.createElementNS("http://www.w3.org/2000/svg", "path"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", i < n ? "viva" : "caida"); p.setAttribute("d", "M5 19C4 10 10 4 20 4c0 10-6 16-15 15z"); s.append(p); r.append(s); }
    return r;
  }
  function quiz() {
    var c = $("[data-quiz]"), tit = $("h2", c), vidas = 3, n = 0, buenas = 0, zona = h("div", {});
    c.replaceChildren(tit, zona);
    function pregunta() {
      var Q = P.quiz[n], salida = h("div", {});
      zona.replaceChildren(h("div", { class: "quiz-cab" }, h("p", {}, "Pregunta " + (n + 1) + " de " + P.quiz.length), hojas(vidas)), h("h3", { tabindex: "-1" }, Q.pregunta),
        elegir(Q.opciones, Q.correcta, function (ok, f, caja) {
          $$("button", caja).forEach(function (b, j) { b.disabled = true; if (j === Q.correcta) b.classList.add("bien"); });
          if (ok) buenas++; else { vidas--; $(".hojas", zona).replaceWith(hojas(vidas)); }
          var ultima = n === P.quiz.length - 1, b = h("button", { type: "button", class: "boton", clic: function () { n++; if (!vidas || ultima) fin(); else { pregunta(); $("h3", zona).focus({ preventScroll: true }); } } }, !vidas || ultima ? "Ver resultado" : "Siguiente pregunta");
          salida.append(resultado(ok, ok ? "¡Correcto!" : "Perdiste una hoja", Q.explicacion), b); b.focus({ preventScroll: true }); mostrar(b);
        }), salida);
    }
    function fin() {
      sumar("quiz", buenas * 20);
      var paso = vidas > 0; if (paso) Almacen.insignia(COD, P.insignia.nombre);
      zona.replaceChildren(h("div", { class: "quiz-fin" }, hojas(vidas), h("h3", { tabindex: "-1" }, paso ? buenas + " de " + P.quiz.length + " correctas" : "Se cayeron tus 3 hojas"),
        h("p", {}, paso ? "Ganaste la insignia de la misión." : "Tranquilo: vuelven a brotar. Repasa la teoría o inténtalo otra vez; nada queda bloqueado."),
        h("div", { class: "fila" }, h("button", { type: "button", class: "boton", clic: function () { if (paso) siguiente(1); else quiz(); } }, paso ? "Ver mi recompensa" : "Intentar otra vez"),
          h("button", { type: "button", class: "boton sec", clic: function () { if (paso) quiz(); else $("[data-paso-ir='2']").click(); } }, paso ? "Repetir el quiz" : "Repasar la teoría"))));
      $("h3", zona).focus({ preventScroll: true });
    }
    pregunta();
  }
  quiz();

  // ---------------------------------------------------------------- recompensa
  function premio() {
    var c = $("[data-premio]"), n = Almacen.nivel(), x = Almacen.xpDe(COD), ins = Almacen.insignia(COD), r = Almacen.racha();
    var barra = h("span", {}), pct = n.sig ? (n.total - n.desde) / (n.sig[1] - n.desde) * 100 : 100;
    c.replaceChildren(
      h("div", { class: "medalla" + (ins ? "" : " apagada"), "aria-hidden": "true" }, h("span", {}, COD)),
      h("div", {}, h("h2", {}, ins ? "Insignia: " + P.insignia.nombre : "Tu insignia te espera"),
        h("p", {}, ins ? P.insignia.texto : "Termina el quiz con al menos una hoja para ganarla."),
        h("dl", { class: "marcas" }, h("div", {}, h("dt", {}, "En esta misión"), h("dd", {}, x + " XP")), h("div", {}, h("dt", {}, "Nivel"), h("dd", {}, n.nombre)), h("div", {}, h("dt", {}, "Racha"), h("dd", {}, r + (r === 1 ? " día" : " días")))),
        h("div", { class: "nivel" }, barra), h("p", { class: "ayuda" }, n.sig ? "Te faltan " + (n.sig[1] - n.total) + " XP para el nivel " + n.sig[0] + "." : "Llegaste a la comunidad clímax."),
        h("a", { class: "boton", href: "tema-" + P.tema + ".html" }, "Volver al tema " + P.tema)));
    requestAnimationFrame(function () { barra.style.setProperty("width", pct + "%"); });
  }

  // ---------------------------------------------------------------- entrada por enlace (#ancla)
  function desdeAncla() {
    var id = decodeURIComponent(location.hash.slice(1)), g = id.match(/^glosario-(\d+)$/), i = pant.findIndex(function (p) { return p.id === id; });
    if (g) { ir(act); moch.showModal(); var e = document.getElementById(id); if (e) { e.scrollIntoView({ block: "center" }); e.focus({ preventScroll: true }); } return; }
    if (moch.open) moch.close();
    ir(i < 0 ? act : i, i > 0);
  }
  addEventListener("hashchange", desdeAncla);
  document.documentElement.classList.add("lista");
  desdeAncla();
})();
