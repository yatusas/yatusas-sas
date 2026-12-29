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
  window.UI = { $: $, $$: $$, h: h, reducir: reducir, pintarXP: pintarXP };

  // ---- XP en el encabezado
  function pintarXP() { var n = window.Almacen.nivel(), e = $("[data-xp]"); e.textContent = n.nombre + " · " + n.total + " XP"; }
  pintarXP();
  $$("[data-sub]").forEach(function (a) { var x = window.Almacen.xpDe(a.dataset.sub); if (x) $(".cam-est", a).textContent = x + " XP"; });
  var u = window.Almacen.ultimo(), bc = $("[data-continuar]");
  if (bc && u && /^mision-\d-\d\.html#[\w-]+$/.test(u.url)) { bc.href = u.url; $("span", bc).textContent = "Continuar donde me quedé"; }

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
  }

  // ---- paralaje suave en las fotos de cabecera
  var par = $$(".paralaje img");
  if (par.length && !reducir) {
    var mueve = function () { par.forEach(function (i) { var r = i.parentNode.getBoundingClientRect(); if (r.height && r.bottom > 0) i.style.setProperty("transform", "translateY(" + Math.max(-1, Math.min(1, -r.top / innerHeight)) * 6 + "%) scale(1.14)"); }); };
    addEventListener("scroll", function () { requestAnimationFrame(mueve); }, { passive: true }); mueve();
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
