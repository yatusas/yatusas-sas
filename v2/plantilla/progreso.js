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
      h("div", { class: "nivel" }, barra), h("p", { class: "ayuda" }, A.cerca()));
    barra.style.setProperty("width", (n.sig ? (n.total - n.desde) / (n.sig[1] - n.desde) * 100 : 100) + "%");

    // lo que ya empezó, a primera vista: cada misión con su porcentaje. Lo demás de la página queda sin color hasta que se empiece.
    function parteDe(k) { return Math.min(1, A.partes(k) / (M[k].n + 4)); }
    function empezada(k) { var p = A.pos(k); return A.partes(k) > 0 || !!A.quiz(k) || !!A.insignia(k) || !!p && p !== "intro"; }
    var van = cods.filter(empezada);
    if (van.length) c.append(parte("Lo que llevas avanzado", h("ul", { class: "avanzadas" }, van.map(function (k) {
      var pct = Math.round(parteDe(k) * 100), b = h("span", {}), pos = A.pos(k), listo = !!A.insignia(k); b.style.setProperty("width", pct + "%");
      return h("li", { class: "t" + k[0] }, h("a", { class: "avanzada", href: M[k].u + (pos && !listo ? "#" + pos : "") }, Fiesta.insignia({ texto: k, icono: M[k].d, prog: parteDe(k), ganada: listo }), h("h3", {}, k + " " + M[k].t), h("div", { class: "nivel", "aria-hidden": "true" }, b), h("p", {}, pct + " % avanzado" + (listo ? " · Insignia ganada" : "")), h("p", { class: "seguir" }, listo ? "Volver a jugar" : "Seguir")));
    }))));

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
      var listas = t.c.filter(function (k) { return A.insignia(k); }).length, vivas = t.c.filter(empezada).length, va = t.c.reduce(function (x, k) { return x + parteDe(k); }, 0) / t.c.length, s = svg("svg", { viewBox: "0 0 72 72", "aria-hidden": "true" }), seg = A.tiempoTotal(t.n);
      svg("circle", { cx: 36, cy: 36, r: 30, class: "a-fondo" }, s); if (va) svg("circle", { cx: 36, cy: 36, r: 30, class: "a-arco", pathLength: 100, "stroke-dasharray": va * 100 + " 100", transform: "rotate(-90 36 36)" }, s);
      svg("text", { x: 36, y: 44 }, s).textContent = t.n;
      return h("li", {}, h("a", { class: "t" + t.n + (vivas ? "" : " sin-empezar"), href: "tema-" + t.n + ".html" }, s, h("span", {}, t.t), h("small", {}, vivas ? Math.round(va * 100) + " % · " + listas + " de " + t.c.length + " misiones completas" + (seg >= 60 ? " · " + min(seg) : "") : "Sin empezar")));
    }));
    c.append(parte("Minutos por día", g), parte("Avance por tema", anillos));

    var ins = cods.map(function (k) { return [k, k, M[k].i, M[k].n + 4, M[k].d]; }).concat(T.filter(function (t) { return t.d; }).map(function (t) { return ["D" + t.n, "Desafío " + t.n, t.d, 1]; }));
    c.append(parte("Insignias", h("ul", { class: "insignias" }, ins.map(function (x) { var si = A.insignia(x[0]), vive = M[x[0]] ? empezada(x[0]) : si || A.partes(x[0]) > 0; return h("li", { class: "t" + x[0].replace("D", "")[0] + (si ? " ganada" : vive ? "" : " sin-empezar") }, Fiesta.insignia({ texto: x[0].replace("D", ""), icono: x[4], prog: A.partes(x[0]) / x[3], ganada: !!si }), h("span", {}, x[2]), h("small", {}, x[1] + (si ? " · Ganada · " : " · ") + Math.round(Math.min(1, A.partes(x[0]) / x[3]) * 100) + " %")); }))));

    c.append(h("p", { class: "ayuda" }, "Tu avance se guarda solo en este navegador. Si cambias de equipo o borras los datos del navegador, empieza de cero."));
  }
  pintar();
})();
