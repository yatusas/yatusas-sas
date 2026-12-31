"use strict";
// Piezas que comparten las misiones, los minijuegos y los desafíos.
(function () {
  var $ = UI.$, $$ = UI.$$, h = UI.h, S = "http://www.w3.org/2000/svg";
  function mezclar(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function svg(tag, a, padre) { var e = document.createElementNS(S, tag); Object.keys(a || {}).forEach(function (k) { e.setAttribute(k, a[k]); }); if (padre) padre.append(e); return e; }
  // lleva a la vista lo que acaba de aparecer, sin que lo tape la barra inferior
  function mostrar(e) { e.scrollIntoView({ block: "nearest", behavior: UI.reducir ? "auto" : "smooth" }); }
  function suena(tipo) { if (window.Fiesta) window.Fiesta.suena(tipo); }
  function resultado(ok, titulo, texto) { suena(ok ? "bien" : "mal"); return h("div", { class: "resultado " + (ok ? "bien" : "mal"), role: "status" }, h("h3", {}, titulo), texto ? h("p", {}, texto) : null); }
  function tiembla(e) { suena("mal"); e.classList.remove("tiembla"); void e.offsetWidth; e.classList.add("tiembla"); }
  // una respuesta equivocada no queda seleccionada: avisa un momento y se suelta; solo la correcta se queda marcada
  function rechaza(b) { b.classList.add("mal"); tiembla(b); clearTimeout(b.suelta); b.suelta = setTimeout(function () { b.classList.remove("mal", "tiembla"); }, 1100); }
  function boton(texto, clic, sec) { return h("button", { type: "button", class: "boton" + (sec ? " sec" : ""), clic: clic }, texto); }

  // botón con la flecha circular: volver a jugar sin recargar la página
  function repite(texto, clic, clase) { var b = h("button", { type: "button", class: clase || "boton sec", clic: clic }), s = svg("svg", { viewBox: "0 0 24 24", class: "ico", "aria-hidden": "true" }, b); svg("path", { d: "M20 12a8 8 0 1 1-2.500-5.800M20 3v5h-5" }, s); b.append(h("span", {}, texto)); return b; }

  function elegir(op, correcta, alResponder, unaVez) { // unaVez: en el quiz la primera respuesta es la que vale
    var caja = h("div", { class: "opciones" }), fallos = 0;
    op.forEach(function (t, j) {
      caja.append(h("button", { type: "button", class: "opcion", clic: function (ev) {
        var b = ev.currentTarget, ok = j === correcta;
        if (ok || unaVez) { b.classList.add(ok ? "bien" : "mal"); b.disabled = true; } else rechaza(b);
        if (!ok) fallos++;
        alResponder(ok, fallos, caja, j);
      } }, t));
    });
    return caja;
  }

  // términos de instrucción del IB: qué pide cada uno (según las separatas del curso)
  var TERMINO = { indica: ["Indica", "Respuesta breve, sin explicar."], explica: ["Explica", "Da las causas y sus efectos, en orden."], evalua: ["Evalúa", "Pesa lo que está a favor y en contra, y concluye."] };
  function puntosDe(R) { return R.tipo === "marca" ? R.opciones.filter(function (o) { return o.ok; }).length : R.tipo === "clasifica" ? R.items.length : R.tipo === "completa" ? R.nodos.filter(function (n) { return n.r; }).length : R.tipo === "cadena" ? R.cadena.length : R.tipo === "balance" ? R.favor.length + R.contra.length + 1 : R.pauta.length; }
  function consigna(R) { var T = TERMINO[R.termino], n = puntosDe(R); return h("p", { class: "consigna" }, h("span", { class: "instr instr-" + R.termino }, T[0]), h("span", {}, T[1]), h("span", { class: "valor" }, "[" + n + (n === 1 ? " punto]" : " puntos]"))); }
  function modelo(titulo, texto) { suena("completo"); return h("div", { class: "resultado bien", role: "status" }, h("h3", {}, titulo), h("p", { class: "modelo-rot" }, "Respuesta modelo"), h("p", {}, texto)); }

  // pregunta abierta: el estudiante escribe, compara con la pauta y marca los puntos que sí incluyó. El texto no se guarda.
  function abierta(R, c, alTerminar) {
    var t = h("textarea", { id: "respuesta-ib", rows: "6", spellcheck: "true" }), aviso = h("div", { "aria-live": "polite" }), pie = h("div", {});
    var b = boton("Comparar con la pauta", function () {
      if (t.value.trim().length < 30) { aviso.replaceChildren(resultado(false, "Escribe un poco más", "Primero responde con tus palabras; después verás la pauta.")); t.focus(); return; }
      aviso.replaceChildren(); b.remove(); t.readOnly = true;
      var va = h("p", { class: "llevas", role: "status" }, "Marca los puntos que sí están en tu respuesta."), cajas = R.pauta.map(function (p, i) {
        var x = h("input", { type: "checkbox", id: "pauta-" + i }); x.addEventListener("change", function () { var n = $$("input:checked", pie).length; va.textContent = "Tu respuesta suma " + n + " de " + R.pauta.length + (n === 1 ? " punto." : " puntos.") + (n === R.pauta.length ? " ¡Completa!" : " Mira qué te faltó."); });
        return h("li", {}, x, h("label", { for: "pauta-" + i }, h("span", { class: "rotulo" }, p[0]), " " + p[1]));
      });
      pie.replaceChildren(h("h3", { tabindex: "-1" }, "Pauta de corrección"), h("ul", { class: "pauta" }, cajas), va, modelo("Así puede quedar", R.modelo));
      $("h3", pie).focus({ preventScroll: true }); mostrar($("h3", pie)); alTerminar();
    });
    c.append(consigna(R), h("h2", {}, R.pregunta), h("label", { for: "respuesta-ib", class: "ayuda" }, "Escribe tu respuesta. No se guarda ni se envía."), t, aviso, h("div", { class: "fila" }, b), pie);
  }

  // un reto (marca, clasifica, cadena o balance). alTerminar(limpio); alFallar() solo la primera vez
  function reto(R, c, alTerminar, alFallar) {
    var salida = h("div", {}), limpio = true;
    function falla() { if (limpio) { limpio = false; if (alFallar) alFallar(); } }
    function clasificar(items, grupos, alCompletar) { // filas con un botón por grupo
      var faltan = items.length;
      c.append(h("ul", { class: "clasifica" + (grupos.length > 2 ? " de-tres" : "") }, items.map(function (it) {
        var nota = h("p", { class: "nota", role: "status" });
        var fila = h("li", {}, h("p", {}, it.t), h("div", { class: "grupos", role: "group", "aria-label": it.t }, grupos.map(function (g, k) {
          return h("button", { type: "button", class: "opcion", clic: function (ev) {
            if (k === it.g) {
              $$("button", fila).forEach(function (b) { b.disabled = true; }); ev.currentTarget.classList.add("bien"); nota.textContent = it.por || ""; suena("bien");
              if (!--faltan) alCompletar();
            } else { falla(); rechaza(ev.currentTarget); nota.textContent = "No es esa. " + (it.por || "Piensa si ayuda o perjudica."); }
          } }, g);
        })), nota);
        return fila;
      })));
    }
    c.append(consigna(R), h("h2", {}, R.pregunta), Demo.boton(c, R.tipo === "clasifica" ? "agrupa" : R.tipo));
    if (R.contexto) c.append(h("p", {}, R.contexto));
    if (R.tipo === "marca") {
      var quedan = puntosDe(R), op = h("div", { class: "opciones" });
      mezclar(R.opciones).forEach(function (o) {
        op.append(h("button", { type: "button", class: "opcion", clic: function (ev) {
          if (!o.ok) { falla(); rechaza(ev.currentTarget); salida.replaceChildren(resultado(false, "Esa no", o.por)); return; }
          ev.currentTarget.classList.add("bien"); ev.currentTarget.disabled = true;
          if (--quedan) { salida.replaceChildren(resultado(true, "¡Bien!", "Te falta" + (quedan === 1 ? " 1." : "n " + quedan + "."))); return; }
          $$("button", op).forEach(function (b) { b.disabled = true; }); salida.replaceChildren(resultado(true, "¡Correcto!", R.explicacion)); alTerminar(limpio);
        } }, o.t));
      });
      c.append(op);
    } else if (R.tipo === "clasifica") {
      clasificar(R.items, R.grupos, function () { salida.replaceChildren(resultado(true, "¡Todo en su lugar!")); alTerminar(limpio); });
    } else if (R.tipo === "completa") { // diagrama con huecos: cada pieza se arrastra (o se toca) hasta su lugar
      var libres = puntosDe(R), mano = null, ban = h("div", { class: "bandeja completa", role: "group", "aria-label": "Piezas" }), esq = h("ol", { class: "cadena esquema" }, R.nodos.map(function (n) {
        if (!n.r) return h("li", { class: "dado" }, h("span", { class: "frase" }, n.t));
        return h("li", {}, h("span", { class: "eslabon" }, n.t), h("button", { type: "button", class: "hueco", "aria-label": n.t + ": falta una pieza", clic: function (ev) { if (mano) poner(mano, ev.currentTarget); else salida.replaceChildren(resultado(false, "Primero elige una pieza", "Tócala y después toca su lugar.")); } }, "?"));
      })), huecosC = $$(".hueco", esq);
      var tomar = function (b) { mano = b; $$(".ficha", ban).forEach(function (f) { f.setAttribute("aria-pressed", f === b ? "true" : "false"); }); esq.classList.toggle("esperando", !!b); };
      var poner = function (b, hu) {
        var n = R.nodos.filter(function (x) { return x.r; })[huecosC.indexOf(hu)], o = b.pieza; tomar(null);
        if (o.t !== n.r) { falla(); tiembla(hu); salida.replaceChildren(resultado(false, "Ahí no va", o.por || n.pista)); return; }
        hu.textContent = o.t; hu.disabled = true; hu.removeAttribute("aria-label"); hu.parentNode.classList.add("puesto"); suena("pieza"); b.remove(); salida.replaceChildren();
        if (--libres) { $(".ficha", ban).focus({ preventScroll: true }); return; }
        ban.remove(); salida.replaceChildren(resultado(true, "¡Diagrama completo!", R.explicacion)); alTerminar(limpio);
      };
      mezclar(R.nodos.filter(function (n) { return n.r; }).map(function (n) { return { t: n.r }; }).concat(R.trampas || [])).forEach(function (o) {
        var b = h("button", { type: "button", class: "ficha", "aria-pressed": "false" }, o.t); b.pieza = o;
        b.addEventListener("click", function () { if (!b.dataset.solto) tomar(mano === b ? null : b); });
        arrastrable(b, { empezar: function () { tomar(b); }, destinos: function () { return huecosC.filter(function (x) { return !x.disabled; }); }, soltar: function (x) { poner(b, x); } }); ban.append(b);
      });
      c.append(esq, ban);
    } else if (R.tipo === "balance") {
      var concl = h("div", {});
      clasificar(mezclar(R.favor.map(function (t) { return { t: t, g: 0 }; }).concat(R.contra.map(function (t) { return { t: t, g: 1 }; }))), ["A favor", "En contra"], function () {
        var V = mezclar(R.veredictos), tit = h("h3", { tabindex: "-1" }, "Ahora, la conclusión mejor sustentada");
        concl.append(tit, elegir(V.map(function (v) { return v.t; }), V.findIndex(function (v) { return v.ok; }), function (ok, f, caja, j) {
          if (!ok) { falla(); salida.replaceChildren(resultado(false, "Esa conclusión no", V[j].por)); return; }
          $$("button", caja).forEach(function (b) { b.disabled = true; }); salida.replaceChildren(modelo("¡Buena evaluación!", R.modelo)); alTerminar(limpio);
        })); tit.focus({ preventScroll: true }); mostrar(concl);
      });
      c.append(concl);
    } else { // cadena: causa → proceso → efecto
      var va = 0, N = R.cadena.length, pila = h("div", { class: "opciones" });
      var huecos = R.cadena.map(function (t, i) { return h("li", {}, h("span", { class: "eslabon" }, i === 0 ? "Causa" : i === N - 1 ? "Efecto" : "Proceso"), h("span", { class: "frase" }, "…")); }), lista = h("ol", { class: "cadena" }, huecos);
      huecos[0].classList.add("toca");
      mezclar(R.cadena.map(function (t) { return { t: t }; }).concat(R.trampas)).forEach(function (o) {
        pila.append(h("button", { type: "button", class: "opcion", clic: function (ev) {
          var b = ev.currentTarget;
          if (o.por) { falla(); rechaza(b); salida.replaceChildren(resultado(false, "Esa frase no es parte de la explicación", o.por)); return; }
          if (o.t !== R.cadena[va]) { falla(); tiembla(b); salida.replaceChildren(resultado(false, "Eso pasa después", va ? "¿Qué provoca directamente «" + R.cadena[va - 1] + "»?" : "Busca primero la causa que inicia todo.")); return; }
          $(".frase", huecos[va]).textContent = o.t; huecos[va].classList.remove("toca"); huecos[va].classList.add("puesto"); suena("pieza"); b.remove(); va++; salida.replaceChildren();
          if (va === N) { pila.remove(); salida.replaceChildren(modelo("¡Explicación completa!", R.modelo)); alTerminar(limpio); }
          else { huecos[va].classList.add("toca"); $("button:not(:disabled)", pila).focus({ preventScroll: true }); }
        } }, o.t));
      });
      c.append(lista, pila);
    }
    c.append(salida);
    new MutationObserver(function () { if (salida.firstChild) mostrar(salida); }).observe(salida, { childList: true });
  }

  // preguntas seguidas al final de un minijuego: [{pregunta, opciones: [{t, ok, por}], xp}]. alFin(puntos) devuelve el botón que cierra
  function preguntas(L, zona, alFin) {
    var k = 0, puntos = 0;
    (function una() {
      var Q = L[k], op = mezclar(Q.opciones), res = h("div", { "aria-live": "polite" }), t = h("h3", { tabindex: "-1" }, Q.pregunta), xp = Q.xp || 20;
      zona.replaceChildren(t, elegir(op.map(function (o) { return o.t; }), op.findIndex(function (o) { return o.ok; }), function (ok, f, cj, j) {
        res.replaceChildren(resultado(ok, ok ? "¡Correcto!" : "Todavía no", op[j].por)); if (!ok) { mostrar(res); return; }
        puntos += f ? xp / 2 : xp; $$("button", cj).forEach(function (b) { b.disabled = true; });
        var b = k + 1 < L.length ? boton("Siguiente", function () { k++; una(); }) : alFin(puntos); res.append(b); b.focus({ preventScroll: true }); mostrar(b);
      }), res); t.focus({ preventScroll: true }); mostrar(t);
    })();
  }

  function hojas(n) {
    var r = h("p", { class: "hojas", role: "img", "aria-label": n + " de 3 hojas" });
    for (var i = 0; i < 3; i++) svg("path", { d: "M5 19C4 10 10 4 20 4c0 10-6 16-15 15z" }, svg("svg", { viewBox: "0 0 24 24", class: i < n ? "viva" : "caida" }, r));
    return r;
  }

  // Hace que f se pueda arrastrar con ratón o dedo. o = { destinos(): [elementos], soltar(destino), empezar() }
  // El clic normal sigue funcionando; tras arrastrar, el clic se ignora (f.dataset.solto).
  function arrastrable(f, o) {
    var ini = null, fan = null;
    function bajo(ev) { // destino más cercano al dedo, con margen
      var mejor = null, d = 25;
      o.destinos().forEach(function (c) { var r = c.getBoundingClientRect(), x = Math.max(r.left - ev.clientX, 0, ev.clientX - r.right), y = Math.max(r.top - ev.clientY, 0, ev.clientY - r.bottom), k = Math.hypot(x, y); if (k < d) { d = k; mejor = c; } });
      return mejor;
    }
    f.addEventListener("pointerdown", function (ev) { if (ev.button || f.disabled) return; ini = [ev.clientX, ev.clientY]; f.setPointerCapture(ev.pointerId); });
    f.addEventListener("pointermove", function (ev) {
      if (!ini) return;
      if (!fan && Math.hypot(ev.clientX - ini[0], ev.clientY - ini[1]) > 7) {
        fan = f.cloneNode(true); fan.classList.add("fantasma"); fan.setAttribute("aria-hidden", "true"); fan.style.setProperty("width", f.offsetWidth + "px"); document.body.append(fan); f.classList.add("en-viaje"); if (o.empezar) o.empezar();
      }
      if (fan) { fan.style.setProperty("left", ev.clientX + "px"); fan.style.setProperty("top", ev.clientY + "px"); var c = bajo(ev); o.destinos().forEach(function (x) { x.classList.toggle("sobre", x === c); }); }
    });
    function fin(ev) {
      if (fan) {
        var c = ev.type === "pointerup" ? bajo(ev) : null; fan.remove(); fan = null; f.classList.remove("en-viaje");
        f.dataset.solto = "1"; setTimeout(function () { delete f.dataset.solto; }, 50);
        $$(".sobre").forEach(function (x) { x.classList.remove("sobre"); }); if (c) o.soltar(c);
      }
      ini = null;
    }
    f.addEventListener("pointerup", fin); f.addEventListener("pointercancel", fin);
  }

  window.JUEGOS = {}; // cada plantilla de minijuego (juego-*.js) se registra aquí
  window.Piezas = { mezclar: mezclar, svg: svg, mostrar: mostrar, resultado: resultado, tiembla: tiembla, boton: boton, repite: repite, elegir: elegir, reto: reto, abierta: abierta, preguntas: preguntas, hojas: hojas, arrastrable: arrastrable, suena: suena };
})();
