"use strict";
// Piezas que comparten las misiones, los minijuegos y los desafíos.
(function () {
  var $ = UI.$, $$ = UI.$$, h = UI.h, S = "http://www.w3.org/2000/svg";
  function mezclar(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function svg(tag, a, padre) { var e = document.createElementNS(S, tag); Object.keys(a || {}).forEach(function (k) { e.setAttribute(k, a[k]); }); if (padre) padre.append(e); return e; }
  // lleva a la vista lo que acaba de aparecer, sin que lo tape la barra inferior
  function mostrar(e) { e.scrollIntoView({ block: "nearest", behavior: UI.reducir ? "auto" : "smooth" }); }
  function resultado(ok, titulo, texto) { return h("div", { class: "resultado " + (ok ? "bien" : "mal"), role: "status" }, h("h3", {}, titulo), texto ? h("p", {}, texto) : null); }
  function tiembla(e) { e.classList.remove("tiembla"); void e.offsetWidth; e.classList.add("tiembla"); }
  function boton(texto, clic, sec) { return h("button", { type: "button", class: "boton" + (sec ? " sec" : ""), clic: clic }, texto); }

  function elegir(op, correcta, alResponder) {
    var caja = h("div", { class: "opciones" }), fallos = 0;
    op.forEach(function (t, j) {
      caja.append(h("button", { type: "button", class: "opcion", clic: function (ev) {
        var b = ev.currentTarget, ok = j === correcta;
        b.classList.add(ok ? "bien" : "mal"); b.disabled = true;
        if (!ok) fallos++;
        alResponder(ok, fallos, caja, j);
      } }, t));
    });
    return caja;
  }

  // un reto (elige, clasifica u ordena). alTerminar(limpio); alFallar() solo la primera vez
  function reto(R, c, alTerminar, alFallar) {
    var salida = h("div", {}), limpio = true;
    function falla() { if (limpio) { limpio = false; if (alFallar) alFallar(); } }
    c.append(h("h2", {}, R.pregunta));
    if (R.tipo === "elige") {
      c.append(elegir(R.opciones, R.correcta, function (ok, fallos, caja) {
        if (ok) { $$("button", caja).forEach(function (b) { b.disabled = true; }); salida.replaceChildren(resultado(true, "¡Correcto!", R.explicacion)); alTerminar(limpio); }
        else { falla(); salida.replaceChildren(resultado(false, "Todavía no", "Mira de nuevo y prueba con otra opción.")); }
      }));
    } else if (R.tipo === "clasifica") {
      var faltan = R.items.length;
      c.append(h("ul", { class: "clasifica" + (R.grupos.length > 2 ? " de-tres" : "") }, R.items.map(function (it) {
        var nota = h("p", { class: "nota", role: "status" });
        var fila = h("li", {}, h("p", {}, it.t), h("div", { class: "grupos", role: "group", "aria-label": it.t }, R.grupos.map(function (g, k) {
          return h("button", { type: "button", class: "opcion", clic: function (ev) {
            if (k === it.g) {
              $$("button", fila).forEach(function (b) { b.disabled = true; }); ev.currentTarget.classList.add("bien"); nota.textContent = it.por;
              if (!--faltan) { salida.replaceChildren(resultado(true, "¡Todo en su lugar!")); alTerminar(limpio); }
            } else { falla(); ev.currentTarget.classList.add("mal"); ev.currentTarget.disabled = true; nota.textContent = "No es esa. " + it.por; }
          } }, g);
        })), nota);
        return fila;
      })));
    } else {
      var va = 0, lista = h("ol", { class: "ordenados" }), pila = h("div", { class: "opciones" });
      mezclar(R.pasos).forEach(function (t) {
        pila.append(h("button", { type: "button", class: "opcion", clic: function (ev) {
          var b = ev.currentTarget;
          if (t !== R.pasos[va]) { falla(); tiembla(b); salida.replaceChildren(resultado(false, "Ese paso va después", va ? "¿Qué sigue justo después de «" + R.pasos[va - 1] + "»?" : R.inicio || "Busca el cambio que inicia todo.")); return; }
          lista.append(h("li", {}, t)); b.remove(); va++; salida.replaceChildren();
          if (va === R.pasos.length) { salida.replaceChildren(resultado(true, "¡Orden correcto!", R.explicacion)); alTerminar(limpio); }
          else $("button", pila).focus({ preventScroll: true });
        } }, t));
      });
      c.append(lista, pila);
    }
    c.append(salida);
    new MutationObserver(function () { if (salida.firstChild) mostrar(salida); }).observe(salida, { childList: true });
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

  window.Piezas = { mezclar: mezclar, svg: svg, mostrar: mostrar, resultado: resultado, tiembla: tiembla, boton: boton, elegir: elegir, reto: reto, hojas: hojas, arrastrable: arrastrable };
})();
