"use strict";
// «Mi progreso»: se dibuja con lo que hay en el almacén. YTS_MISIONES (indice.js) dice qué misiones existen.
(function () {
  var $ = UI.$, h = UI.h, svg = Piezas.svg, A = window.Almacen, M = window.YTS_MISIONES, T = window.YTS_TEMAS, c = $("[data-progreso]");
  function min(s) { var m = Math.round(s / 60); return m < 60 ? m + " min" : Math.floor(m / 60) + " h " + (m % 60 ? m % 60 + " min" : ""); }
  function parte(titulo) { var s = h("section", {}, h("h2", {}, titulo)); for (var i = 1; i < arguments.length; i++) s.append(arguments[i]); return s; }
  function pintar() {
    var n = A.nivel(), u = A.ultimo(), dias = A.dias(7), semana = dias.reduce(function (s, d) { return s + d.seg; }, 0), cods = Object.keys(M), hechos = cods.map(function (k) { return [k, A.quiz(k)]; }).filter(function (x) { return x[1]; });
    var vacio = !n.total && !A.tiempoTotal(); c.replaceChildren();
    var ir = u && /^mision-\d-\d\.html#[\w-]+$/.test(u.url) ? h("a", { class: "boton", href: u.url }, "Seguir en " + (u.titulo || "tu misión")) : h("a", { class: "boton", href: "index.html" }, "Elegir una misión");
    c.append(h("div", { class: "prog-cab" }, h("h1", {}, "Mi progreso"), ir));
    if (vacio) { c.append(h("p", { class: "lema" }, "Aquí verás tu nivel, tu racha y qué te conviene repasar. Juega tu primera misión para empezar.")); return; }
    function dato(a, b) { return h("div", {}, h("dt", {}, a), h("dd", {}, b)); }
    var r = A.racha(), barra = h("span", {});
    c.append(h("dl", { class: "marcas" }, dato("Nivel", n.nombre), dato("XP", String(n.total)), dato("Racha", r + (r === 1 ? " día" : " días")), dato("Hoy", min(dias[6].seg)), dato("Últimos 7 días", min(semana)), dato("En total", min(A.tiempoTotal()))),
      h("div", { class: "nivel" }, barra), h("p", { class: "ayuda" }, n.sig ? "Te faltan " + (n.sig[1] - n.total) + " XP para el nivel " + n.sig[0] + "." : "Llegaste a la comunidad clímax."));
    barra.style.setProperty("width", (n.sig ? (n.total - n.desde) / (n.sig[1] - n.desde) * 100 : 100) + "%");

    // qué reforzar: último quiz por debajo de 60 %
    var flojos = hechos.filter(function (x) { return x[1].ultimo < 60; }).sort(function (a, b) { return a[1].ultimo - b[1].ultimo; });
    var prom = hechos.length ? Math.round(hechos.reduce(function (s, x) { return s + x[1].ultimo; }, 0) / hechos.length) : null;
    c.append(parte("Para reforzar", flojos.length ? h("ul", { class: "reforzar" }, flojos.map(function (x) { return h("li", {}, h("a", { href: M[x[0]].u + "#resumen", class: "t" + x[0][0] }, h("span", { class: "cam-cod" }, x[0]), h("span", {}, M[x[0]].t), h("span", {}, "Quiz: " + x[1].ultimo + " %"))); })) : h("p", {}, prom === null ? "Todavía no hay quizzes. Al terminar uno, aquí verás si conviene repasar." : "Nada por ahora: todos tus quizzes están en 60 % o más.")));
    if (prom !== null) c.lastChild.append(h("p", { class: "ayuda" }, "Promedio de tus quizzes: " + prom + " %"));

    // minutos por día
    var max = Math.max.apply(null, dias.map(function (d) { return d.seg; }).concat(600)), g = svg("svg", { viewBox: "0 0 420 170", class: "barras", role: "img", "aria-label": "Minutos de estudio de los últimos 7 días: " + dias.map(function (d) { return d.fecha.toLocaleDateString("es", { weekday: "long" }) + " " + Math.round(d.seg / 60); }).join(", ") });
    svg("path", { d: "M0 140H420", class: "b-eje" }, g);
    dias.forEach(function (d, i) {
      var a = d.seg / max * 112, x = 30 + i * 60, m = Math.round(d.seg / 60);
      if (a > 0) svg("rect", { x: x - 17, y: 140 - Math.max(a, 3), width: 34, height: Math.max(a, 3), rx: 4, class: "b-barra" }, g);
      if (m) svg("text", { x: x, y: 132 - a, class: "b-num" }, g).textContent = m;
      svg("text", { x: x, y: 161, class: "b-dia" }, g).textContent = i === 6 ? "hoy" : d.fecha.toLocaleDateString("es", { weekday: "short" }).replace(".", "");
    });
    // misiones con insignia por tema
    var anillos = h("ul", { class: "anillos" }, T.map(function (t) {
      var listas = t.c.filter(function (k) { return A.insignia(k); }).length, s = svg("svg", { viewBox: "0 0 72 72", "aria-hidden": "true" }), seg = A.tiempoTotal(t.n);
      svg("circle", { cx: 36, cy: 36, r: 30, class: "a-fondo" }, s); if (listas) svg("circle", { cx: 36, cy: 36, r: 30, class: "a-arco", pathLength: 100, "stroke-dasharray": listas / t.c.length * 100 + " 100", transform: "rotate(-90 36 36)" }, s);
      svg("text", { x: 36, y: 44 }, s).textContent = t.n;
      return h("li", {}, h("a", { class: "t" + t.n, href: "tema-" + t.n + ".html" }, s, h("span", {}, t.t), h("small", {}, listas + " de " + t.c.length + " misiones" + (seg >= 60 ? " · " + min(seg) : ""))));
    }));
    c.append(parte("Minutos por día", g), parte("Avance por tema", anillos));

    var ins = cods.map(function (k) { return [k, k, M[k].i]; }).concat(T.filter(function (t) { return t.d; }).map(function (t) { return ["D" + t.n, "Tema " + t.n, t.d]; }));
    c.append(parte("Insignias", h("ul", { class: "insignias" }, ins.map(function (x) { var si = A.insignia(x[0]); return h("li", { class: "t" + x[0].replace("D", "")[0] + (si ? " ganada" : "") }, h("span", { class: "sello", "aria-hidden": "true" }, x[1].replace("Tema ", "")), h("span", {}, si ? x[2] : "Por ganar"), h("small", {}, x[1])); }))));

    var dlg = h("dialog", { class: "confirma", "aria-labelledby": "h-borrar" }, h("h2", { id: "h-borrar" }, "¿Borrar todo tu progreso?"), h("p", {}, "Se borrarán tu XP, insignias, racha y tiempos de este navegador. No se puede deshacer."),
      h("div", { class: "fila" }, h("button", { type: "button", class: "boton sec", clic: function () { dlg.close(); } }, "Conservarlo"), h("button", { type: "button", class: "boton peligro", clic: function () { dlg.close(); A.borrar(); UI.pintarXP(); pintar(); } }, "Borrar todo")));
    c.append(parte("Tus datos", h("p", {}, "Tu avance se guarda solo en este navegador. Si cambias de equipo o borras los datos del navegador, empieza de cero."), h("div", { class: "fila" },
      h("button", { type: "button", class: "boton sec", clic: function () { var a = h("a", { href: URL.createObjectURL(new Blob([A.datos()], { type: "application/json" })), download: "mi-progreso-yatusas.json" }); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); } }, "Descargar mis datos"),
      h("button", { type: "button", class: "boton sec", clic: function () { dlg.showModal(); } }, "Borrar mi progreso")), dlg));
  }
  pintar();
})();
