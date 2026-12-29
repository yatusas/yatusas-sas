"use strict";
// Intro de YATUSAS (7 s): energía → sistema → destello → logo pieza por pieza → Inicio. Solo en la página de inicio, una vez por sesión.
// %LOGO% lo pone construir.mjs: es logo-trazos.svg, el logo original separado en piezas.
(function () {
  var D = document, raiz = D.documentElement, LOGO = "%LOGO%", arranque = performance.now(); if (!raiz.classList.contains("intro")) return;
  var reducir = matchMedia("(prefers-reduced-motion: reduce)").matches, marca = D.querySelector(".marca img"), meta = D.querySelector('meta[name="theme-color"]'), color = meta && meta.content;
  try { sessionStorage.setItem("yts2-intro", "1"); } catch (e) { /* sin permiso de guardar */ }
  var S = "http://www.w3.org/2000/svg", COL = ["#F06595", "#69DB7C", "#FFD43B", "#4DABF7", "#E0A46A", "#B197FC", "#FFA94D", "#DEE2E6"], CHISPA = ["#FFD23F", "#7FD3F0", "#8EDB6B", "#17B3B0"]; // colores del logo

  // ---- capa, botón y formas de saltarla
  var capa = D.createElement("div"), porta = D.createElement("div"), saltar = D.createElement("button"), svg = D.importNode(new DOMParser().parseFromString(LOGO, "image/svg+xml").documentElement, true), fin = false, reloj = 0;
  capa.className = "intro-capa"; capa.setAttribute("data-nivel", 0); capa.setAttribute("role", "dialog"); capa.setAttribute("aria-label", "Presentación de YATUSAS"); porta.className = "intro-logo"; porta.setAttribute("aria-hidden", "true"); saltar.type = "button"; saltar.className = "intro-saltar"; saltar.textContent = "Saltar intro";
  var quietos = Array.prototype.slice.call(D.body.children).filter(function (e) { return e.tagName !== "SCRIPT"; });
  function tecla(e) { if (e.key === "Escape") { e.preventDefault(); cierra(true); } }
  function frena(e) { e.preventDefault(); }
  function gira() { if (innerWidth !== W) cierra(true); }
  function cierra(rapido) {
    if (fin) return; fin = true; cancelAnimationFrame(reloj); clearTimeout(reloj); D.removeEventListener("keydown", tecla); removeEventListener("resize", gira);
    quietos.forEach(function (e) { e.inert = false; }); raiz.classList.remove("intro", "intro-va", "intro-llega"); if (meta) meta.content = color;
    if (rapido && !reducir) { capa.classList.add("sale"); setTimeout(function () { capa.remove(); }, 260); } else capa.remove();
  }
  porta.append(svg); capa.append(porta, saltar); capa.addEventListener("click", function () { cierra(true); }); capa.addEventListener("wheel", frena, { passive: false }); D.addEventListener("keydown", tecla);
  quietos.forEach(function (e) { e.inert = true; }); if (meta) meta.content = "#04121A"; D.body.append(capa); raiz.classList.add("intro-va"); capa.tabIndex = -1; capa.focus({ preventScroll: true }); // con Tab se llega al botón

  var W = capa.clientWidth, H = capa.clientHeight, movil = W < 700, L = Math.min(W * .94, H * .8), cx = W / 2, cy = H * .455, U = Math.min(W, H) / 800; addEventListener("resize", gira); W = innerWidth === W ? W : innerWidth;
  function pon(X, Y, l) { porta.style.transform = "translate(" + (X - l / 2) + "px," + (Y - l / 2) + "px) scale(" + l / 800 + ")"; }
  if (reducir) { pon(cx, cy, L); porta.classList.add("ve"); reloj = setTimeout(function () { cierra(); }, 1000); return; } // movimiento reducido: logo fijo 1 s

  var ancho = capa.clientWidth, cv = D.createElement("canvas"), x = cv.getContext("2d"), r = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(2.4e6 / (ancho * H)));
  cv.className = "intro-lienzo"; cv.setAttribute("aria-hidden", "true"); capa.prepend(cv); function mide() { cv.width = Math.round(ancho * r); cv.height = Math.round(H * r); x.setTransform(cv.width / ancho, 0, 0, cv.height / H, 0, 0); } mide();
  var mr = marca.getBoundingClientRect(), META = [mr.left + mr.width / 2, mr.top + mr.height / 2, mr.width / .835 * .8]; // dónde aterriza el logo

  var grande = D.querySelector(".logo-grande"), cielo = grande && grande.closest("section"), tapa = D.createElement("div"); if (cielo) { var c0 = cielo.getBoundingClientRect(), g0 = grande.getBoundingClientRect(); tapa.className = "intro-tapa"; tapa.style.left = c0.left + "px"; tapa.style.top = c0.top + "px"; tapa.style.width = c0.width + "px"; tapa.style.height = c0.height + "px"; tapa.style.background = getComputedStyle(cielo).background; tapa.style.clipPath = "inset(" + (g0.top - c0.top) + "px " + (c0.right - g0.right) + "px " + (c0.bottom - g0.bottom) + "px " + (g0.left - c0.left) + "px)"; capa.prepend(tapa); }
  function azar(n) { var a = n * 9301 + 49297; return function () { a = (a * 1103515245 + 12345) % 2147483648; return a / 2147483648; }; }
  function lim(v) { return Math.max(0, Math.min(1, v)); } function tramo(t, a, b) { return lim((t - a) / (b - a)); } function mezcla(a, b, k) { return a + (b - a) * k; }
  function suave(k) { return k * k * (3 - 2 * k); } function sale(k) { return 1 - Math.pow(1 - k, 3); } function rebote(k) { return k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.6 * Math.pow(k - 1, 3) + 1.6 * Math.pow(k - 1, 2); }

  // ---- dibujos hechos una sola vez: brillos, fondo y rayos (así cada cuadro cuesta poco)
  function hoja(n, pinta) { var c = D.createElement("canvas"); c.width = c.height = n; pinta(c.getContext("2d"), n); return c; }
  var luces = {}; function brillo(px, py, R, col, a) { var s = luces[col] || (luces[col] = hoja(96, function (g, n) { var d = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); d.addColorStop(0, col); d.addColorStop(.35, col + "80"); d.addColorStop(1, col + "00"); g.fillStyle = d; g.fillRect(0, 0, n, n); })); x.globalAlpha = lim(a); x.drawImage(s, px - R, py - R, 2 * R, 2 * R); }
  var fondo = hoja(256, function (g, n) { var d = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); d.addColorStop(0, "#0E4457"); d.addColorStop(.45, "#0A2A3A"); d.addColorStop(1, "#04121A"); g.fillStyle = d; g.fillRect(0, 0, n, n); }), RF = Math.hypot(ancho, H) * .62;
  var rayos = hoja(360, function (g, n) { var c = n / 2; g.globalCompositeOperation = "lighter"; for (var i = 0; i < 30; i++) { var z = azar(i + 40), a = i * Math.PI / 15 + z() * .2, an = .012 + z() * z() * .05, l = c * (.6 + z() * .4), col = i % 3 ? "127,211,240" : "255,226,120"; for (var q = 0; q < 4; q++) { var b = an * (.4 + q * .45), d = g.createRadialGradient(c, c, 0, c, c, l); d.addColorStop(0, "rgba(" + col + ",.2)"); d.addColorStop(1, "rgba(" + col + ",0)"); g.fillStyle = d; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a - b) * l, c + Math.sin(a - b) * l); g.lineTo(c + Math.cos(a + b) * l, c + Math.sin(a + b) * l); g.fill(); } } });

  var nivel = performance.now() - arranque > 60 ? 2 : 0; // preparar esto toma unos 10 ms; si tomó mucho más, el equipo es lento y va la versión liviana
  if (nivel) { r = Math.min(r, .8); mide(); }
  // ---- el sistema: los 8 temas, cada uno con sus figuras del logo y su número, en óvalo alrededor del centro
  var ES = L / 800, alto = H > ancho, TH = alto ? Math.min(ancho * .22, 120) : Math.min(H * .15, 140), TW = alto ? TH : TH * 1.4, NODOS = [];
  for (var i = 0; i < 8; i++) { var an0 = i * Math.PI / 4 - Math.PI / 2, R0 = .385 * L; NODOS.push([cx + Math.cos(an0) * R0 * (alto ? 1 : 1.55), cy + Math.sin(an0) * R0 * (alto ? 1.4 : 1)]); }
  function en800(p) { return [(p[0] - cx + L / 2) / ES, (p[1] - cy + L / 2) / ES]; }
  var TEMA = [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 5, 6, 6, 7, 7, 7, 8, 8, 8, 3, 3]; // tema de cada figura, en el orden en que están en el logo
  var CAJA = [[314,57,180,134],[279,65,212,131],[310,68,173,126],[334,7,132,173],[324,71,149,101],[303,-8,204,198],[286,31,208,164],[274,89,231,115]]; // x, y, ancho y alto de las figuras de cada tema, enderezadas (medidas en logo-trazos.svg)

  // ---- piezas del logo: cada una con su momento y su forma de entrar
  var pz = []; (function () {
    var hijos = Array.prototype.slice.call(svg.children).filter(function (e) { return e.tagName !== "defs"; }), obj = 0, num = 0, grupos = [];
    function p(e, ini, dura, tipo, ox, oy, o) { var g = D.createElementNS(S, "g"); e[0].before(g); e.forEach(function (q) { g.append(q); }); g.setAttribute("opacity", 0); pz.push(Object.assign({ g: g, i: ini, d: dura, t: tipo, x: ox, y: oy, k: 0 }, o)); }
    for (var i = 0; i < hijos.length; i++) {
      var e = hijos[i], m = /^rotate\((-?[\d.]+) 400 400\)/.exec(e.getAttribute("transform") || ""), tx = e.getAttribute("data-texto"), R = e.getAttribute("r");
      if (m) { var n = TEMA[obj++] - 1; (grupos[n] = grupos[n] || []).push(e); }
      else if (R === "17") { var u0 = +e.getAttribute("cx"), v0 = +e.getAttribute("cy"), nn = NODOS[num]; p([e, hijos[i + 1]], 1.7 + num * .07, .4, "tema", u0, v0, { v: 3.9 + num * .07, de: en800([nn[0], nn[1] + TH / 2 + 15]), a: [u0, v0], giro: 0, s: Math.max(1, 13 / (17 * ES)) }); num++; i++; }
      else if (R === "232" || R === "218" || R === "203") p([e], 3.75 + (232 - R) * .006, .4, "crece", 400, 400);
      else if (R === "158") p([e], 3.6, .4, "crece", 400, 400);
      else if (tx === "SAS") Array.prototype.slice.call(e.children).forEach(function (q, j) { var b = q.getBBox(); p([q], 4.35 + j * .14, .4, "cae", b.x + b.width / 2, b.y + b.height / 2); });
      else if (tx === "YA TU" || (tx && nivel)) p([e], tx === "YA TU" ? 4.25 : 4.6, .35, tx === "YA TU" ? "cae" : "salta", 400, tx === "YA TU" ? 322 : 400);
      else if (tx) Array.prototype.slice.call(e.children).forEach(function (q, j, T) { var b = q.getBBox(); p([q], 4.55 + j / T.length * .4, .25, "salta", b.x + b.width / 2, b.y + b.height / 2); });
      else p([e], 5, .35, "salta", 400, 528);
    }
    grupos.forEach(function (G, n) { // se endereza cada grupo para el esquema; al volar gira hasta su sitio exacto en el logo
      var th = n * 45 > 180 ? n * 45 - 360 : n * 45, w = D.createElementNS(S, "g"); G[0].before(w); G.forEach(function (q) { w.append(q); }); w.setAttribute("transform", "rotate(" + -th + " 400 400)");
      p([w], 1.6 + n * .07, .4, "tema", 0, 0, { v: 3.9 + n * .07, de: en800(NODOS[n]), giro: th, n: n }); var q = pz[pz.length - 1], b = CAJA[n], a = th * Math.PI / 180; q.x = b[0] + b[2] / 2; q.y = b[1] + b[3] / 2; q.s = Math.min(TW / b[2], TH / b[3]) / ES;
      q.a = [400 + Math.cos(a) * (q.x - 400) - Math.sin(a) * (q.y - 400), 400 + Math.sin(a) * (q.x - 400) + Math.cos(a) * (q.y - 400)];
    });
  })();
  function logo(t) {
    if (t >= 1.55) porta.classList.add("ve");
    pz.forEach(function (q) {
      if (q.t === "tema") { var ki = tramo(t, q.i, q.i + q.d), kv = tramo(t, q.v, q.v + .85); if (ki + kv === q.k) return; q.k = ki + kv; var c = donde(q, suave(kv)); q.g.setAttribute("opacity", Math.min(1, ki * 2.4)); q.g.setAttribute("transform", "translate(" + c[0] + " " + c[1] + ") rotate(" + q.giro * suave(kv) + ") scale(" + Math.max(0, rebote(ki)) * mezcla(q.s, 1, suave(kv)) + ") translate(" + -q.x + " " + -q.y + ")"); return; }
      var k = tramo(t, q.i, q.i + q.d); if (k === q.k) return; q.k = k; var s = 1, f = 1 - sale(k);
      if (q.t === "crece") s = mezcla(.2, 1, rebote(k)); else if (q.t === "salta") s = Math.max(0, rebote(k)); else s = mezcla(2.6, 1, 1 - f);
      q.g.setAttribute("opacity", Math.min(1, k * 2.4)); if (k === 1) q.g.removeAttribute("transform"); else q.g.setAttribute("transform", "translate(" + q.x + " " + q.y + ") scale(" + s + ") translate(" + -q.x + " " + -q.y + ")");
    });
    var v = vuelo(suave(tramo(t, 5.6, 6.7))); pon(v[0], v[1], v[2]); return v;
  }
  function donde(q, k) { var c = Math.sin(k * Math.PI) * .22; return [mezcla(q.de[0], q.a[0], k) - (q.a[1] - q.de[1]) * c, mezcla(q.de[1], q.a[1], k) + (q.a[0] - q.de[0]) * c]; } // viaje en curva, del esquema al logo
  function vuelo(k) { return [mezcla(cx, META[0], k), mezcla(cy, META[1], k) - Math.sin(k * Math.PI) * H * .05, mezcla(L, META[2], k), k]; }

  // ---- los flujos que unen los 8 temas
  var LAZOS = []; for (var i = 0; i < 8; i++) LAZOS.push([i, (i + 1) % 8, 1]); [[0, 3], [2, 5], [4, 7], [6, 1]].forEach(function (z) { LAZOS.push([z[0], z[1], 0]); });
  function curva(z, N) { var a = N[z[0]], b = N[z[1]], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; return [a, z[2] ? [mx + (mx - cx) * .256, my + (my - cy) * .256] : [mx + (cx - mx) * .6, my + (cy - my) * .6], b]; }
  function enCurva(c, k) { var q = 1 - k; return [q * q * c[0][0] + 2 * q * k * c[1][0] + k * k * c[2][0], q * q * c[0][1] + 2 * q * k * c[1][1] + k * k * c[2][1]]; }
  function corte(c, m) { var a = 0, b = 1; function dentro(p, n) { return Math.abs(p[0] - n[0]) < m[0] / 2 + 8 && Math.abs(p[1] - n[1]) < m[1] / 2 + 8; } while (a < .45 && dentro(enCurva(c, a), c[0])) a += .02; while (b > .55 && dentro(enCurva(c, b), c[2])) b -= .02; return [a, b - .015]; }
  var P = []; (function () { var z = azar(7); for (var i = 0; i < (movil ? 520 : 1200); i++) P.push({ c: z() * 2 - 1, f: z(), v: .1 + z() * .1, m: (.6 + z() * z() * 2.6) * (movil ? .8 : 1), z: Math.floor(z() * 12), k: z(), e: (z() - .5) * 9 * U, col: CHISPA[[.16, .5, .62, 1].findIndex(function (l) { return this < l; }, z())] }); })();
  var M0 = [TW + 10, TH + 22], C = LAZOS.map(function (z) { return curva(z, NODOS); }), CO = C.map(function (c) { return corte(c, M0); });

  // nivel sube también a mitad de camino si los cuadros se atrasan: menos partículas y menos definición
  function cuadro(t) {
    var va = 1 - suave(tramo(t, 5.9, 6.75)), N = NODOS; x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, ancho, H); x.globalAlpha = va; x.fillStyle = "#04121A"; x.fillRect(0, 0, ancho, H); x.drawImage(fondo, cx - RF, cy - RF, 2 * RF, 2 * RF);
    x.globalCompositeOperation = "lighter"; x.lineCap = "round"; var luz = tramo(t, 3.35, 3.75) * (1 - tramo(t, 5.4, 6.2)), pico = Math.exp(-Math.pow((t - 3.78) / .2, 2)), R = Math.hypot(ancho, H) * .8;
    if (luz) { x.save(); x.translate(cx, cy); x.rotate(t * .06); x.globalAlpha = lim(luz * (.26 + pico * .5)); x.drawImage(rayos, -R, -R, 2 * R, 2 * R); x.restore(); }

    // suelo de partículas en perspectiva
    var su = suave(tramo(t, 3.4, 4.2)) * va; if (su) for (var f = 0, hz = H * .8, colu = nivel ? 26 : movil ? 44 : 84; f < 24; f += nivel ? 2 : 1) { var pr = Math.pow((f + (t * .6 % 1)) / 24, 2.1), py = hz + pr * H * .23, tam = .8 + pr * 2.6; for (var q = 0; q < colu; q++) { var u = (q / (colu - 1) - .5) * 2, px = cx + u * ancho * (.62 + pr * 1.25); if (px < -5 || px > ancho + 5) continue; x.globalAlpha = su * (.16 + .75 * pr) * (1 - Math.abs(u) * .55); x.fillStyle = (q + f) % 9 ? "#38C6D9" : "#FFD23F"; x.fillRect(px, py + Math.sin(u * 7 + t * 2 + f * .5) * (3 + pr * 16) * U, tam, tam); } }

    // un río de energía que después corre por los flujos del sistema
    var i, junta = suave(tramo(t, 1.35, 2.2)), apaga = 1 - tramo(t, 3.4, 3.8);
    if (apaga) for (i = 0; i < P.length; i += 1 + nivel) {
      var p = P[i], k = (p.f + p.v * t) % 1.2 - .1, ang = k * 5.2 + t * .5 + p.c * 1.15, fa = k * 4.4 + t * .55, an = H * (movil ? .15 : .24), pro = Math.cos(ang); px = k * ancho; py = cy + Math.sin(fa) * H * .13 + Math.sin(ang) * an * (.35 + .65 * Math.abs(p.c)); var dx = ancho * .018, dy = (Math.cos(fa) * 4.4 * H * .13 + pro * 5.2 * an * .5) * .018;
      if (junta) { var kk = (p.k + t * .42) % 1, b = enCurva(C[p.z], kk), b2 = enCurva(C[p.z], Math.min(1, kk + .02)); px = mezcla(px, b[0] + p.e, junta); py = mezcla(py, b[1] + p.e, junta); dx = mezcla(dx, b2[0] - b[0], junta); dy = mezcla(dy, b2[1] - b[1], junta); }
      var al = lim(t / .5) * apaga * mezcla(.28 + .25 * (pro + 1), .55, junta); tam = p.m * mezcla(.55 + .3 * (pro + 1), .75, junta); x.globalAlpha = al; x.strokeStyle = p.col; x.lineWidth = tam; x.beginPath(); x.moveTo(px, py); x.lineTo(px - dx * .7, py - dy * .7); x.stroke(); if (tam > 2) brillo(px, py, tam * 5, p.col, al * .45);
    }
    if (junta < 1) brillo(cx, cy, H * .55, "#17B3B0", .3 * (1 - junta) * lim(t / .4));

    // flujos entre los temas y un halo del color de cada uno
    var sis = tramo(t, 1.6, 2) * (1 - tramo(t, 3.5, 3.85)); if (sis) {
      x.lineWidth = 2.4; C.forEach(function (c, i) { var k = tramo(t, 1.85 + i * .035, 2.3 + i * .035); if (!k) return; var co = CO[i]; x.globalAlpha = sis * .8; x.strokeStyle = x.fillStyle = COL[LAZOS[i][0]]; x.beginPath(); for (var j = 0; j <= 20; j++) { var b = enCurva(c, co[0] + j / 20 * (co[1] - co[0]) * k); x[j ? "lineTo" : "moveTo"](b[0], b[1]); } x.stroke(); if (k < 1) return; var f = enCurva(c, co[1]), g = enCurva(c, co[1] - .04), a = Math.atan2(f[1] - g[1], f[0] - g[0]), l = 13 * Math.max(.8, U); x.beginPath(); x.moveTo(f[0] + Math.cos(a) * l * .5, f[1] + Math.sin(a) * l * .5); x.lineTo(f[0] + Math.cos(a + 2.5) * l, f[1] + Math.sin(a + 2.5) * l); x.lineTo(f[0] + Math.cos(a - 2.5) * l, f[1] + Math.sin(a - 2.5) * l); x.fill(); });
      N.forEach(function (n, i) { brillo(n[0], n[1], TH * 1.15 * rebote(tramo(t, 1.6 + i * .07, 2 + i * .07)), COL[i], sis * .5); });
    }

    // destello, estelas de las piezas y del logo al volar
    var v = logo(t); if (luz) brillo(v[0], v[1], L * .8, "#5ACDE6", luz * .5);
    if (pico > .01) { brillo(cx, cy, Math.max(ancho, H) * .6, "#FFF8DC", pico); x.globalAlpha = pico * .9; var gl = x.createLinearGradient(0, 0, ancho, 0); gl.addColorStop(0, "#FFF6D000"); gl.addColorStop(.5, "#FFF6D0"); gl.addColorStop(1, "#FFF6D000"); x.fillStyle = gl; x.fillRect(0, cy - 3, ancho, 6); }
    pz.forEach(function (q) { if (q.n == null || t <= q.v || t >= q.v + .85) return; var k = tramo(t, q.v, q.v + .85); for (var j = 1; j < 9; j++) { var c = donde(q, suave(Math.max(0, k - j * .035))); brillo(cx - L / 2 + c[0] * ES, cy - L / 2 + c[1] * ES, TH * (.5 - j * .04), COL[q.n], (1 - j / 9) * .24 * Math.sin(k * Math.PI)); } }); // estela del color del tema
    if (v[3] > 0 && v[3] < 1) { x.globalCompositeOperation = "source-over"; for (i = 1; i < 26; i++) { var e = vuelo(Math.max(0, v[3] - i * .018)), z = azar(i); brillo(e[0] + (z() - .5) * v[2] * .5, e[1] + (z() - .5) * v[2] * .5, 5 + z() * 9, i % 3 ? "#FFD23F" : "#17B3B0", (1 - i / 26) * .9); } }
    saltar.style.opacity = va; tapa.style.opacity = 1 - suave(tramo(t, 6.55, 7)); if (t >= 6.7) raiz.classList.add("intro-llega"); // el logo ya está en la cabecera; aparece el logo grande de Inicio
  }

  capa.setAttribute("data-nivel", nivel); var t = 0, antes = 0, lentos = 0; D.addEventListener("visibilitychange", function () { antes = 0; }); reloj = requestAnimationFrame(function sigue(ya) {
    var dt = antes ? (ya - antes) / 1000 : 0; antes = ya; if (dt > .034) lentos++; if (lentos > 5 && nivel < 3) { nivel++; lentos = 0; r *= .75; mide(); }
    t += dt; cuadro(Math.min(t, 7)); if (t >= 7) cierra(); else if (!fin) reloj = requestAnimationFrame(sigue);
  });
})();
