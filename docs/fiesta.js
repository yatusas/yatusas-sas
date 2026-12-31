"use strict";
// Insignias a color con anillo de avance, celebración (confeti, giro de la insignia, contador) y sonido opcional.
// Con «reducir movimiento» no hay confeti ni giro: la insignia aparece ya desbloqueada.
(function () {
  var $ = UI.$, h = UI.h, svg = Piezas.svg, A = window.Almacen, reducir = UI.reducir;

  // borde ondulado del sello, 16 ondas
  var BORDE = (function () { var d = ""; for (var i = 0; i < 16; i++) { var a = i * Math.PI / 8, b = a + Math.PI / 16, c = a + Math.PI / 8, p = function (r, t) { return (100 + r * Math.sin(t)).toFixed(1) + " " + (100 - r * Math.cos(t)).toFixed(1); }; if (!i) d = "M" + p(72, a); d += "Q" + p(83, b) + " " + p(72, c); } return d + "z"; })();

  // o = { texto, icono: [[trazo, clase]], prog: 0..1, ganada }. Es un dibujo: el texto accesible va al lado.
  function insignia(o) {
    var s = svg("svg", { viewBox: "0 0 200 200", class: "insignia" + (o.ganada ? " ganada" : ""), "aria-hidden": "true", "data-pct": Math.round(100 * Math.min(1, o.real === undefined ? o.prog || 0 : o.real)) }), prog = o.ganada ? 1 : Math.min(1, o.prog || 0);
    svg("circle", { cx: 100, cy: 100, r: 93, class: "in-pista" }, s);
    if (prog) svg("circle", { cx: 100, cy: 100, r: 93, class: "in-arco", pathLength: 100, "stroke-dasharray": prog * 100 + " 100", transform: "rotate(-90 100 100)" }, s);
    var g = svg("g", { class: "in-sello" }, s);
    svg("path", { d: BORDE, class: "in-borde" }, g); svg("circle", { cx: 100, cy: 100, r: 59, class: "in-cara" }, g);
    if (o.icono) { var ic = svg("g", { transform: "translate(62 50) scale(1.19)" }, g); o.icono.forEach(function (t) { svg("path", { d: t[0], class: "ii-" + t[1] }, ic); }); }
    svg("text", { x: 100, y: o.icono ? 147 : 115, class: o.icono ? "in-cod" : "in-cod grande" }, g).textContent = o.texto;
    var c = svg("g", { class: "in-candado" }, s); svg("circle", { cx: 160, cy: 160, r: 27 }, c); svg("path", { d: "M147 158h26v18h-26zM152 158v-7a8 8 0 0 1 16 0v7" }, c);
    return s;
  }

  // ---- al poner el cursor (o el foco, o el dedo) sobre una insignia, un globo dice el porcentaje de avance
  var pista = h("div", { class: "pista-pct", role: "status", hidden: true }), quita = 0; document.body.append(pista);
  function verPct(s) {
    clearTimeout(quita); if (!s) { pista.hidden = true; return; }
    var r = s.getBoundingClientRect(), n = s.dataset.pct; pista.textContent = (s.classList.contains("ganada") ? "Insignia ganada · " : "") + n + " % de avance"; pista.hidden = false;
    var w = pista.offsetWidth, a = pista.offsetHeight; pista.style.setProperty("left", Math.max(8, Math.min(document.documentElement.clientWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px"); pista.style.setProperty("top", (r.top > a + 12 ? r.top - a - 8 : r.bottom + 8) + "px");
  }
  document.addEventListener("pointerover", function (ev) { if (ev.pointerType === "mouse") verPct(ev.target.closest(".insignia")); });
  document.addEventListener("pointerup", function (ev) { if (ev.pointerType === "mouse") return; var s = ev.target.closest(".insignia"); verPct(s); if (s) quita = setTimeout(verPct, 2200); });
  document.addEventListener("focusin", function (ev) { verPct(ev.target.matches(":focus-visible") && ev.target.matches("a, button") ? ev.target.querySelector(".insignia") : null); });
  addEventListener("scroll", function () { verPct(null); }, { passive: true });

  // ---- confeti en el color del tema
  function confeti(cuantos) {
    if (reducir) return;
    var e = getComputedStyle(document.body), col = [e.getPropertyValue("--c"), e.getPropertyValue("--t"), e.getPropertyValue("--c"), "#FFC53D"].map(function (x) { return x.trim(); });
    var W = innerWidth, H = innerHeight, r = Math.min(2, devicePixelRatio || 1), cv = h("canvas", { class: "confeti", width: W * r, height: H * r, "aria-hidden": "true" }), x = cv.getContext("2d"), L = [], t0 = null;
    for (var i = 0; i < cuantos; i++) { var lado = i % 2 ? 1 : -1; L.push({ x: W / 2 - lado * W * .42, y: H * .72, vx: lado * (120 + Math.random() * W * .55), vy: -(H * .75 + Math.random() * H * .75), g: Math.random() * 6, w: (Math.random() - .5) * 12, a: 6 + Math.random() * 7, c: col[i % 4], red: i % 5 === 0 }); }
    document.body.append(cv); x.scale(r, r);
    requestAnimationFrame(function cuadro(t) {
      if (t0 === null) t0 = t; var s = (t - t0) / 1000; x.clearRect(0, 0, W, H); x.globalAlpha = Math.max(0, Math.min(1, (2.9 - s) / .7));
      L.forEach(function (p) {
        var f = (1 - Math.exp(-1.5 * s)) / 1.5; x.save(); x.translate(p.x + p.vx * f, p.y + p.vy * f + 330 * s * s); x.rotate(p.g + p.w * s); x.fillStyle = p.c;
        if (p.red) { x.beginPath(); x.arc(0, 0, p.a / 2, 0, 7); x.fill(); } else x.fillRect(-p.a / 2, -p.a / 4 * Math.abs(Math.cos(s * 6 + p.g)), p.a, p.a / 2); x.restore();
      });
      if (s < 2.9 && cv.isConnected) requestAnimationFrame(cuadro); else cv.remove();
    });
  }

  // ---- sonidos cortos, hechos en el navegador. Apagados hasta que el estudiante los active; desde ahí suenan en cada respuesta
  var audio = null, ultimo = {}, NOTAS = { bien: [[660, 880], .1], mal: [[233, 185], .13], pieza: [[784], .1], paso: [[523], .1, .4], completo: [[523, 659, 784], .1], insignia: [[523, 659, 784, 1047], .11], nivel: [[587, 784, 988], .11] };
  function suena(tipo) {
    if (!A.sonido()) return; var ya = Date.now(), N = NOTAS[tipo]; if (ya - (ultimo[tipo] || 0) < 120) return; ultimo[tipo] = ya; // un mismo aviso no suena dos veces
    var C = window.AudioContext || window.webkitAudioContext; if (!C) return; audio = audio || new C();
    function toca() { N[0].forEach(function (f, i) { var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + .02 + i * N[1]; o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.4 * (N[2] || 1), t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .36); o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + .38); }); }
    if (audio.state === "running") toca(); else audio.resume().then(toca, function () { /* el navegador aún no lo permite */ });
  }
  function pintaSonido() { var si = A.sonido(); UI.$$("[data-sonido]").forEach(function (b) { b.hidden = false; b.setAttribute("aria-pressed", si ? "true" : "false"); b.title = si ? "Tocar para quitar el sonido" : "Tocar para oír aciertos y errores"; (b.querySelector("span") || b).textContent = si ? "Sonido activado" : "Activar sonido"; }); }
  document.addEventListener("click", function (ev) { if (!ev.target.closest("[data-sonido]")) return; A.sonido(!A.sonido()); pintaSonido(); suena("completo"); });
  function botonSonido() { var b = h("button", { type: "button", class: "demo-ver sonido", "data-sonido": true }); setTimeout(pintaSonido, 0); return b; }
  pintaSonido();

  function cuenta(e, de, a, pie) { if (reducir || a <= de) { e.textContent = a + pie; return; } var t0 = null; e.textContent = de + pie; requestAnimationFrame(function c(t) { if (t0 === null) t0 = t; var k = Math.min(1, (t - t0) / 1100); e.textContent = Math.round(de + (a - de) * (1 - Math.pow(1 - k, 3))) + pie; if (k < 1) requestAnimationFrame(c); }); }

  // ---- tarjeta de recompensa, igual en misiones y desafíos
  // o = { codigo, sello, icono, insignia: {nombre, texto}, prog, falta, seguir: elemento, boton: [enlace, texto], extra: [elementos] }
  function premio(c, o) {
    var n = A.nivel(), gano = !!A.insignia(o.codigo), nueva = gano && A.fiesta(o.codigo), r = A.racha(), xp = A.xpDe(o.codigo), barra = h("span", {}), d = { texto: o.sello || o.codigo, icono: o.icono, prog: o.prog };
    var marco = h("div", { class: "medalla" }); function dibuja(g) { marco.replaceChildren(insignia({ texto: d.texto, icono: d.icono, prog: g ? 1 : nueva ? 1 : d.prog, real: d.prog === undefined ? 1 : d.prog, ganada: g })); }
    var vale = h("dd", {}, xp + " XP"), dato = function (a, b) { return h("div", {}, h("dt", {}, a), b); };
    c.classList.toggle("ganado", gano); dibuja(gano && (!nueva || reducir));
    c.replaceChildren(marco, h("div", {},
      h("p", { class: "ruta" }, gano ? (nueva ? "¡Insignia desbloqueada!" : "Insignia ganada") : "Tu insignia de esta misión"), h("h2", {}, o.insignia.nombre), h("p", {}, gano ? o.insignia.texto : o.falta),
      h("dl", { class: "marcas" }, xp ? dato(o.rotulo, vale) : null, dato("Nivel", h("dd", {}, n.nombre)), r ? dato("Racha", h("dd", {}, r + (r === 1 ? " día" : " días"))) : null),
      h("div", { class: "nivel" }, barra), h("p", { class: "ayuda" }, A.cerca()),
      h("div", { class: "fila" }, gano ? null : o.seguir, h("a", { class: "boton" + (gano || !o.seguir ? "" : " sec"), href: o.boton[0] }, o.boton[1]), o.extra || null), botonSonido()));
    requestAnimationFrame(function () { barra.style.setProperty("width", (n.sig ? (n.total - n.desde) / (n.sig[1] - n.desde) * 100 : 100) + "%"); });
    if (!nueva) return;
    A.fiesta(o.codigo, false); cuenta(vale, 0, xp, " XP");
    if (reducir) { suena("insignia"); return; }
    marco.classList.add("voltea"); setTimeout(function () { dibuja(true); confeti(150); suena("insignia"); }, 620);
  }

  window.Fiesta = { insignia: insignia, premio: premio, confeti: confeti, suena: suena, botonSonido: botonSonido, nivel: function () { confeti(60); suena("nivel"); } };
})();
