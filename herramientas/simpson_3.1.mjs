// Genera diagramas/3.1-simpson.svg: dos comunidades con la misma riqueza y distinta uniformidad.
import fs from "node:fs";
const esp = [
  { k: "A", c: "#7C3AED", f: (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="#7C3AED"/>` },
  { k: "B", c: "#DB2777", f: (x, y) => `<rect x="${x - 12}" y="${y - 12}" width="24" height="24" rx="3" fill="#DB2777"/>` },
  { k: "C", c: "#0284C7", f: (x, y) => `<path d="M${x} ${y - 14}L${x + 14} ${y + 11}H${x - 14}Z" fill="#0284C7"/>` },
];
const D = (ns) => { const N = ns.reduce((a, b) => a + b, 0); return (N * (N - 1)) / ns.reduce((a, n) => a + n * (n - 1), 0); };
const fmt = (v) => v.toFixed(2).replace(".", ",");
function panel(x0, titulo, ns, retraso, info) {
  let s = `<g class="surge" style="--d:${retraso}s"><g data-titulo="${titulo}" data-info="${info}">\n`;
  s += `  <rect class="marco f-caja" x="${x0}" y="20" width="310" height="270" rx="18" stroke="#8B5CF6" stroke-width="2.5"/>\n`;
  s += `  <text x="${x0 + 155}" y="50" text-anchor="middle" font-size="17" font-weight="800" class="t-fuerte">${titulo}</text>\n`;
  let i = 0;
  ns.forEach((n, e) => { for (let j = 0; j < n; j++, i++) { const x = x0 + 67 + (i % 5) * 44, y = 85 + Math.floor(i / 5) * 40; s += "  " + esp[e].f(x, y) + "\n"; } });
  s += `  <text x="${x0 + 155}" y="252" text-anchor="middle" font-size="15" class="t-suave">A ${ns[0]} · B ${ns[1]} · C ${ns[2]} (N = 20)</text>\n`;
  s += `  <text x="${x0 + 155}" y="280" text-anchor="middle" font-size="19" font-weight="800" class="t-fuerte">D ≈ ${fmt(D(ns))}</text>\n`;
  return s + "</g></g>\n";
}
const c1 = [10, 6, 4], c2 = [17, 2, 1];
let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 380">
<title>Dos comunidades con la misma riqueza y distinta uniformidad</title>
<desc>Cada comunidad tiene 20 individuos de tres especies: A (círculos), B (cuadrados) y C (triángulos). La comunidad 1 tiene 10, 6 y 4 individuos, más uniforme, con índice recíproco de Simpson de 2,88. La comunidad 2 tiene 17, 2 y 1, dominada por la especie A, con un índice de 1,39. Datos de ejemplo.</desc>
`;
svg += panel(20, "Comunidad 1", c1, 0.1, "Tres especies con abundancias **parecidas** (10, 6 y 4): **alta uniformidad**. Σn(n − 1) = 90 + 30 + 12 = 132, así que D = 380 ÷ 132 ≈ **2,88**. Sugiere un ecosistema más complejo, con más nichos.");
svg += panel(350, "Comunidad 2", c2, 0.3, "Las mismas tres especies, pero **una domina** (17, 2 y 1): **baja uniformidad**. Σn(n − 1) = 272 + 2 + 0 = 274, así que D = 380 ÷ 274 ≈ **1,39**. Entre comunidades parecidas, puede indicar perturbación o contaminación.");
svg += `<g class="surge" style="--d:.5s"><g data-titulo="La fórmula" data-info="**D = N(N − 1) ÷ Σn(n − 1)**. N = total de individuos; n = individuos de cada especie. Aquí N(N − 1) = 20 × 19 = 380 en las dos comunidades: solo cambia el denominador. El mínimo es **1**; D sube con más riqueza y más uniformidad.">
  <rect class="marco" x="140" y="310" width="400" height="52" rx="26" fill="#6D28D9" stroke="#6D28D9" stroke-width="2"/>
  <text x="340" y="343" text-anchor="middle" font-size="19" font-weight="800" fill="#FFFFFF">D = N(N − 1) ÷ Σn(n − 1)</text></g></g>
</svg>
`;
fs.writeFileSync("D:/PROYECTOS CLAUDE/VIDEO IB/yatusas-sas/diagramas/3.1-simpson.svg", svg, "utf8");
console.log("D1", fmt(D(c1)), "D2", fmt(D(c2)));
