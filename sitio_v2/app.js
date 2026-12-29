"use strict";
// Común a todas las páginas: búsqueda, XP, carrusel, paralaje y diagramas. Nunca usa innerHTML.
(function () {
  var D = document, reducir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function h(tag, attrs) {
    var e = D.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "clic") e.addEventListener("click", attrs[k]);
      else if (attrs[k] !== false && attrs[k] != null) e.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    });
    for (var i = 2; i < arguments.length; i++) if (arguments[i] != null) [].concat(arguments[i]).forEach(function (c) { e.append(c); });
    return e;
  }
  function norm(s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
  window.UI = { $: $, $$: $$, h: h, reducir: reducir, pintarXP: pintarXP, cierraVideo: cierraVideo };

  // ---- videos de YouTube: el reproductor (sin cookies) se crea al tocar y se quita al salir
  var tapas = []; // marcos con el reproductor puesto: [marco, tapa]
  function reproductor(a) {
    return h("iframe", { src: "https://www.youtube-nocookie.com/embed/" + a.dataset.video + "?autoplay=1&rel=0&playsinline=1&hl=es", title: "Video: " + a.dataset.titulo, allow: "autoplay; encrypted-media; fullscreen; picture-in-picture", allowfullscreen: true, referrerpolicy: "strict-origin-when-cross-origin" });
  }
  function cierraVideo() { tapas.splice(0).forEach(function (t) { t[0].replaceChildren(t[1]); }); }
  D.addEventListener("click", function (ev) {
    var a = ev.target.closest("a[data-video]");
    if (!a || !/^[\w-]{11}$/.test(a.dataset.video) || ev.ctrlKey || ev.metaKey || ev.shiftKey || location.protocol === "file:") return; // YouTube no se deja insertar en archivos abiertos con doble clic: se abre en otra pestaña
    ev.preventDefault(); cierraVideo();
    var f = reproductor(a);
    if (a.hasAttribute("data-corto") || a.hasAttribute("data-ventana")) {
      var ancho = a.hasAttribute("data-ventana");
      var d = h("dialog", { class: "video-corto" + (ancho ? " ancho" : ""), "aria-label": a.dataset.titulo }, h("div", { class: "video-corto-cab" }, h("p", {}, a.dataset.titulo), h("button", { type: "button", class: "boton sec", clic: function () { d.close(); } }, "Cerrar")), h("div", { class: ancho ? "video-marco" : "video-alto" }, f), h("p", { class: "video-ir" }, a.dataset.mision ? h("a", { class: "boton", href: a.dataset.mision }, "Ir a la misión " + a.dataset.cod) : null, h("a", { href: a.href, target: "_blank", rel: "noopener" }, "Abrir en YouTube")));
      d.addEventListener("close", function () { d.remove(); a.focus({ preventScroll: true }); });
      d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
      D.body.append(d); d.showModal();
    } else { tapas.push([a.parentNode, a]); a.parentNode.replaceChildren(f); f.focus(); }
  });

  // ---- XP en el encabezado: el contador sube y el aviso dice la meta más cercana
  var nivelAntes = null, xpAntes = 0, cuenta = 0;
  function pintarXP(mas) {
    var A = window.Almacen, n = A.nivel(), e = $("[data-xp]"), de = xpAntes; xpAntes = n.total;
    function pon(v) { e.textContent = n.nombre + (v ? " · " + v + " XP" : ""); }
    cancelAnimationFrame(cuenta);
    if (mas && !reducir) { var t0 = performance.now(); (function sube(t) { var k = Math.min(1, Math.max(0, (t - t0) / 700)); pon(Math.round(de + (n.total - de) * k)); if (k < 1) cuenta = requestAnimationFrame(sube); })(t0); } else pon(n.total);
    if (mas) {
      var sube = nivelAntes && nivelAntes !== n.nombre, a = h("div", { class: "aviso-xp" + (sube ? " nivel-nuevo" : ""), role: "status" }, h("span", { class: "mas" }, "+" + mas + " XP"), h("span", {}, sube ? "¡Subiste a " + n.nombre + "!" : A.cerca()));
      $$(".aviso-xp").forEach(function (x) { x.remove(); }); D.body.append(a); setTimeout(function () { a.remove(); }, sube ? 4000 : 2800);
      if (sube && window.Fiesta) window.Fiesta.nivel();
    }
    nivelAntes = n.nombre;
  }  // tiempo de estudio: cuenta cada 10 s solo si la página está a la vista y hubo actividad en los últimos 2 minutos
  var temaPag = +D.body.dataset.tema, ultimaAct = Date.now();
  if (temaPag) {
    ["pointerdown", "keydown", "scroll", "touchstart"].forEach(function (t) { addEventListener(t, function () { ultimaAct = Date.now(); }, { passive: true }); });
    setInterval(function () { if (D.visibilityState === "visible" && Date.now() - ultimaAct < 120000) window.Almacen.tiempo(temaPag, 10); }, 10000);
  }
  pintarXP();
  $$("[data-sub]").forEach(function (a) { var x = window.Almacen.xpDe(a.dataset.sub), i = window.Almacen.insignia(a.dataset.sub); if (x) $(".cam-est", a).textContent = x + " XP" + (i ? " ★" : ""); });
  // ---- botón del inicio: la primera vez, misión 1.1; después, el punto exacto donde se quedó (o la misión que sigue, si ya ganó la insignia)
  (function () {
    var bc = $("[data-continuar]"), u = window.Almacen.ultimo(), M = window.YTS_MISIONES || {}, m = u && /^mision-(\d)-(\d)\.html#([\w-]+)$/.exec(u.url);
    if (!bc || !m || !M[m[1] + "." + m[2]]) return;
    var cod = m[1] + "." + m[2], todas = Object.keys(M).sort(), sig = todas[todas.indexOf(cod) + 1];
    if (m[3] === "recompensa" && window.Almacen.insignia(cod) && sig) { bc.href = M[sig].u; $("span", bc).textContent = "Continuar: " + sig + " " + M[sig].t; return; }
    bc.href = u.url; $("span", bc).textContent = "Continuar: " + cod + " " + M[cod].t + (u.donde ? " · " + u.donde : "");
  })();
  // ---- búsqueda única
  var q = $("#q"), panel = $("#resultados"), busca = $(".busca"), sel = -1;
  var IDX = (window.YTS_INDICE || []).map(function (e) { return { e: e, t: norm(e.t), x: norm(e.x) }; });
  function buscar(txt) {
    var p = norm(txt).split(/[^a-z0-9.ñ]+/).filter(Boolean);
    if (!p.length) return [];
    return IDX.map(function (r) {
      var s = 0;
      var ok = p.every(function (w) {
        if (r.t.indexOf(w) === 0) s += 12; else if ((" " + r.t).indexOf(" " + w) >= 0) s += 8; else if (r.t.indexOf(w) >= 0) s += 4; else if ((" " + r.x).indexOf(" " + w) >= 0) s += 1; else return false;
        return true;
      });
      return ok ? { s: s, e: r.e } : null;
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 7).map(function (r) { return r.e; });
  }
  function cerrarPanel() { panel.hidden = true; sel = -1; q.setAttribute("aria-expanded", "false"); q.removeAttribute("aria-activedescendant"); busca.classList.remove("abierta"); }
  function pintar() {
    var r = buscar(q.value); sel = -1; panel.replaceChildren();
    if (!q.value.trim()) { panel.hidden = true; q.setAttribute("aria-expanded", "false"); return; }
    if (!r.length) panel.append(h("p", {}, "No hay resultados para «" + q.value.trim() + "». Prueba con otra palabra."));
    r.forEach(function (e, i) { panel.append(h("a", { href: e.u, role: "option", id: "res-" + i, "aria-selected": "false" }, h("span", {}, e.t), h("small", {}, e.c + (e.x ? ": " + e.x.slice(0, 90) + (e.x.length > 90 ? "…" : "") : "")))); });
    panel.hidden = false; q.setAttribute("aria-expanded", "true");
  }
  function abrirBusca() { busca.classList.add("abierta"); q.focus(); q.select(); }
  q.addEventListener("input", pintar);
  q.addEventListener("focus", function () { if (q.value) pintar(); });
  q.addEventListener("keydown", function (ev) {
    var op = $$("a", panel);
    if (ev.key === "Escape") { cerrarPanel(); q.blur(); }
    else if ((ev.key === "ArrowDown" || ev.key === "ArrowUp") && op.length) {
      ev.preventDefault(); sel = (sel + (ev.key === "ArrowDown" ? 1 : -1) + op.length) % op.length;
      op.forEach(function (a, i) { a.setAttribute("aria-selected", i === sel ? "true" : "false"); });
      q.setAttribute("aria-activedescendant", "res-" + sel);
    } else if (ev.key === "Enter" && op.length) { ev.preventDefault(); op[Math.max(sel, 0)].click(); }
  });
  panel.addEventListener("click", function (ev) { if (ev.target.closest("a")) setTimeout(cerrarPanel, 0); });
  $(".busca-abrir").addEventListener("click", abrirBusca);
  D.addEventListener("click", function (ev) { if (!busca.contains(ev.target)) cerrarPanel(); });
  D.addEventListener("focusin", function (ev) { if (!busca.contains(ev.target)) cerrarPanel(); });
  D.addEventListener("keydown", function (ev) {
    if (ev.key === "/" && !/^(INPUT|TEXTAREA)$/.test(ev.target.tagName) && !$("dialog[open]")) { ev.preventDefault(); abrirBusca(); }
  });

  // ---- carrusel: flechas, arrastre, teclado e indicador
  var riel = $(".riel");
  if (riel) {
    var cartas = $$("li", riel), pos = $("[data-car-pos]"), barra = $(".riel-pos span");
    var paso = function () { return cartas[1].offsetLeft - cartas[0].offsetLeft; };
    var mover = function (n) { riel.scrollBy({ left: n * paso(), behavior: reducir ? "auto" : "smooth" }); };
    var marcar = function () {
      var max = riel.scrollWidth - riel.clientWidth, f = max ? riel.scrollLeft / max : 0;
      var i = Math.min(7, Math.round(riel.scrollLeft / paso()));
      if (f > .98) i = 7;
      pos.textContent = "Tema " + (i + 1) + " de 8";
      barra.style.setProperty("width", riel.clientWidth / riel.scrollWidth * 100 + "%");
      barra.style.setProperty("margin-left", f * (100 - riel.clientWidth / riel.scrollWidth * 100) + "%");
      $("[data-car='-1']").disabled = f < .01; $("[data-car='1']").disabled = f > .99;
    };
    $$("[data-car]").forEach(function (b) { b.addEventListener("click", function () { mover(+b.dataset.car); }); });
    riel.addEventListener("scroll", function () { requestAnimationFrame(marcar); }, { passive: true });
    addEventListener("resize", marcar);
    riel.addEventListener("keydown", function (ev) {
      var d = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
      if (!d) return;
      ev.preventDefault();
      var i = cartas.indexOf(D.activeElement.closest("li"));
      if (i < 0) mover(d); else { var n = cartas[Math.max(0, Math.min(7, i + d))]; $("a", n).focus({ preventScroll: true }); n.scrollIntoView({ inline: "center", block: "nearest", behavior: reducir ? "auto" : "smooth" }); }
    });
    var x0 = null, s0 = 0, arrastro = false;
    riel.addEventListener("pointerdown", function (ev) { if (ev.pointerType !== "mouse" || ev.button) return; x0 = ev.clientX; s0 = riel.scrollLeft; arrastro = false; });
    addEventListener("pointermove", function (ev) { if (x0 === null) return; var dx = ev.clientX - x0; if (Math.abs(dx) > 6) { arrastro = true; riel.classList.add("arrastrando"); } if (arrastro) riel.scrollLeft = s0 - dx; });
    addEventListener("pointerup", function () { if (x0 === null) return; x0 = null; riel.classList.remove("arrastrando"); });
    riel.addEventListener("click", function (ev) { if (arrastro) { ev.preventDefault(); arrastro = false; } }, true);
    marcar();

    // la tarjeta se eleva y sigue al cursor (máximo 8°), muestra su pregunta y atenúa a las demás. En pantallas táctiles, el primer toque muestra la pregunta y el segundo entra.
    var puntero = "mouse", viva = null;
    var vive = function (li) { if (li === viva) return; if (viva) { viva.classList.remove("viva"); ["--rx", "--ry"].forEach(function (v) { viva.style.removeProperty(v); }); } viva = li; if (li) li.classList.add("viva"); riel.classList.toggle("con-viva", !!li); };
    addEventListener("pointerdown", function (ev) { puntero = ev.pointerType; if (viva && !viva.contains(ev.target)) vive(null); }, true);
    cartas.forEach(function (li) {
      li.addEventListener("pointerenter", function (ev) { if (ev.pointerType === "mouse" && x0 === null) vive(li); });
      li.addEventListener("pointerleave", function (ev) { if (ev.pointerType === "mouse" && viva === li) vive(null); });
      li.addEventListener("pointermove", function (ev) {
        if (ev.pointerType !== "mouse" || viva !== li) return; if (arrastro) { vive(null); return; }
        var r = li.getBoundingClientRect(), a = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)), b = Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height));
        li.style.setProperty("--mx", a * 100 + "%"); li.style.setProperty("--my", b * 100 + "%"); if (reducir) return;
        li.style.setProperty("--ry", ((a - .5) * 16).toFixed(2) + "deg"); li.style.setProperty("--rx", ((.5 - b) * 12).toFixed(2) + "deg");
      });
      li.addEventListener("focusin", function () { if ($("a", li).matches(":focus-visible")) vive(li); });
      li.addEventListener("focusout", function () { if (viva === li) vive(null); });
      li.addEventListener("click", function (ev) { if (puntero === "touch" && ev.detail && viva !== li) { ev.preventDefault(); vive(li); } });
    });
    // entran una tras otra y un reflejo las recorre; se repite al mover el carrusel
    if (!reducir && "IntersectionObserver" in window) {
      cartas.forEach(function (li, i) { li.style.setProperty("--n", i % 3); });
      var ve = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.intersectionRatio >= .3) e.target.classList.add("llega"); else if (!e.isIntersecting) e.target.classList.remove("llega"); }); }, { threshold: [0, .3] });
      riel.classList.add("animado"); cartas.forEach(function (li) { ve.observe(li); });
    }
  }

  // ---- diagramas: se dibujan al entrar en pantalla y se pueden tocar
  $$("[data-diagrama]").forEach(function (f) {
    var info = $(".diagrama-info", f), zonas = $$("[data-titulo]", f);
    $$("[data-d]", f).forEach(function (e) { e.style.setProperty("--d", e.dataset.d + "s"); });
    $$(".trazo", f).forEach(function (e) { e.style.setProperty("--len", Math.ceil(e.getTotalLength()) + 1); });
    zonas.forEach(function (z) {
      z.setAttribute("tabindex", "0"); z.setAttribute("role", "button"); z.setAttribute("aria-label", z.dataset.titulo);
      function ver() { zonas.forEach(function (o) { o.classList.toggle("activa", o === z); }); info.replaceChildren(h("span", { class: "rotulo" }, z.dataset.titulo + ". "), z.dataset.info); }
      z.addEventListener("click", ver);
      z.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); ver(); } });
    });
    if (reducir || !("IntersectionObserver" in window)) { f.classList.add("vista"); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { f.classList.add("vista"); io.disconnect(); } }); }, { threshold: .15 });
    io.observe(f);
  });
})();
