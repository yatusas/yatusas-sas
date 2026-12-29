"use strict";
// Único lugar que sabe dónde se guarda el progreso. Hoy: el navegador. En la fase de cuentas: la base de datos.
// No guarda datos personales.
(function () {
  var CLAVE = "yts2", DEMO = "yts2-demo", memoria = null;
  function base() { return { xp: {}, insignias: {}, quiz: {}, tiempo: {}, ultimo: null, dias: [] }; }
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
  var NIVELES = [["Pionero", 0], ["Seral", 2000], ["Clímax", 6000]];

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
    nivel: function () {
      var t = this.total(), i = 0;
      while (i < 2 && t >= NIVELES[i + 1][1]) i++;
      return { nombre: NIVELES[i][0], total: t, sig: NIVELES[i + 1] || null, desde: NIVELES[i][1] };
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
