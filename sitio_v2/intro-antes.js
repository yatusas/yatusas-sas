"use strict";
// Se ejecuta antes de pintar Inicio: si toca la intro, cubre la página para que no se vea un parpadeo. Pesa menos de 1 KB.
(function () {
  var raiz = document.documentElement;
  try { if (sessionStorage.getItem("yts2-intro") || (navigator.connection && navigator.connection.saveData)) return; } catch (e) { return; }
  raiz.classList.add("intro");
  setTimeout(function () { if (!raiz.classList.contains("intro-va")) raiz.classList.remove("intro"); }, 3000); // conexión lenta: no se hace esperar a nadie
})();
