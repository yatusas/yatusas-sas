"use strict";
// Intro YATUSAS · boceto para el storyboard. Dibuja el instante t (segundos, 0 a 7). Aún no forma parte del sitio.
window.Boceto = function (logoTexto) {
  var W = innerWidth, H = innerHeight, D = document, S = "http://www.w3.org/2000/svg", COL = ["#F06595", "#69DB7C", "#FFD43B", "#4DABF7", "#E0A46A", "#B197FC", "#FFA94D", "#DEE2E6"]; // los 8 colores del logo
  var caja = D.createElement("div"), cv = D.createElement("canvas"), x = cv.getContext("2d"), r = 2, porta = D.createElement("div"), saltar = D.createElement("button");
  caja.style.cssText = "position:fixed;inset:0;z-index:100;overflow:hidden"; cv.width = W * r; cv.height = H * r; cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%"; x.scale(r, r);
  saltar.textContent = "Saltar intro"; saltar.style.cssText = "position:absolute;right:" + (W < 700 ? 16 : 32) + "px;bottom:" + (W < 700 ? 24 : 32) + "px;min-height:48px;padding:0 1.4em;border:2px solid rgba(255,255,255,.75);border-radius:999px;background:rgba(6,26,36,.55);color:#fff;font:inherit";
  porta.style.cssText = "position:absolute;left:0;top:0;transform-origin:0 0"; porta.append(new DOMParser().parseFromString(logoTexto, "image/svg+xml").documentElement); caja.append(cv, porta, saltar); D.body.append(caja);
  var svg = porta.firstChild, L = Math.min(W * .94, H * .8), cx = W / 2, cy = H * .455, lx = cx - L / 2, ly = cy - L / 2; svg.style.cssText = "display:block;overflow:visible;width:800px;height:800px;max-width:none;max-height:none";
  function azar(n) { var a = n * 9301 + 49297; return function () { a = (a * 1103515245 + 12345) % 2147483648; return a / 2147483648; }; }
  function lim(v) { return Math.max(0, Math.min(1, v)); } function tramo(t, a, b) { return lim((t - a) / (b - a)); }
  function suave(k) { return k * k * (3 - 2 * k); } function sale(k) { return 1 - Math.pow(1 - k, 3); } function rebote(k) { var c = 1.6; return k <= 0 ? 0 : k >= 1 ? 1 : 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }
  function mezcla(a, b, k) { return a + (b - a) * k; }

  // ---- piezas del logo: cada una con su momento y su forma de entrar
  var pz = []; (function () {
    var hijos = Array.prototype.slice.call(svg.children).filter(function (e) { return e.tagName !== "defs"; }), obj = 0, num = 0;
    function p(e, ini, dura, tipo, ox, oy, o) { var g = D.createElementNS(S, "g"); e[0].before(g); e.forEach(function (q) { g.append(q); }); pz.push(Object.assign({ g: g, i: ini, d: dura, t: tipo, x: ox, y: oy }, o)); }
    for (var i = 0; i < hijos.length; i++) {
      var e = hijos[i], tr = e.getAttribute("transform") || "", m = /^rotate\((-?[\d.]+) 400 400\)/.exec(tr), tx = e.getAttribute("data-texto"), R = e.getAttribute("r");
      if (m) { var a = +m[1] * Math.PI / 180; p([e], 4.15 + (obj * 8 % 21) * .042, .6, "vuela", 400 + 250 * Math.sin(a), 400 - 250 * Math.cos(a), { dx: Math.sin(a), dy: -Math.cos(a), giro: obj % 2 ? 80 : -80 }); obj++; }
      else if (R === "17") { p([e, hijos[i + 1]], 4.05 + num * .07, .35, "salta", +e.getAttribute("cx"), +e.getAttribute("cy")); num++; i++; }
      else if (R === "232" || R === "218" || R === "203") p([e], 3.75 + (232 - R) * .006, .4, "crece", 400, 400);
      else if (R === "158" ) p([e], 3.6, .4, "crece", 400, 400);
      else if (tx === "SAS") Array.prototype.slice.call(e.children).forEach(function (q, j) { var b = q.getBBox(); p([q], 4.35 + j * .14, .4, "cae", b.x + b.width / 2, b.y + b.height / 2); });
      else if (tx === "YA TU") p([e], 4.25, .35, "cae", 400, 322);
      else if (tx) Array.prototype.slice.call(e.children).forEach(function (q, j, T) { var b = q.getBBox(); p([q], 4.55 + j / T.length * .4, .25, "salta", b.x + b.width / 2, b.y + b.height / 2); });
      else p([e], 5, .35, "salta", 400, 528);
    }
  })();

  function logo(t) {
    pz.forEach(function (q) {
      var k = tramo(t, q.i, q.i + q.d), e = rebote(k), s = 1, X = 0, Y = 0, g = 0;
      if (q.t === "crece") s = mezcla(.2, 1, e); if (q.t === "salta") s = Math.max(0, e); if (q.t === "cae") { s = mezcla(2.6, 1, sale(k)); }
      if (q.t === "vuela") { var f = 1 - sale(k); X = q.dx * f * 420; Y = q.dy * f * 420; g = q.giro * f; s = mezcla(1.7, 1, sale(k)); }
      q.g.setAttribute("opacity", k <= 0 ? 0 : Math.min(1, k * 2.4)); q.g.setAttribute("transform", "translate(" + (q.x + X) + " " + (q.y + Y) + ") rotate(" + g + ") scale(" + s + ") translate(" + -q.x + " " + -q.y + ")");
    });
    var m = D.querySelector(".marca img").getBoundingClientRect(), k = suave(tramo(t, 5.6, 6.7)), l = mezcla(L, m.width / .835 * .8, k), X = mezcla(cx, m.left + m.width / 2, k), Y = mezcla(cy, m.top + m.height / 2, k) - Math.sin(k * Math.PI) * H * .05;
    porta.style.transform = "translate(" + (X - l / 2) + "px," + (Y - l / 2) + "px) scale(" + l / 800 + ")"; porta.style.visibility = t < 3.55 ? "hidden" : "visible";
    return [X, Y, l, k];
  }

  // ---- el sistema: 8 reservorios (los 8 temas) en el lugar de los números del logo, unidos por flujos
  function nodo(i, t) { var a = i * Math.PI / 4 - Math.PI / 2, ab = mezcla(1.42, 1, suave(tramo(t, 3.1, 3.7))), R = 217 / 800 * L * ab, an = W > H ? mezcla(1.55, 1, suave(tramo(t, 3.1, 3.7))) : 1; return [cx + Math.cos(a) * R * an, cy + Math.sin(a) * R]; }
  var LAZOS = []; for (var i = 0; i < 8; i++) LAZOS.push([i, (i + 1) % 8, .16]); [[0, 3], [2, 5], [4, 7], [6, 1]].forEach(function (z) { LAZOS.push([z[0], z[1], -.12]); });
  function curva(z, t) { var a = nodo(z[0], t), b = nodo(z[1], t), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; return [a, z[2] > 0 ? [mx + (mx - cx) * .256, my + (my - cy) * .256] : [mx + (b[1] - a[1]) * .2, my - (b[0] - a[0]) * .2], b]; }
  function medida(t) { var c = suave(tramo(t, 3.1, 3.7)), e = Math.max(.72, Math.min(W, H) / 800); return [mezcla(88, 34, c) * e, mezcla(54, 34, c) * e]; }
  function corte(c, t) { var m = medida(t), k0 = 0, k1 = 1; function dentro(p, n) { return Math.abs(p[0] - n[0]) < m[0] / 2 + 8 && Math.abs(p[1] - n[1]) < m[1] / 2 + 8; } while (k0 < .45 && dentro(enCurva(c, k0), c[0])) k0 += .01; while (k1 > .55 && dentro(enCurva(c, k1), c[2])) k1 -= .01; return [k0, k1 - .015]; } // el flujo sale y llega al borde de la caja
  function enCurva(c, k) { var q = 1 - k; return [q * q * c[0][0] + 2 * q * k * c[1][0] + k * k * c[2][0], q * q * c[0][1] + 2 * q * k * c[1][1] + k * k * c[2][1]]; }

  var N = W < 700 ? 620 : 1300, P = []; (function () { var z = azar(7); for (var i = 0; i < N; i++) P.push({ c: z() * 2 - 1, f: z(), v: .1 + z() * .1, m: .6 + z() * z() * 2.6, z: Math.floor(z() * LAZOS.length), k: z(), e: (z() - .5), col: z() }); })();
  function brillo(px, py, R, col, a) { var g = x.createRadialGradient(px, py, 0, px, py, R); g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)"); x.globalAlpha = a; x.fillStyle = g; x.fillRect(px - R, py - R, 2 * R, 2 * R); x.globalAlpha = 1; }

  function cuadro(t) {
    x.clearRect(0, 0, W, H); x.globalCompositeOperation = "source-over"; var va = 1 - suave(tramo(t, 5.9, 6.75)), U = Math.min(W, H) / 800;
    var g = x.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(W, H) * .6); g.addColorStop(0, "#0E4457"); g.addColorStop(.45, "#0A2A3A"); g.addColorStop(1, "#04121A"); x.globalAlpha = va; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    x.globalCompositeOperation = "lighter"; x.lineCap = "round";
    var luz = tramo(t, 3.35, 3.75) * (1 - tramo(t, 5.4, 6.2)), pico = Math.exp(-Math.pow((t - 3.78) / .2, 2));

    // haces de luz desde el centro
    x.filter = "blur(" + Math.round(9 * U * r) + "px)"; if (luz) for (var i = 0; i < 30; i++) {
      var z = azar(i + 40), a = i * Math.PI / 15 + z() * .2 + t * .06, an = .008 + z() * z() * .05, largo = Math.hypot(W, H) * (.45 + z() * .35), gr = x.createRadialGradient(cx, cy, 0, cx, cy, largo); gr.addColorStop(0, i % 3 ? "rgba(127,211,240,.55)" : "rgba(255,226,120,.6)"); gr.addColorStop(1, "rgba(0,0,0,0)");
      x.globalAlpha = luz * (.22 + pico * .6); x.fillStyle = gr; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a - an) * largo, cy + Math.sin(a - an) * largo); x.lineTo(cx + Math.cos(a + an) * largo, cy + Math.sin(a + an) * largo); x.fill();
    } x.filter = "none";
    // suelo de partículas en perspectiva
    var su = suave(tramo(t, 3.4, 4.2)) * va; if (su) { var hz = H * .8, fil = 26, colu = W < 700 ? 46 : 90; for (var f = 0; f < fil; f++) { var pz1 = Math.pow((f + (t * .6 % 1)) / fil, 2.1), py = hz + pz1 * (H - hz) * 1.15; for (var q = 0; q < colu; q++) { var u = (q / (colu - 1) - .5) * 2, px = cx + u * W * (.62 + pz1 * 1.25), ola = Math.sin(u * 7 + t * 2 + f * .5) * (3 + pz1 * 16) * U; if (px < -5 || px > W + 5) continue; x.globalAlpha = su * (.16 + .75 * pz1) * (1 - Math.abs(u) * .55); x.fillStyle = (q + f) % 9 ? "#38C6D9" : "#FFD23F"; var tam = .8 + pz1 * 2.6; x.fillRect(px, py + ola, tam, tam); } } }

    // partículas: un río de energía que después corre por los flujos del sistema
    var junta = suave(tramo(t, 1.75, 2.6)), apaga = 1 - tramo(t, 3.4, 3.8); if (apaga) P.forEach(function (p) {
      var k = (p.f + p.v * t) % 1.2 - .1, ang = k * 5.2 + t * .5 + p.c * 1.15, an = H * (W < 700 ? .15 : .24), px = k * W, py = cy + Math.sin(k * 4.4 + t * .55) * H * .13 + Math.sin(ang) * an * (.35 + .65 * Math.abs(p.c)), pro = Math.cos(ang), dir = [W * .018, (Math.cos(k * 4.4 + t * .55) * 4.4 * H * .13 + Math.cos(ang) * 5.2 * an * .5) * .018];
      if (junta) { var c = curva(LAZOS[p.z], t), kk = (p.k + t * .42) % 1, b = enCurva(c, kk), b2 = enCurva(c, Math.min(1, kk + .02)); px = mezcla(px, b[0] + p.e * 9 * U, junta); py = mezcla(py, b[1] + p.e * 9 * U, junta); dir = [mezcla(dir[0], b2[0] - b[0], junta), mezcla(dir[1], b2[1] - b[1], junta)]; }
      var ent = lim(t / .5), al = ent * apaga * mezcla(.28 + .5 * (pro + 1) / 2, .55, junta), tam = p.m * (W < 700 ? .8 : 1) * mezcla(.55 + .6 * (pro + 1) / 2, .75, junta);
      x.globalAlpha = al; x.strokeStyle = p.col < .16 ? "#FFD23F" : p.col < .5 ? "#7FD3F0" : p.col < .62 ? "#8EDB6B" : "#17B3B0"; x.lineWidth = tam; x.beginPath(); x.moveTo(px, py); x.lineTo(px - dir[0] * .7, py - dir[1] * .7); x.stroke(); if (tam > 2) brillo(px, py, tam * 5, x.strokeStyle, al * .35);
    });
    if (t < 2.2) brillo(cx, cy, H * .5, "rgba(23,179,176,.28)", 1 - junta);

    // reservorios y flujos
    var sis = tramo(t, 2, 2.4) * (1 - tramo(t, 3.55, 3.8)); if (sis) {
      LAZOS.forEach(function (z, i) { var k = tramo(t, 2.1 + i * .035, 2.55 + i * .035); if (!k) return; var c = curva(z, t), co = corte(c, t); x.globalAlpha = sis * .75; x.strokeStyle = COL[z[0]]; x.lineWidth = 2.2; x.beginPath(); for (var j = 0; j <= 24; j++) { var b = enCurva(c, co[0] + j / 24 * (co[1] - co[0]) * k); x[j ? "lineTo" : "moveTo"](b[0], b[1]); } x.stroke(); if (k === 1) { var f = enCurva(c, co[1]), f0 = enCurva(c, co[1] - .04), a = Math.atan2(f[1] - f0[1], f[0] - f0[0]), l = 13 * Math.max(.8, U); x.fillStyle = COL[z[0]]; x.beginPath(); x.moveTo(f[0] + Math.cos(a) * l * .5, f[1] + Math.sin(a) * l * .5); x.lineTo(f[0] + Math.cos(a + 2.5) * l, f[1] + Math.sin(a + 2.5) * l); x.lineTo(f[0] + Math.cos(a - 2.5) * l, f[1] + Math.sin(a - 2.5) * l); x.fill(); } });
      for (i = 0; i < 8; i++) { var k = rebote(tramo(t, 2 + i * .07, 2.35 + i * .07)); if (k <= 0) continue; var n = nodo(i, t), cierra = suave(tramo(t, 3.1, 3.7)), aw = mezcla(88, 34, cierra) * Math.max(.72, U) * k, ah = mezcla(54, 34, cierra) * Math.max(.72, U) * k, nivel = .5 + .22 * Math.sin(t * 2.4 + i); brillo(n[0], n[1], aw * 1.5, COL[i], sis * .4); x.globalCompositeOperation = "source-over"; x.globalAlpha = sis; x.beginPath(); x.roundRect(n[0] - aw / 2, n[1] - ah / 2, aw, ah, mezcla(10, ah / 2, cierra)); x.fillStyle = "#07212D"; x.fill(); x.save(); x.clip(); x.globalAlpha = sis * .75; x.fillStyle = COL[i]; x.fillRect(n[0] - aw / 2, n[1] + ah / 2 - ah * nivel, aw, ah); x.restore(); x.globalAlpha = sis; x.strokeStyle = COL[i]; x.lineWidth = 3; x.stroke(); x.globalCompositeOperation = "lighter"; }
    }
    // destello
    var M = logo(t); if (luz) brillo(M[0], M[1], L * .75, "rgba(90,205,230,.5)", luz * .8); if (pico > .01) { brillo(cx, cy, Math.max(W, H) * .55, "rgba(255,248,220,.95)", pico); x.globalAlpha = pico * .9; var gl = x.createLinearGradient(0, 0, W, 0); gl.addColorStop(0, "rgba(0,0,0,0)"); gl.addColorStop(.5, "#FFF6D0"); gl.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = gl; x.fillRect(0, cy - 3, W, 6); }
    // estela de las piezas que llegan y del logo al volar
    pz.forEach(function (q) { if (q.t !== "vuela") return; var k = tramo(t, q.i, q.i + q.d); if (k <= 0 || k >= 1) return; var f = 1 - sale(k), e = L / 800, ax = lx + (q.x + q.dx * f * 420) * e, ay = ly + (q.y + q.dy * f * 420) * e, B = 190 * e * (f + .25), gr = x.createLinearGradient(ax, ay, ax + q.dx * B, ay + q.dy * B); gr.addColorStop(0, "rgba(255,226,120,.7)"); gr.addColorStop(1, "rgba(0,0,0,0)"); x.globalAlpha = 1; x.strokeStyle = gr; x.lineWidth = 9 * e; x.beginPath(); x.moveTo(ax, ay); x.lineTo(ax + q.dx * B, ay + q.dy * B); x.stroke(); });
    if (M[3] > 0 && M[3] < 1) { x.globalCompositeOperation = "source-over"; for (i = 1; i < 26; i++) { var kt = Math.max(0, M[3] - i * .018), mr = D.querySelector(".marca img").getBoundingClientRect(), ex = mezcla(cx, mr.left + mr.width / 2, kt), ey = mezcla(cy, mr.top + mr.height / 2, kt) - Math.sin(kt * Math.PI) * H * .05, z2 = azar(i); brillo(ex + (z2() - .5) * M[2] * .5, ey + (z2() - .5) * M[2] * .5, 5 + z2() * 9, i % 3 ? "#FFD23F" : "#17B3B0", (1 - i / 26) * .9); } }
    x.globalAlpha = 1; saltar.style.opacity = va; saltar.style.visibility = va > .02 ? "visible" : "hidden"; D.querySelector(".marca img").style.visibility = t < 6.7 ? "hidden" : "visible"; porta.style.opacity = t < 6.7 ? 1 : 0;
    var gr2 = [].slice.call(D.querySelectorAll("main img")).filter(function (e) { return /logo/i.test(e.src); })[0]; if (gr2) gr2.style.opacity = suave(tramo(t, 6.5, 7)); // el logo grande de Inicio aparece al final: nunca se ven dos a la vez
  }
  return { cuadro: cuadro, quita: function () { caja.remove(); } };
};
