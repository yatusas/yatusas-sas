"use strict";
// Minijuego · etapas: cada decisión correcta cambia la escena y las barras. La escena se describe en el JSON de la misión con figuras y símbolos.
(function () {
  var $ = UI.$, $$ = UI.$$, h = UI.h, Z = Piezas, svgEl = Z.svg;
  function g(padre, x, y, e) { return svgEl("g", { transform: "translate(" + x + " " + y + ") scale(" + (e || 1) + ")", class: "pl" }, padre); }
  function forma(p, tag, d, fill, stroke, ancho) { var a = Object.assign({ fill: fill || "none" }, d); if (stroke) { a.stroke = stroke; a["stroke-width"] = ancho || 3; a["stroke-linecap"] = "round"; a["stroke-linejoin"] = "round"; } return svgEl(tag, a, p); }
  function ruta(p, d, fill, stroke, ancho) { return forma(p, "path", { d: d }, fill, stroke, ancho); }
  function circulos(p, l) { l.forEach(function (c) { forma(p, "circle", { cx: c[0], cy: c[1], r: c[2] }, c[3]); }); }
  // símbolos: el punto (x, y) es la base del dibujo
  var S = {
    arbol: function (p) { ruta(p, "M-4 0Q-2-26-3-46H3Q2-26 5 0z", "#7A5433"); circulos(p, [[-14, -50, 14, "#2B7D49"], [13, -49, 14, "#5DB35A"], [0, -63, 18, "#3F9A52"]]); },
    arbusto: function (p) { circulos(p, [[-11, -9, 10, "#3F9A52"], [11, -9, 10, "#2B7D49"], [0, -14, 13, "#5DB35A"]]); },
    tocon: function (p) { ruta(p, "M-7 0V-10H7V0z", "#7A5433"); forma(p, "ellipse", { cx: 0, cy: -10, rx: 7, ry: 3 }, "#C79A6B"); },
    pasto: function (p) { ruta(p, "M-6 0Q-7-10-11-15M0 0V-20M6 0Q7-10 11-15", "none", "#6A9E3A", 3); },
    casa: function (p) { ruta(p, "M-15 0V-20H15V0z", "#FFFDF8", "#A98B62", 1.5); ruta(p, "M-20-19L0-36L20-19z", "#C2513B"); ruta(p, "M-4 0V-11H4V0z", "#7A5433"); },
    edificio: function (p) { ruta(p, "M-15 0V-74H15V0z", "#8FA3B0"); for (var i = 0; i < 5; i++) ruta(p, "M-9 " + (-66 + i * 13) + "h6v6h-6zM3 " + (-66 + i * 13) + "h6v6h-6z", "#FFF3C4"); },
    fabrica: function (p) { ruta(p, "M-30 0V-24L-14-34V-24L2-34V-24L18-34V-24H30V0z", "#7C8791"); ruta(p, "M16-24V-62H27V-24z", "#5F6A74"); },
    humo: function (p) { circulos(p, [[0, 0, 9, "#6B7280"], [11, -11, 12, "#838A95"], [27, -21, 15, "#9CA3AF"]]); },
    nube: function (p, c) { c = c || "#fff"; circulos(p, [[-18, 0, 14, c], [0, -8, 19, c], [19, 0, 15, c]]); ruta(p, "M-26 12H28V2H-26z", c); },
    lluvia: function (p) { ruta(p, "M-20 0l-5 15M-6 0l-5 15M8 0l-5 15M22 0l-5 15", "none", "#2563EB", 3); },
    pez: function (p) { ruta(p, "M-15 0Q0-13 15 0Q0 13-15 0zM13 0L24-8V8z", "#E07A2F"); circulos(p, [[-8, -2, 2, "#15303D"]]); },
    pezmuerto: function (p) { ruta(p, "M-15 0Q0-12 15 0Q0 12-15 0zM13 0L24-8V8z", "#B8C2C7"); ruta(p, "M-11-4l5 5M-6-4l-5 5", "none", "#15303D", 1.6); },
    alga: function (p) { ruta(p, "M0 0Q-9-12 0-22T0-44", "none", "#2F8F4E", 5); },
    persona: function (p, c) { circulos(p, [[0, -34, 7, "#C68A5E"]]); ruta(p, "M-9 0V-18Q-9-26 0-26T9-18V0z", c || "#2563EB"); },
    vaca: function (p) { ruta(p, "M-20-8Q-20-26-4-26H14L24-30L28-20L18-16V0H12V-10H-10V0H-16z", "#F4F1EC", "#5F4B3B", 2); circulos(p, [[-6, -19, 5, "#5F4B3B"], [8, -17, 4, "#5F4B3B"]]); },
    auto: function (p) { ruta(p, "M-24-5V-15H-14L-8-25H10L17-15H24V-5z", "#C2513B"); circulos(p, [[-13, -4, 5.5, "#26333A"], [13, -4, 5.5, "#26333A"]]); },
    bus: function (p) { ruta(p, "M-32-6V-34H32V-6z", "#0F766E"); ruta(p, "M-27-28h10v9h-10zM-13-28h10v9h-10zM1-28h10v9H1zM15-28h12v9H15z", "#E3F8FC"); circulos(p, [[-18, -5, 6, "#26333A"], [18, -5, 6, "#26333A"]]); },
    bici: function (p) { ruta(p, "M-12-7L-5-19H7L12-7M-5-19L1-7L7-19M7-19L6-24H11", "none", "#1D4ED8", 2.4); circulos(p, [[-12, -7, 0, "none"]]); forma(p, "circle", { cx: -13, cy: -7, r: 7 }, "none", "#26333A", 2.4); forma(p, "circle", { cx: 13, cy: -7, r: 7 }, "none", "#26333A", 2.4); },
    panel: function (p) { ruta(p, "M-22-6L-14-24H20L14-6z", "#1D4ED8", "#E5EEF5", 1.6); ruta(p, "M-5-6L2-24M-18-15H17M0-6V2", "none", "#E5EEF5", 1.6); },
    turbina: function (p) { ruta(p, "M-2.500 0L-1-62H1L2.500 0z", "#6B7C86"); ruta(p, "M0-62L-4-92L3-92zM0-62L28-50L25-44zM0-62L-25-44L-28-50z", "#8FA3B0"); },
    lobo: function (p) { ruta(p, "M-20 0V-14L-28-20L-18-20H8L12-28L16-24L26-18L16-14L12-11V0H8V-9H-14V0z", "#5B6670"); },
    ciervo: function (p) { ruta(p, "M-15 0V-18H8L12-30H19L22-25L14-20V0H10V-9H-10V0z", "#A9713F"); ruta(p, "M14-30L9-42M14-30L20-42M11-37L5-39M17-37L23-39", "none", "#7A5433", 2.2); },
    ave: function (p) { ruta(p, "M-13-4Q-6-13 0-4Q6-13 13-4", "none", "#26333A", 3); },
    barco: function (p) { ruta(p, "M-26-8H26L18 6H-18z", "#7A3E2A"); ruta(p, "M-6-8V-22H10V-8z", "#F4F1EC"); },
    gota: function (p) { ruta(p, "M0-20Q11-6 0 0Q-11-6 0-20z", "#2563EB"); },
    basura: function (p) { ruta(p, "M-13 0L-15-20Q0-30 15-20L13 0z", "#475569"); ruta(p, "M-5-25L0-32L5-25", "none", "#475569", 3); },
    botella: function (p) { ruta(p, "M-5 0V-16L-2-21V-26H2V-21L5-16V0z", "#7DD3E8", "#0E7490", 1.5); }
  };
  function dibujar(svg, lista) {
    lista.forEach(function (f) {
      var t = f[0], c = svgEl("g", { class: "capa" }, svg);
      if (t === "rect") forma(c, "rect", { x: f[1], y: f[2], width: f[3], height: f[4], rx: f[6] || 0 }, f[5]);
      else if (t === "circ") forma(c, "circle", { cx: f[1], cy: f[2], r: f[3] }, f[4], f[5], f[6]);
      else if (t === "elip") forma(c, "ellipse", { cx: f[1], cy: f[2], rx: f[3], ry: f[4] }, f[5]);
      else if (t === "ruta") { var r = ruta(c, f[1], f[2], f[3], f[4]); if (f[5]) r.setAttribute("stroke-dasharray", f[5]); }
      else if (t === "texto") svgEl("text", { x: f[1], y: f[2], fill: f[4] || "#15303D", "text-anchor": f[5] || "middle", class: "et-texto" }, c).textContent = f[3];
      else if (t === "bola") { forma(c, "circle", { cx: f[1], cy: f[2], r: f[3] }, f[5], "#fff", 2); svgEl("text", { x: f[1], y: f[2] + 7, fill: "#fff", "text-anchor": "middle", class: "et-texto" }, c).textContent = f[4]; }
      else if (t === "varios") f[2].forEach(function (p) { S[f[1]](g(c, p[0], p[1], p[2] || f[3]), f[4]); }); // ["varios", símbolo, [[x, y, escala]…], escala]
      else if (S[t]) S[t](g(c, f[1], f[2], f[3]), f[4]); else throw new Error("figura desconocida: " + t);
    });
  }
  JUEGOS.etapas = function (J, caja, terminar) {
    var k = 0, puntos = 0, barras = [], svg = svgEl("svg", { viewBox: "0 0 480 270", class: "escena", role: "img" });
    var medidas = h("dl", { class: "medidas" }, J.medidas.map(function (m, i) { var b = barras[i] = h("span", {}); return h("div", {}, h("dt", {}, m), h("dd", { role: "img" }, b)); }));
    var lado = h("div", {}); caja.append(h("div", { class: "sucesion-rejilla" }, h("div", {}, svg, medidas), lado));
    function medir(v) { v.forEach(function (n, i) { barras[i].style.setProperty("width", n + "%"); barras[i].parentNode.setAttribute("aria-label", n < 6 ? "casi nada" : n < 35 ? "bajo" : n < 70 ? "medio" : "alto"); }); }
    function escena(e) { svg.replaceChildren(); svg.setAttribute("aria-label", "Escena: " + e.nombre); if (!e.sola) dibujar(svg, J.fondo || []); dibujar(svg, e.dibujo); medir(e.medidas); }
    function etapa(foco) {
      var E = J.etapas[k], op = Z.mezclar(E.opciones), res = h("div", { "aria-live": "polite" }), t = h("h3", { tabindex: "-1" }, E.situacion);
      if (E.antes) escena(E.antes);
      lado.replaceChildren(h("p", { class: "ayuda" }, "Etapa " + (k + 1) + " de " + J.etapas.length), t, Z.elegir(op.map(function (o) { return o.t; }), op.findIndex(function (o) { return o.ok; }), function (ok, f, cj, j) {
        res.replaceChildren(Z.resultado(ok, ok ? "¡Correcto!" : "Todavía no", op[j].por)); if (!ok) { Z.mostrar(res); return; }
        puntos += f ? E.xp / 2 : E.xp; if (E.escena) escena(E.escena); $$("button", cj).forEach(function (b) { b.disabled = true; });
        var b; if (k + 1 < J.etapas.length) b = Z.boton("Seguir", function () { k++; etapa(true); }); else { $(".resultado h3", res).textContent = "¡Completo! +" + puntos + " XP"; b = terminar(puntos); }
        res.append(b); b.focus({ preventScroll: true }); Z.mostrar(b);
      }), res);
      if (foco) { t.focus({ preventScroll: true }); Z.mostrar(svg); }
    }
    escena(J.inicio); etapa(false);
  };
})();
