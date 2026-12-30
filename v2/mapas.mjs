// Mapa de misiones: un paisaje por tema con un sendero que pasa por cada misión y termina en el desafío final.
// Dos dibujos por tema: acostado (computadora) y de pie (celular y tableta). Los nodos son enlaces HTML encima del dibujo;
// sus lugares salen de puntos() y llegan a la hoja de estilos con cssMapas(), así el sendero y los nodos siempre coinciden.
const r1 = (n) => +n.toFixed(1), g = (x, y, s, d) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${s})">${d}</g>`;
const p = (d, f, e = "") => `<path d="${d}" fill="${f}"${e}/>`, l = (d, c, w = 4, e = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${e}/>`;
const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`, e = (x, y, a, b, f) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`, q = (x, y, w, h, f, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${r ? ` rx="${r}"` : ""}/>`;

// ---- piezas: la base está en (0, 0) y crecen hacia arriba; miden unas 100 unidades
const arbol = (a = "#3F9A52", b = "#5DB35A") => q(-5, -34, 10, 34, "#7A5433") + c(-20, -48, 22, a) + c(20, -48, 22, a) + c(0, -66, 28, a) + c(-8, -70, 13, b) + c(16, -52, 9, b);
const pino = (a = "#2B7D49", b = "#3F9A52") => q(-5, -18, 10, 18, "#7A5433") + p("M-32-16H32L0-58z", a) + p("M-26-42H26L0-80z", b) + p("M-19-66H19L0-100z", a);
const bosque = g(-52, 0, .8, pino()) + g(48, 2, .85, pino()) + g(0, 6, 1.05, arbol());
const palma = l("M0 0Q-4-40 8-78", "#8A6238", 9) + ["M8-78Q-20-96-40-70Q-14-80 8-78z", "M8-78Q36-98 54-70Q30-80 8-78z", "M8-78Q-10-112-32-104Q-8-100 8-78z", "M8-78Q26-114 46-104Q22-98 8-78z", "M8-78Q0-60-18-50Q-6-66 8-78z"].map((d, i) => p(d, i % 2 ? "#3F9A52" : "#2B7D49")).join("") + c(4, -72, 5, "#6B4426") + c(13, -71, 5, "#6B4426");
const selva = g(-46, 0, .95, palma) + g(40, 4, .95, arbol("#2B7D49", "#3F9A52")) + p("M-10 4Q-34-24-14-44Q0-20-10 4z", "#5DB35A") + p("M-6 4Q18-20 10-42Q-10-24-6 4z", "#3F9A52");
const nube = c(-26, -14, 18, "#fff") + c(0, -26, 25, "#fff") + c(28, -14, 18, "#fff") + q(-44, -16, 90, 20, "#fff", 10);
const lluvia = [-26, -4, 18].map((x) => l(`M${x} 12l-6 16`, "#3B82F6", 4)).join("") + nube;
const sol = l("M0-52V-64M0 52V64M52 0H64M-52 0H-64M37-37l8-8M-37 37l-8 8M37 37l8 8M-37-37l-8-8", "#F9B93A", 6) + c(0, 0, 40, "#FFC93C") + c(-10, -10, 14, "#FFDC7C");
const monte = (a = "#8FA6BF", b = "#7B93AE") => p("M-90 0L-14-108L10-78L30-96L90 0z", a) + p("M-14-108L10-78L30-96L90 0H10z", b) + p("M-14-108L-38-74L-24-80L-14-68L-2-80L10-78z", "#fff") + p("M30-96L16-82L30-74L46-72z", "#fff");
const globo = p("M0-110a38 38 0 0 1 38 38c0 24-22 38-30 52h-16c-8-14-30-28-30-52a38 38 0 0 1 38-38z", "#F97316") + p("M0-110c14 0 18 22 18 38 0 24-8 38-12 52H-6c-4-14-12-28-12-52 0-16 4-38 18-38z", "#FFD9B0") + l("M-8-20L-6-6M8-20L6-6", "#7A5433", 2) + q(-8, -7, 16, 12, "#7A5433", 3);
const aves = l("M-40 0q9-14 18 0q9-14 18 0M0-26q8-12 16 0q8-12 16 0M26 6q6-9 12 0q6-9 12 0", "#4A5B66", 4);
const mariposa = p("M0-20Q-30-56-38-28Q-36-8 0-16z", "#8B5CF6") + p("M0-20Q30-56 38-28Q36-8 0-16z", "#8B5CF6") + p("M0-16Q-26-8-20 10Q-6 12 0-10z", "#F9B93A") + p("M0-16Q26-8 20 10Q6 12 0-10z", "#F9B93A") + l("M0-28V4M0-28q-5-10-12-10M0-28q5-10 12-10", "#3B3633", 4);
const hongos = p("M-9 0Q-6-22-9-32H9Q6-22 9 0z", "#F6E7CF") + p("M-32-28Q-28-64 0-64Q28-64 32-28z", "#D9534A") + c(-12, -44, 6, "#fff") + c(10, -50, 7, "#fff") + c(18, -35, 4, "#fff") + p("M34 0q2-12 0-18h10q-2 8 0 18z", "#F6E7CF") + p("M22-16q2-20 17-20t17 20z", "#E8895A") + l("M-44 0q2-14-6-20M-40 0q2-10 8-16", "#3F9A52", 4);
const flores = [[-34, "#EC4899", 40], [0, "#F9B93A", 58], [34, "#8B5CF6", 44]].map(([x, f, h]) => l(`M${x} 0V${-h}`, "#3F9A52", 4) + p(`M${x} ${-h * .3}q14-14 18-2q-6 10-18 8z`, "#5DB35A") + [0, 72, 144, 216, 288].map((a) => c(r1(x + 9 * Math.sin(a * Math.PI / 180)), r1(-h - 9 * Math.cos(a * Math.PI / 180)), 7.5, f)).join("") + c(x, -h, 6, "#fff")).join("");
const vicuna = l("M-24-34V0M-14-34V0M16-34V0M26-34V0", "#C98F4E", 6) + e(1, -42, 32, 16, "#D9A05B") + l("M26-46Q38-58 36-82", "#D9A05B", 13) + e(42, -88, 13, 8, "#D9A05B") + p("M32-92l-2-14 8 11zM40-94l3-12 4 13z", "#C98F4E") + c(44, -90, 2.4, "#3B3633") + e(6, -32, 22, 8, "#F6E7CF") + l("M-30-46q-8 4-6 12", "#C98F4E", 6);
const pez = (a, b) => p("M-30 0Q0-28 32 0Q0 28-30 0z", a) + p("M-24 0L-48-16V16z", b) + p("M0-14Q10-28 18-13z", b) + c(18, -4, 4, "#fff") + c(19, -4, 2, "#15303D");
const peces = g(-10, -56, .8, pez("#F97316", "#C2410C")) + g(28, -18, 1, pez("#FFC93C", "#D99A17")) + g(-44, -4, .6, pez("#EC4899", "#BE185D")) + [[56, -52], [66, -70], [58, -86]].map(([x, y], i) => c(x, y, 5 - i, "#DDF1FB")).join("");
const algas = l("M-30 0Q-46-26-30-46T-32-88", "#2B7D49", 9) + l("M0 0Q14-22 0-44T4-74", "#3F9A52", 9) + p("M22 0q-6-34 6-42 2 10 8 14 2-20 14-26 0 16 4 24 6-6 12-4-6 16-14 34z", "#E8705F");
const casa = q(-34, -40, 68, 40, "#FBE3C4") + p("M-44-38L0-76L44-38z", "#C2410C") + q(-9, -26, 18, 26, "#7A5433", 2) + q(-27, -30, 12, 12, "#6FB4EE", 2) + q(16, -30, 12, 12, "#6FB4EE", 2);
const trigo = [-36, -18, 0, 18, 36].map((x, i) => { const h = 62 + (i % 2) * 16; return l(`M${x} 0Q${x + 3} ${-h / 2} ${x} ${-h}`, "#B98A2F", 3.5) + [0, 1, 2, 3].map((k) => e(x - 6, r1(-h + 4 + k * 10), 5, 7, "#F2B01E") + e(x + 6, r1(-h + 4 + k * 10), 5, 7, "#E09A12")).join("") + e(x, -h - 6, 5, 8, "#F2B01E"); }).join("");
const brotes = [-40, 0, 40].map((x) => l(`M${x} 0V-26`, "#3F9A52", 5) + p(`M${x}-22Q${x - 24}-26 ${x - 22}-46Q${x}-44 ${x}-22z`, "#5DB35A") + p(`M${x}-24Q${x + 22}-30 ${x + 22}-50Q${x}-46 ${x}-24z`, "#3F9A52")).join("");
const lombriz = l("M-34 0Q-24-22-8-6T22-10T40-20", "#F2A0A0", 11) + c(41, -22, 2, "#3B3633") + c(-56, -18, 9, "#C8B39A") + c(60, 4, 12, "#B79C7E") + c(-20, 22, 7, "#C8B39A");
const zanahorias = [-34, 0, 34].map((x, i) => l(`M${x} 0q-10-12-12-24M${x} 0V-28M${x} 0q10-12 12-24`, "#3F9A52", 5) + p(`M${x - 11} 0H${x + 11}Q${x + 6} 34 ${x} ${50 + (i % 2) * 8}Q${x - 6} 34 ${x - 11} 0z`, "#F97316") + l(`M${x - 6} 14h7M${x} 27h5`, "#C2560C", 2.5)).join("");
const turbina = p("M-5 0L-2.500-84H2.500L5 0z", "#fff") + [0, 120, 240].map((a) => `<path d="M0-3Q9-26 0-52Q-7-26 0-3z" fill="#F4FAFC" stroke="#A9BAC1" stroke-width="1.500" transform="translate(0 -84) rotate(${a + 14})"/>`).join("") + c(0, -84, 5, "#8AA0AA");
const parqueEolico = g(-38, 0, .85, turbina) + g(30, 6, 1.12, turbina);
const glaciar = p("M-84 0L-70-58L-44-46L-20-92L8-60L34-78L58-36L84 0z", "#fff") + p("M-20-92L8-60L34-78L58-36L84 0H20z", "#BFE6F3") + p("M-70-58L-44-46L-20-92L-30-30L-50 0H-84z", "#E3F6FC") + l("M-16-50L-8-26L-18-8M36-44L30-20", "#7CC4DB", 3);
const ozono = [[62, "#9BE3EF"], [50, "#4CCBE0"], [38, "#0E9DB8"]].map(([a, f]) => l(`M${-a} 6A${a} ${a} 0 0 1 ${a} 6`, f, 6)).join("") + c(0, 6, 28, "#3B82F6") + p("M-20 0q6-18 22-12 6 10-4 13t-4 13q-14 0-14-14z", "#3F9A52") + p("M10 14q10-4 14 2-4 10-14 12-4-8 0-14z", "#3F9A52");
const paneles = [[-30, 0], [34, 6]].map(([x, y]) => g(x, y, 1, l("M-14 0L-6-22M14 0L8-22", "#7B8B94", 4) + p("M-34-12L-20-52H32L20-12z", "#1D4ED8") + l("M-27-32H26M-16-12L-3-52M3-12L15-52", "#9CC2F8", 2.5))).join("");
const tacho = (f, k) => p("M-16-40H16L13 0H-13z", f) + q(-20, -48, 40, 8, k, 3) + q(-6, -53, 12, 6, k, 2) + l("M-6-20l5 6 9-13", "#fff", 4);
const tachos = g(-44, 0, 1, tacho("#22A555", "#15803D")) + g(0, 4, 1, tacho("#3B82F6", "#1D4ED8")) + g(44, 0, 1, tacho("#EAB308", "#A27A00"));
const presa = p("M-86-70Q-50-84-30-70V0H-86z", "#8A9A6B") + p("M86-70Q50-84 30-70V0H86z", "#7B8B5D") + p("M-34-62H34L42 0H-42z", "#C9CFD6") + q(-34, -68, 68, 8, "#A9B3BC", 2) + q(-22, -46, 10, 46, "#6FB4EE") + q(-5, -46, 10, 46, "#6FB4EE") + q(12, -46, 10, 46, "#6FB4EE") + e(0, 2, 50, 9, "#6FB4EE");
const ventanas = (x, y, a, b, f) => Array.from({ length: a * b }, (_, i) => q(x + (i % a) * 13, y + Math.floor(i / a) * 16, 7, 9, f, 1)).join("");
const edificios = q(-62, -84, 38, 84, "#BE185D", 3) + ventanas(-55, -76, 2, 4, "#FFD9E8") + q(-20, -116, 42, 116, "#5B6C8F", 3) + ventanas(-15, -106, 3, 6, "#DDE7FB") + q(26, -66, 40, 66, "#EC8FB8", 3) + ventanas(33, -58, 2, 3, "#fff") + q(-24, -122, 50, 8, "#3F9A52", 4) + c(-12, -126, 8, "#5DB35A") + c(8, -127, 9, "#3F9A52");
const bus = q(-52, -46, 104, 38, "#F9B93A", 9) + [-42, -20, 2].map((x) => q(x, -39, 18, 15, "#DDF1FB", 3)).join("") + q(26, -39, 18, 31, "#DDF1FB", 3) + q(-52, -20, 76, 4, "#C27C12") + c(-28, -7, 9, "#3B3633") + c(28, -7, 9, "#3B3633") + c(-28, -7, 3.5, "#C9CFD6") + c(28, -7, 3.5, "#C9CFD6");
const parque = g(-34, 0, .85, arbol()) + g(38, 2, .7, arbol("#2B7D49", "#5DB35A")) + q(-14, -16, 34, 5, "#B4703A", 2) + q(-14, -26, 34, 5, "#B4703A", 2) + l("M-9-12V0M15-12V0", "#7A5433", 4);

// ---- paisajes: colores de cielo y lomas, piezas del suelo (bajo) y del cielo o la lejanía (alto)
const EN_CIELO = new Set([sol, nube, aves, lluvia, mariposa, ozono]); // lo demás se apoya en la primera loma
const PAISAJE = {
  1: { cielo: "#FFEFDD", lomas: ["#F9CFA0", "#B9D79A", "#86C07A"], bajo: [bosque, casa, vicuna], alto: [globo, sol, nube] },
  2: { cielo: "#DFF5EA", lomas: ["#B4E2BD", "#82CB92", "#5BB274"], bajo: [bosque, vicuna, hongos], alto: [sol, monte("#8FBFA6", "#79AB91"), aves] },
  3: { cielo: "#ECE6FB", lomas: ["#C9BBF1", "#93CFA6", "#5FB285"], bajo: [selva, flores, hongos], alto: [mariposa, aves, nube] },
  4: { cielo: "#E3F1FE", lomas: ["#B9D3EE", "#7CBDF2", "#4F9FE6"], mar: 1, bajo: [peces, algas, g(0, -10, 1, pez("#8B5CF6", "#6D28D9"))], alto: [monte(), lluvia, sol] },
  5: { cielo: "#FBEFDD", lomas: ["#D9E5B2", "#A9CB7C", "#B98556"], suelo: ["#93613A", "#6F4728"], bajo: [lombriz, g(0, -56, 1, zanahorias), brotes], alto: [trigo, casa, sol] },
  6: { cielo: "#DDF6FB", lomas: ["#BDE9F2", "#A3DCC9", "#7CC7AE"], bajo: [parqueEolico, glaciar, palma], alto: [ozono, lluvia, sol] },
  7: { cielo: "#FFF8DD", lomas: ["#EFE0A0", "#C6D78B", "#9CC26E"], bajo: [paneles, tachos, bosque], alto: [parqueEolico, presa, sol] },
  8: { cielo: "#FCEBF4", lomas: ["#F2C6DB", "#B5D6AC", "#C5CCD4"], ciudad: 1, bajo: [edificios, bus, parque], alto: [nube, aves, sol] },
};

// ---- lugares: el nodo k de n. Acostado, sube y baja; de pie, va de un lado al otro
const ANCHO = 1200, ALTO = 620, ANCHO2 = 400, FILA = 184, CAB = 96, PIE = 30;
const alto2 = (n) => CAB + n * FILA + PIE;
export const puntos = (n, pie) => Array.from({ length: n }, (_, k) => (pie ? [k % 2 ? ANCHO2 - 76 : 76, CAB + FILA * (k + .5)] : [70 + (ANCHO - 140) * (k + .5) / n, k % 2 ? 396 : 148]));
function tramos(P, pie) { // curvas suaves de un nodo al siguiente; el primero entra desde el borde
  const ini = pie ? [ANCHO2 / 2, -20] : [-20, 300], T = [ini, ...P];
  return T.slice(1).map((b, i) => { const a = T[i], m = pie ? (b[1] - a[1]) * .5 : (b[0] - a[0]) * .5; return pie ? `M${r1(a[0])} ${r1(a[1])}C${r1(a[0])} ${r1(a[1] + m)} ${r1(b[0])} ${r1(b[1] - m)} ${r1(b[0])} ${r1(b[1])}` : `M${r1(a[0])} ${r1(a[1])}C${r1(a[0] + m)} ${r1(a[1])} ${r1(b[0] - m)} ${r1(b[1])} ${r1(b[0])} ${r1(b[1])}`; });
}
const loma = (W, H, y, a, f, k, fase = 0) => { const w = W / k; let d = `M${-w} ${H}V${y}`; for (let i = -1; i <= k; i++) d += `Q${r1((i + .5) * w + fase)} ${r1(y + ((i & 1) ? a : -a))} ${r1((i + 1) * w + fase)} ${y}`; return p(d + `V${H}z`, f); };

function dibujo(tema, n, pie) {
  const S = PAISAJE[tema], W = pie ? ANCHO2 : ANCHO, H = pie ? alto2(n) : ALTO, P = puntos(n, pie), s = [q(0, 0, W, H, S.cielo)], L = S.lomas, y0 = pie ? CAB + 34 : 250, paso = pie ? (H - y0) / 3 : 125, k = pie ? 2 : 4, a = pie ? 34 : 52;
  // cielo y lomas
  if (S.ciudad) s.push([...Array(pie ? 7 : 18).keys()].map((i) => { const w = pie ? 58 : 68, h = 60 + ((i * 47) % 90); return q(i * w, y0 - h + 20, w - 8, h + 80, "#F2C6DB", 3); }).join(""));
  const lejos = pie ? [] : P.flatMap(([x], i) => { const o = i % 2 && S.alto[((i - 1) / 2) % 3]; return o && !EN_CIELO.has(o) ? [[x, o]] : []; }), detras = lejos.filter(([, o]) => S.alto.indexOf(o) >= 0 && o.includes("M-90 0L-14-108")); // las montañas van detrás de la loma
  s.push(detras.map(([x, o]) => g(x, 312, 1.35, o)).join(""), loma(W, H, y0, a, L[0], k), lejos.filter((d) => !detras.includes(d)).map(([x, o]) => g(x, 312, 1.25, o)).join(""), loma(W, H, r1(y0 + paso), a * .8, L[1], k + 1, 30), loma(W, H, r1(y0 + paso * 2), a * .6, L[2], k, -40));
  if (S.suelo) S.suelo.forEach((f, i) => s.push(loma(W, H, r1(y0 + paso * (2.35 + i * .33)), 14, f, k + i, 20 * i)));
  if (S.mar) for (let i = 0; i < (pie ? n * 2 : 9); i++) { const x = pie ? 40 + ((i * 137) % 300) : 60 + i * 130, y = pie ? y0 + paso * 1.2 + i * ((H - y0 - paso * 1.3) / (n * 2)) : 420 + ((i * 71) % 170); s.push(l(`M${x} ${r1(y)}q9-9 18 0t18 0t18 0`, "#fff", 3.5, ' opacity=".55"')); }
  // sendero
  const T = tramos(P, pie); s.push(l(T.join(""), "#D9BC87", pie ? 27 : 38), l(T.join(""), "#FFF6E2", pie ? 20 : 29), T.map((d, i) => l(d, "currentColor", pie ? 11 : 15, ` class="tramo" data-tramo="${i}"`)).join(""), l(T.join(""), "#C9A76C", pie ? 2.5 : 3.5, ` stroke-dasharray="${pie ? "2 11" : "3 15"}"`));
  // piezas en los huecos que dejan los nodos y sus carteles
  if (pie) {
    s.push(g(76, EN_CIELO.has(S.alto[0]) ? 58 : 84, .74, S.alto[0]), g(330, EN_CIELO.has(S.alto[1]) ? 58 : 84, .7, S.alto[1]));
    P.slice(0, -1).forEach(([x], i) => { const y = CAB + FILA * (i + 1), lado = x < W / 2 ? W - 52 : 52, pieza = (S.suelo && i < n - 2 ? [trigo, brotes, casa] : S.bajo)[i % 3]; s.push(g(lado, y + 34, .66, pieza)); });
  } else {
    P.forEach(([x], i) => { const o = S.alto[((i - 1) / 2) % 3]; if (!(i % 2)) s.push(g(x, S.suelo ? 590 : 572, 1.35, S.bajo[(i / 2) % 3])); else if (EN_CIELO.has(o)) s.push(g(x, o === ozono ? 190 : 130, o === sol ? .95 : 1.3, o)); });
    s.push(g(1130, 84, .72, S.alto.slice(0, Math.floor(P.length / 2)).includes(sol) ? nube : sol));
  }
  return `<svg class="paisaje ${pie ? "de-pie" : "acostado"}" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">${s.join("")}</svg>`;
}
export const paisajes = (tema, n) => dibujo(tema, n, false) + dibujo(tema, n, true);

// lugares de los nodos y proporción del mapa, para cada cantidad de nodos
export function cssMapas(cantidades) {
  const pc = (v, t) => r1(v / t * 100) + "%", de = (n, pie) => puntos(n, pie).map(([x, y], i) => `.mapa.n${n} li:nth-child(${i + 1}) { left: ${pc(x, pie ? ANCHO2 : ANCHO)}; top: ${pc(y, pie ? alto2(n) : ALTO)}; }`).join(" ");
  return cantidades.map((n) => `.mapa.n${n} { aspect-ratio: ${ANCHO2} / ${alto2(n)}; } ${de(n, true)}`).join("\n") + `\n@media (min-width: 1000px) {\n${cantidades.map((n) => `  .mapa.n${n} { aspect-ratio: ${ANCHO} / ${ALTO}; } ${de(n, false)}`).join("\n")}\n}\n`;
}
