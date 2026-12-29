"use strict";
// Único lugar que sabe dónde se guarda el progreso. Hoy: el navegador. En la fase de cuentas: la base de datos.
// No guarda datos personales.
(function () {
  var CLAVE = "yts2", memoria = null;
  function base() { return { xp: {}, insignias: {}, ultimo: null, dias: [] }; }
  function leer() {
    if (memoria) return memoria;
    try { memoria = Object.assign(base(), JSON.parse(localStorage.getItem(CLAVE) || "{}")); } catch (e) { memoria = base(); }
    return memoria;
  }
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(memoria)); } catch (e) { /* modo privado: queda en memoria */ } }
  function hoy(d) { d = d || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  var NIVELES = [["Pionero", 0], ["Seral", 2000], ["Clímax", 6000]];

  window.Almacen = {
    // guarda solo la mejor marca de cada parte: repetir no infla el puntaje
    xp: function (codigo, parte, puntos) {
      var a = leer(), s = a.xp[codigo] || (a.xp[codigo] = {}), antes = s[parte] || 0;
      if (puntos > antes) s[parte] = puntos;
      if (a.dias.indexOf(hoy()) < 0) a.dias = a.dias.concat(hoy()).slice(-400);
      guardar();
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
    ultimo: function (u) { var a = leer(); if (u) { a.ultimo = u; guardar(); } return a.ultimo; }
  };
})();
