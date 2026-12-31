"use strict";
// Común a todas las páginas: XP, videos, carrusel y diagramas. Nunca usa innerHTML.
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
  window.UI = { $: $, $$: $$, h: h, norm: norm, reducir: reducir, pintarXP: pintarXP, cierraVideo: cierraVideo };

  // teclas 1 a 8 (las de arriba o las del teclado numérico): llevan a ese tema desde cualquier página
  D.addEventListener("keydown", function (ev) {
    if (!/^[1-8]$/.test(ev.key) || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || ev.target.closest && ev.target.closest("input, textarea, select") || $("dialog[open]")) return; // al escribir, el número es solo un número
    var a = $(".num.t" + ev.key); if (a) { ev.preventDefault(); a.click(); }
  });

  // al volver a Inicio con un enlace del sitio, la intro no se repite (la lee intro-antes.js)
  D.addEventListener("click", function (ev) {
    var a = ev.target.closest("a[href]"); if (!a || a.origin !== location.origin || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    if (/(\/|index\.html)$/.test(a.pathname)) try { sessionStorage.setItem("yts2-intro", "1"); } catch (e) { /* sin permiso de guardar */ }
  });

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
 // ---- botón del inicio: la primera vez, misión 1.1; después, el punto exacto donde se quedó (o la misión que sigue, si ya ganó la insignia)
  (function () {
    var bc = $("[data-continuar]"), u = window.Almacen.ultimo(), M = window.YTS_MISIONES || {}, m = u && /^mision-(\d)-(\d)\.html#([\w-]+)$/.exec(u.url);
    if (!bc || !m || !M[m[1] + "." + m[2]]) return;
    var cod = m[1] + "." + m[2], todas = Object.keys(M).sort(), sig = todas[todas.indexOf(cod) + 1];
    if (m[3] === "recompensa" && window.Almacen.insignia(cod) && sig) { bc.href = M[sig].u; $("span", bc).textContent = "Continuar: " + sig + " " + M[sig].t; return; }
    bc.href = u.url; $("span", bc).textContent = "Continuar: " + cod + " " + M[cod].t + (u.donde ? " · " + u.donde : "");
  })();
  // ---- carrusel: flechas, arrastre, teclado e indicador
  var riel = $(".riel");
  if (riel) {
    var cartas = $$("li", riel), pos = $("[data-car-pos]"), pista = $(".riel-pos"), barra = $("span", pista);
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
    // al soltar, se acomoda con suavidad en la tarjeta más cercana
    var acomoda = function () { var s = riel.scrollLeft, max = riel.scrollWidth - riel.clientWidth, fin = Math.min(Math.round(s / paso()) * paso(), max); if (max - s < Math.abs(fin - s)) fin = max; clearTimeout(riel.espera); riel.scrollTo({ left: fin, behavior: reducir ? "auto" : "smooth" }); riel.espera = setTimeout(function () { riel.classList.remove("libre"); }, reducir ? 0 : 450); };
    var libre = function () { clearTimeout(riel.espera); riel.classList.add("libre"); };
    addEventListener("pointerup", function () { if (x0 === null) return; x0 = null; if (arrastro) { libre(); acomoda(); } riel.classList.remove("arrastrando"); });

    // barra gruesa: se arrastra o se toca donde se quiera ir
    var toma = null;
    var lleva = function (ev) { var r = pista.getBoundingClientRect(), a = barra.offsetWidth; riel.scrollLeft = Math.max(0, Math.min(1, (ev.clientX - toma - r.left) / (r.width - a))) * (riel.scrollWidth - riel.clientWidth); };
    pista.addEventListener("pointerdown", function (ev) { if (ev.button) return; ev.preventDefault(); var b = barra.getBoundingClientRect(); toma = ev.clientX >= b.left && ev.clientX <= b.right ? ev.clientX - b.left : b.width / 2; pista.setPointerCapture(ev.pointerId); pista.classList.add("tomada"); libre(); lleva(ev); });
    pista.addEventListener("pointermove", function (ev) { if (toma !== null) lleva(ev); });
    ["pointerup", "pointercancel"].forEach(function (t) { pista.addEventListener(t, function () { if (toma === null) return; toma = null; pista.classList.remove("tomada"); acomoda(); }); });

    // con el mouse cerca del borde izquierdo o derecho, el carrusel avanza solo hacia ese lado; más rápido cuanto más al borde
    var vel = 0, cuadro = 0, antes = 0, donde = 0;
    var desliza = function (t) {
      if (!vel || x0 !== null) { cuadro = 0; acomoda(); return; }
      var dt = Math.min(.05, (t - antes) / 1000), max = riel.scrollWidth - riel.clientWidth; antes = t; donde = Math.max(0, Math.min(max, donde + vel * 600 * dt)); riel.scrollLeft = donde;
      if (donde <= 0 && vel < 0 || donde >= max && vel > 0) { vel = 0; } cuadro = requestAnimationFrame(desliza);
    };
    if (!reducir) {
      riel.addEventListener("pointermove", function (ev) {
        if (ev.pointerType !== "mouse" || x0 !== null || riel.clientWidth < 700) { vel = 0; return; }
        var r = riel.getBoundingClientRect(), a = (ev.clientX - r.left) / r.width, borde = .2, max = riel.scrollWidth - riel.clientWidth;
        vel = a < borde && riel.scrollLeft > 1 ? -(.18 + .82 * (borde - a) / borde) : a > 1 - borde && riel.scrollLeft < max - 1 ? .18 + .82 * (a - 1 + borde) / borde : 0;
        if (vel && !cuadro) { libre(); donde = riel.scrollLeft; antes = performance.now(); cuadro = requestAnimationFrame(desliza); }
      });
      riel.addEventListener("pointerleave", function () { vel = 0; });
    }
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

  // ---- portadas 3D: se mueven solo mientras se ven. Quien pide menos movimiento o ahorra datos ve la imagen fija, y un botón las detiene todas
  var vivos = $$("video[data-src]"), red = navigator.connection;
  if (vivos.length && !reducir && !(red && red.saveData) && "IntersectionObserver" in window) {
    var QUIETO = "yts2-quieto", quieto = false; try { quieto = sessionStorage.getItem(QUIETO) === "1"; } catch (e) { /* modo privado */ }
    var anima = function (v) { if (quieto || !v.cerca || D.hidden) { v.pause(); return; } if (!v.src) v.src = v.dataset.src; var r = v.play(); if (r) r.catch(function () { /* el navegador no la deja: queda la imagen */ }); };
    var pinta = function () { $$("[data-quieto]").forEach(function (b) { b.hidden = false; b.classList.toggle("parado", quieto); b.setAttribute("aria-label", quieto ? "Mover las animaciones" : "Detener las animaciones"); }); vivos.forEach(anima); };
    vivos.forEach(function (v) { v.muted = true; v.addEventListener("playing", function () { v.classList.add("va"); }); });
    $$("[data-quieto]").forEach(function (b) { b.addEventListener("click", function () { quieto = !quieto; try { sessionStorage.setItem(QUIETO, quieto ? "1" : "0"); } catch (e) { /* modo privado */ } pinta(); }); });
    var mira = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.cerca = e.intersectionRatio >= .5; anima(e.target); }); }, { threshold: [0, .5] });
    pinta(); vivos.forEach(function (v) { mira.observe(v); }); D.addEventListener("visibilitychange", function () { vivos.forEach(anima); });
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
