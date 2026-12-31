"use strict";
// Se ejecuta antes de pintar Inicio: si toca la intro, cubre la página para que no se vea un parpadeo. Pesa menos de 1 KB.
(function () {
  var raiz = document.documentElement;
  var nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0], vuelve = false; // al abrir o recargar siempre empieza con la intro; al volver a Inicio desde otra página del sitio, no se repite
  try { vuelve = !!sessionStorage.getItem("yts2-intro") || !!nav && nav.type === "back_forward"; sessionStorage.removeItem("yts2-intro"); if (vuelve || (navigator.connection && navigator.connection.saveData)) return; } catch (e) { return; }
  raiz.classList.add("intro");
  setTimeout(function () { if (!raiz.classList.contains("intro-va")) raiz.classList.remove("intro"); }, 3000); // conexión lenta: no se hace esperar a nadie
})();
