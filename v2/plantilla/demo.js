"use strict";
// Demo de cómo se juega: sobre el juego real, una flecha señala dónde mirar y una mano muestra el gesto. No juega por el estudiante.
// Paso: [qué señala, texto, gesto ("toca" | "arrastra" | "desliza"), adónde se arrastra]. Los selectores se buscan dentro del juego.
(function () {
  var $$ = UI.$$, h = UI.h, svgEl = Piezas.svg;
  var ELIGE = ".opciones .opcion:not(:disabled)";
  var PASOS = {
    "arma-el-sistema": [
      [".juego-lado > h3, .juego-lado > p", "Lee la consigna. Te dice qué piezas tienes que colocar ahora."],
      [".bandeja .ficha", "Elige una pieza de la bandeja.", "toca"],
      [".bandeja .ficha", "Arrástrala hasta su casillero «?». También puedes tocar la pieza y luego el casillero. La mano solo muestra el gesto: el lugar lo decides tú.", "arrastra", ".casilla:not(:disabled)"],
      [".tablero", "Si no va ahí, sale una pista y pruebas otra vez. Ganas cuando no queda ningún «?»."]
    ],
    clasifica: [
      [".carta-juego", "Lee la tarjeta. Todas pasan por aquí, de una en una."],
      [".carta-juego", "Arrástrala hasta su grupo. La mano solo muestra el gesto: el grupo lo decides tú.", "arrastra", ".cesto"],
      [".cesto button", "Si prefieres, toca el nombre del grupo y la tarjeta va sola. Si no va ahí, sale una pista.", "toca"]
    ],
    decide: [
      [".dona", "Este es tu tablero. Rojo adentro: a la gente le falta algo. Rojo afuera: la naturaleza no alcanza a reponerse."],
      [".dona-lado h3", "Lee el problema que tienes que resolver."],
      [ELIGE, "Toca la decisión que funciona para las personas y también para la naturaleza. Luego mira cómo cambia el tablero.", "toca"]
    ],
    recaptura: [
      [".recaptura h3, .recaptura h3 + p", "Lee qué salida te toca y cuántas redes te quedan."],
      [".zona:not(:disabled)", "Toca una zona para lanzar la red ahí. Los escarabajos que atrapes quedan con una marca.", "toca"],
      [".marcas", "En la segunda salida atrapas otra vez y cuentas los marcados. Con esos datos calculas cuántos hay en total."]
    ],
    piramide: [
      [".bandeja .ficha", "Elige un ser vivo.", "toca"],
      [".bandeja .ficha", "Llévalo hasta su nivel. También puedes tocar el ser vivo y luego el nivel. La mano solo muestra el gesto: el nivel lo decides tú.", "arrastra", ".piso:not(:disabled)"],
      [".piramide", "Cuando la pirámide esté completa, calculas cuánta energía llega a cada nivel."]
    ],
    bioma: [
      [".bioma-rejilla h3", "Lee qué bioma te piden."],
      [".control input", "Desliza los dos controles: la temperatura y la lluvia.", "desliza"],
      [".clima", "Mira el punto del gráfico: se mueve con tus controles. Llévalo a la zona del bioma."],
      [".controles .boton", "Toca aquí para probar tu clima. Si falta algo, sale una pista.", "toca"]
    ],
    sucesion: [
      [".escena, .medidas", "Mira la escena: cambia con cada decisión tuya."],
      [".sucesion-rejilla h3", "Lee qué pasa en esta etapa."],
      [ELIGE, "Toca la respuesta que mejor sigue la historia. Si no es, sale una pista y eliges otra.", "toca"]
    ],
    seleccion: [
      [".recaptura h3, .recaptura h3 + p", "Lee tu papel: eres el ave que busca su comida."],
      [".zona:not(:disabled)", "Toca los escarabajos para cazarlos.", "toca"],
      [".sel-graf", "Mira esta barra después de cada generación: te dice qué color va quedando en la población."]
    ],
    plan: [
      [".plan-ind", "Estas son tus metas. La rayita de cada barra marca hasta dónde debes llegar."],
      [".plan-carta", "Toca una medida para ponerla en tu plan. Tócala otra vez para quitarla.", "toca"],
      [".plan-monedas", "Cada medida cuesta. Aquí ves las monedas que te quedan."],
      [".plan-rejilla .fila .boton", "Cuando tu plan esté listo, pruébalo. Si no alcanza una meta, lo ajustas.", "toca"]
    ],
    pesca: [
      [".clima", "La línea muestra cuántos peces hay en el mar cada temporada."],
      [".control input", "Desliza para decidir cuánto se puede pescar.", "desliza"],
      [".controles .boton", "Toca aquí para vivir la temporada y mira si los peces se recuperan. Luego vuelves a decidir.", "toca"]
    ],
    marca: [
      [".consigna", "Mira el número de puntos: es la cantidad de respuestas correctas que debes encontrar."],
      [ELIGE, "Toca una respuesta que creas correcta. Sigue hasta encontrarlas todas.", "toca"]
    ],
    completa: [
      [".esquema", "Este diagrama tiene partes que faltan: son las que dicen «?»."],
      [".bandeja .ficha", "Elige una pieza y arrástrala hasta su lugar. También puedes tocar la pieza y luego el «?». La mano solo muestra el gesto: el lugar lo decides tú.", "arrastra", ".hueco:not(:disabled)"],
      [".esquema", "Si no va ahí, sale una pista. Terminas cuando no queda ningún «?». Puede sobrar una pieza."]
    ],
    agrupa: [
      [".clasifica li p", "Lee cada frase."],
      [".clasifica .grupos .opcion", "Toca el grupo que le corresponde. Haz lo mismo con todas las frases.", "toca"]
    ],
    balance: [
      [".clasifica li p", "Lee cada argumento."],
      [".clasifica .grupos .opcion", "Toca si está a favor o en contra. Haz lo mismo con todos.", "toca"],
      [".clasifica", "Al terminar aparece la conclusión: eliges la que mejor pesa los dos lados."]
    ],
    cadena: [
      [".cadena", "Aquí se arma la explicación: primero la causa, después el proceso y al final el efecto."],
      [ELIGE, "Toca la frase que va primero. Sube sola a su lugar y sigues con la que viene. Cuidado: hay frases que no son parte de la explicación.", "toca"]
    ]
  };
  PASOS.etapas = PASOS.sucesion;

  function rects(caja, sel, todos) { // zona en pantalla de lo que señala el paso
    var L = $$(sel, caja).filter(function (e) { return e.getClientRects().length && (e.tagName !== "P" || e.textContent.trim()); }); if (!L.length) return null;
    if (!todos) L = [L[0]];
    return { e: L[0], r: function () { var a = [1e9, 1e9, -1e9, -1e9]; L.forEach(function (e) { var r = e.getBoundingClientRect(); a = [Math.min(a[0], r.left), Math.min(a[1], r.top), Math.max(a[2], r.right), Math.max(a[3], r.bottom)]; }); return a; } };
  }
  function mano() { var s = svgEl("svg", { viewBox: "0 0 48 56", class: "demo-mano", "aria-hidden": "true" }); svgEl("circle", { cx: 16, cy: 6, r: 5, class: "demo-onda" }, s); svgEl("path", { d: "M12 8a4.500 4.500 0 0 1 9 0v17l1-1a4 4 0 0 1 7 1.500a4 4 0 0 1 6.500 2a4 4 0 0 1 6 3.500V40c0 8-5 13-12.500 13C21 53 18 49 14.500 43L7 32.500a4 4 0 0 1 5-5.500z", class: "demo-dedo" }, s); return s; }

  function ver(caja, tipo) {
    var L = PASOS[tipo].filter(function (p) { return rects(caja, p[0]); }), k = 0, previo = document.activeElement;
    if (!L.length) return;
    var velo = svgEl("svg", { class: "demo-velo", "aria-hidden": "true" }), marca = svgEl("marker", { id: "demo-punta", viewBox: "0 0 10 10", refX: 7, refY: 5, markerWidth: 4.5, markerHeight: 4.5, orient: "auto-start-reverse" }, svgEl("defs", {}, velo));
    svgEl("path", { d: "M0 0L10 5L0 10z" }, marca);
    var sombra = svgEl("path", { class: "demo-sombra", "fill-rule": "evenodd" }, velo), bordes = svgEl("path", { class: "demo-borde" }, velo), via = svgEl("path", { class: "demo-via" }, velo), flecha = svgEl("path", { class: "demo-flecha", "marker-end": "url(#demo-punta)" }, velo);
    var cuenta = h("p", { class: "demo-cuenta" }), texto = h("p", { class: "demo-texto", id: "demo-texto" }), sig = Piezas.boton("", function () { if (++k < L.length) paso(); else d.close(); }), ant = Piezas.boton("Atrás", function () { k--; paso(); }, true);
    var globo = h("div", { class: "demo-globo" }, cuenta, h("div", { "aria-live": "polite" }, texto), h("div", { class: "fila" }, sig, ant, h("button", { type: "button", class: "demo-saltar", clic: function () { d.close(); } }, "Saltar"))), actor = h("div", { class: "demo-actor", "aria-hidden": "true" });
    var d = h("dialog", { class: "demo", "aria-label": "Cómo se juega", "aria-describedby": "demo-texto" }, velo, globo, actor);
    document.body.append(d); d.showModal();
    function cierra() { removeEventListener("resize", coloca); d.remove(); if (previo && previo.isConnected && previo !== document.body) previo.focus({ preventScroll: true }); else { var t = document.querySelector("[data-demo]:not([hidden])"); if (t && caja.contains(t)) t.focus({ preventScroll: true }); } }
    d.addEventListener("close", cierra); addEventListener("resize", coloca);

    function paso() {
      cuenta.textContent = "Cómo se juega · " + (k + 1) + " de " + L.length; texto.textContent = L[k][1];
      sig.textContent = k === L.length - 1 ? "¡A jugar!" : "Siguiente"; ant.hidden = !k; d.dataset.paso = k + 1;
      coloca(); sig.focus({ preventScroll: true });
    }
    function coloca() {
      var p = L[k], W = innerWidth, H = innerHeight, todos = p[2] !== "toca" && p[2] !== "arrastra" && p[2] !== "desliza", A = rects(caja, p[0], todos), B = p[3] && rects(caja, p[3]), gb = globo.offsetWidth, ga = globo.offsetHeight;
      if (!A) return;
      // lo señalado queda en el tercio de arriba y deja sitio para el globo
      var q = (B || A).r(), alto = q[3] - q[1]; scrollTo({ top: Math.max(0, scrollY + q[1] - Math.max(24, Math.min(H * .28, (H - alto - ga - 70) / 2))), behavior: "instant" });
      var recorta = function (r) { return [Math.max(4, r[0] - 7), Math.max(4, r[1] - 7), Math.min(W - 4, r[2] + 7), Math.min(H - 4, r[3] + 7)]; }, a = recorta(A.r()), b = B && recorta(B.r()), Z = b ? [a, b] : [a];
      if (!b && a[3] - a[1] > H - ga - 90) a[3] = Math.max(a[1] + 60, H - ga - 66); // si lo señalado llena la pantalla, se marca solo una parte y el globo cabe debajo
      // el globo va donde menos tape y más cerca de lo que señala, con aire para la flecha
      var mejor = null, x, y, i;
      for (y = 12; y <= Math.max(12, H - ga - 12); y += 12) for (i = 0; i <= 8; i++) {
        x = 12 + (W - gb - 24) * i / 8; var c = 0;
        Z.forEach(function (r, n) { var ox = Math.min(x + gb, r[2]) - Math.max(x, r[0]), oy = Math.min(y + ga, r[3]) - Math.max(y, r[1]); if (ox > -6 && oy > -6) c += 4000 + Math.max(0, ox) * Math.max(0, oy); if (!n) { var g = Math.hypot(Math.max(0, -ox), Math.max(0, -oy)); c += g < 46 ? (46 - g) * 12 : g - 46; c += Math.abs(x + gb / 2 - (r[0] + r[2]) / 2) * .15; } });
        if (!mejor || c < mejor[0]) mejor = [c, x, y];
      }
      x = mejor[1]; y = mejor[2]; globo.style.setProperty("left", x + "px"); globo.style.setProperty("top", y + "px");
      velo.setAttribute("viewBox", "0 0 " + W + " " + H);
      var caja2 = function (r) { var R = Math.min(14, (r[2] - r[0]) / 2, (r[3] - r[1]) / 2), w = r[2] - r[0] - 2 * R, t = r[3] - r[1] - 2 * R; return "M" + (r[0] + R) + " " + r[1] + "h" + w + "a" + R + " " + R + " 0 0 1 " + R + " " + R + "v" + t + "a" + R + " " + R + " 0 0 1 " + -R + " " + R + "h" + -w + "a" + R + " " + R + " 0 0 1 " + -R + " " + -R + "v" + -t + "a" + R + " " + R + " 0 0 1 " + R + " " + -R + "z"; };
      var huecos = Z.map(caja2).join(""); sombra.setAttribute("d", "M0 0H" + W + "V" + H + "H0z" + huecos); bordes.setAttribute("d", huecos);
      // flecha: del borde del globo al borde más cercano de lo señalado
      var acota = function (v, m, n) { return Math.max(m, Math.min(n, v)); }, ax = acota(x + gb / 2, a[0] + 12, a[2] - 12), ay = acota(y + ga / 2, a[1] + 10, a[3] - 10), dentro = x < a[2] && x + gb > a[0] && y < a[3] && y + ga > a[1];
      if (y >= a[3]) ay = a[3] + 5; else if (y + ga <= a[1]) ay = a[1] - 5; else if (x >= a[2]) ax = a[2] + 5; else ax = a[0] - 5;
      var sx = acota(ax, x + 26, x + gb - 26), sy = ay > y + ga ? y + ga : ay < y ? y : acota(ay, y + 20, y + ga - 20); if (ay >= y && ay <= y + ga) sx = ax > x ? x + gb : x;
      flecha.setAttribute("d", dentro ? "" : "M" + sx + " " + sy + "Q" + ((sx + ax) / 2 + (sy - ay) * .18) + " " + ((sy + ay) / 2 + (ax - sx) * .18) + " " + ax + " " + ay);
      // la mano: toca, desliza o lleva la pieza a su destino
      actor.replaceChildren(); via.setAttribute("d", ""); actor.className = "demo-actor" + (p[2] ? " " + p[2] : ""); if (!p[2]) return;
      var mx = (a[0] + a[2]) / 2, my = (a[1] + a[3]) / 2; if (p[2] === "toca") { mx = Math.min(a[2] - 24, a[0] + (a[2] - a[0]) * .72); }
      actor.style.setProperty("left", mx + "px"); actor.style.setProperty("top", my + "px");
      if (b) {
        var fx = (b[0] + b[2]) / 2, fy = (b[1] + b[3]) / 2; actor.style.setProperty("--dx", fx - mx + "px"); actor.style.setProperty("--dy", fy - my + "px");
        via.setAttribute("d", "M" + mx + " " + my + "L" + fx + " " + fy); actor.append(h("span", { class: "demo-ficha" }, A.e.textContent.length < 34 ? A.e.textContent : "Tarjeta"));
      }
      actor.append(mano());
    }
    paso();
  }

  window.Demo = {
    ver: ver,
    boton: function (caja, tipo) { return h("button", { type: "button", class: "demo-ver", "data-demo": tipo, clic: function () { ver(caja, tipo); } }, "¿Cómo se juega?"); }
  };
})();
