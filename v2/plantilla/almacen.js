"use strict";
// Único lugar que sabe dónde se guarda el progreso. Hoy: el navegador. En la fase de cuentas: la base de datos.
// No guarda datos personales.
(function () {
  var CLAVE = "yts2", DEMO = "yts2-demo", SON = "yts2-sonido", memoria = null;
  function base() { return { xp: {}, insignias: {}, quiz: {}, tiempo: {}, ultimo: null, dias: [], pos: {}, fiesta: {}, cartas: {} }; }
  function leer() {
    if (memoria) return memoria;
    try { memoria = Object.assign(base(), JSON.parse(localStorage.getItem(CLAVE) || "{}")); } catch (e) { memoria = base(); }
    return memoria;
  }
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(memoria)); } catch (e) { /* modo privado: queda en memoria */ } }
  addEventListener("storage", function (ev) { if (ev.key === CLAVE) memoria = null; }); // otra pestaña guardó algo
  function hoy(d) { d = d || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function haceDias(n) { var d = new Date(); d.setDate(d.getDate() - n); return d; }
  function estudio(a) { if (a.dias.indexOf(hoy()) < 0) a.dias = a.dias.concat(hoy()).slice(-400); }
  // niveles: el primero se alcanza dentro de la primera misión y cada paso crece poco a poco
  var NIVELES = [["Pionero I", 0], ["Pionero II", 100], ["Pionero III", 250], ["Seral I", 450], ["Seral II", 700], ["Seral III", 1000], ["Seral IV", 1350], ["Seral V", 1750], ["Clímax I", 2200], ["Clímax II", 2750], ["Clímax III", 3400], ["Clímax IV", 4200], ["Clímax V", 5200]];

  window.Almacen = {
    // guarda solo la mejor marca de cada parte: repetir no infla el puntaje. Devuelve los puntos nuevos.
    xp: function (codigo, parte, puntos) {
      var a = leer(), s = a.xp[codigo] || (a.xp[codigo] = {}), antes = s[parte] || 0;
      if (puntos > antes) s[parte] = puntos;
      estudio(a); guardar();
      return Math.max(0, puntos - antes);
    },
    xpDe: function (codigo) { var s = leer().xp[codigo] || {}; return Object.keys(s).reduce(function (t, k) { return t + s[k]; }, 0); },
    total: function () { return Object.keys(leer().xp).reduce(function (t, c) { return t + window.Almacen.xpDe(c); }, 0); },
    partes: function (codigo) { return Object.keys(leer().xp[codigo] || {}).length; }, // partes de la misión ya hechas
    nivel: function () {
      var t = this.total(), i = 0;
      while (i < NIVELES.length - 1 && t >= NIVELES[i + 1][1]) i++;
      return { nombre: NIVELES[i][0], total: t, sig: NIVELES[i + 1] || null, desde: NIVELES[i][1] };
    },
    // la meta siguiente, siempre dicha de cerca: si falta mucho, se cuenta lo avanzado y no lo que falta
    cerca: function () {
      var n = this.nivel(); if (!n.sig) return "¡Llegaste a la comunidad clímax!";
      var f = n.sig[1] - n.total, pct = Math.round((n.total - n.desde) / (n.sig[1] - n.desde) * 100);
      return f <= 100 ? "¡Te faltan " + f + " XP para " + n.sig[0] + "!" : pct < 10 ? "Tu próximo nivel es " + n.sig[0] + "." : "Ya llevas el " + pct + " % del camino a " + n.sig[0] + ".";
    },
    mejor: function (codigo, parte) { return (leer().xp[codigo] || {})[parte]; }, // mejor puntaje de una parte, o undefined
    // última pantalla vista en cada misión, para volver al mismo bloque
    pos: function (codigo, id) { var a = leer(); if (id) { a.pos[codigo] = id; guardar(); } return a.pos[codigo] || null; },
    // celebración pendiente de una insignia recién ganada: (c, true) la deja lista; (c, false) la da por vista
    fiesta: function (codigo, si) { var a = leer(); if (si !== undefined) { if (si) a.fiesta[codigo] = 1; else delete a.fiesta[codigo]; guardar(); } return !!a.fiesta[codigo]; },
    sonido: function (si) { try { if (si !== undefined) localStorage.setItem(SON, si ? "1" : "0"); return localStorage.getItem(SON) === "1"; } catch (e) { return false; } }, // apagado por defecto
    // tarjetas del glosario: [veces seguidas que la supo, día en que vuelve a tocar]. La que no se sabe vuelve hoy mismo; las demás, cada vez más tarde.
    carta: function (k, sabe) {
      var a = leer(), c = a.cartas[k];
      if (sabe !== undefined) { var n = sabe ? Math.min(5, (c ? c[0] : 0) + 1) : 0; c = a.cartas[k] = [n, hoy(haceDias(-[0, 1, 3, 7, 16, 30][n]))]; estudio(a); guardar(); }
      return c ? { sabe: c[0] > 0, toca: c[1] <= hoy() } : null;
    },
    racha: function () {
      var d = new Date(), dias = leer().dias, n = 0;
      if (dias.indexOf(hoy(d)) < 0) d.setDate(d.getDate() - 1);
      while (dias.indexOf(hoy(d)) >= 0) { n++; d.setDate(d.getDate() - 1); }
      return n;
    },
    insignia: function (codigo, nombre) { var a = leer(); if (nombre && !a.insignias[codigo]) { a.insignias[codigo] = nombre; guardar(); } return a.insignias[codigo] || null; },
    ultimo: function (u) { var a = leer(); if (u) { a.ultimo = u; guardar(); } return a.ultimo; },
    // porcentaje de aciertos: se recuerda el último intento (para saber qué reforzar) y el mejor
    quiz: function (codigo, pct) {
      var a = leer(), q = a.quiz[codigo];
      if (pct !== undefined) { q = a.quiz[codigo] = { ultimo: pct, mejor: Math.max(pct, q ? q.mejor : 0) }; guardar(); }
      return q || null;
    },
    // segundos de estudio por día y tema
    tiempo: function (tema, seg) {
      var a = leer(), d = a.tiempo[hoy()] || (a.tiempo[hoy()] = {});
      d[tema] = (d[tema] || 0) + seg; estudio(a);
      var f = Object.keys(a.tiempo).sort(); while (f.length > 400) delete a.tiempo[f.shift()];
      guardar();
    },
    dias: function (n) { // los últimos n días, del más antiguo a hoy: [{fecha, seg}]
      var t = leer().tiempo, r = [];
      for (var i = n - 1; i >= 0; i--) { var d = haceDias(i), x = t[hoy(d)] || {}; r.push({ fecha: d, seg: Object.keys(x).reduce(function (s, k) { return s + x[k]; }, 0) }); }
      return r;
    },
    tiempoTotal: function (tema) { var t = leer().tiempo, s = 0; Object.keys(t).forEach(function (f) { Object.keys(t[f]).forEach(function (k) { if (tema === undefined || +k === tema) s += t[f][k]; }); }); return s; },
    // demos de juegos ya vistas: la primera vez se abren solas
    demo: function (codigo, vista) {
      var L; try { L = JSON.parse(localStorage.getItem(DEMO) || "[]"); if (!Array.isArray(L)) L = []; if (vista && L.indexOf(codigo) < 0) localStorage.setItem(DEMO, JSON.stringify(L.concat(codigo))); } catch (e) { L = []; }
      return L.indexOf(codigo) >= 0;
    },
    datos: function () { return JSON.stringify(leer(), null, 1); },
    borrar: function () { memoria = base(); try { localStorage.removeItem(CLAVE); localStorage.removeItem(DEMO); } catch (e) { /* nada que borrar */ } }
  };
})();
