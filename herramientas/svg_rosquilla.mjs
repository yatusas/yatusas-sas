// Genera diagramas/1.3-rosquilla.svg (economía rosquilla con los 9 límites planetarios).
// Uso: node herramientas/svg_rosquilla.mjs
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cx = 340, cy = 290, rHueco = 95, rTecho = 165, rEtiq = 245;
const rad = (g) => (g * Math.PI) / 180;
const pt = (r, g) => [cx + r * Math.cos(rad(g)), cy + r * Math.sin(rad(g))].map((v) => +v.toFixed(1));

// Estado según el Planetary Health Check 2025 (Stockholm Resilience Centre): 7 de 9 cruzados.
const LIMITES = [
  ["Clima", "Cambio climático", true, "Cruzado. La concentración de CO₂ y el calentamiento superan el límite seguro."],
  ["Entidades nuevas", "Entidades novedosas", true, "Cruzado (evaluación de 2022). Plásticos, pesticidas y otras sustancias sintéticas se liberan más rápido de lo que podemos evaluarlas."],
  ["Ozono", "Agotamiento del ozono estratosférico", false, "Dentro del límite. Se recupera gracias al Protocolo de Montreal (tema 6.4)."],
  ["Aerosoles", "Carga de aerosoles atmosféricos", false, "Dentro del límite a escala global, aunque hay contaminación grave en algunas regiones (tema 8.3)."],
  ["Acidificación", "Acidificación del océano", true, "Cruzado según la evaluación de 2025: el océano absorbe CO₂ y se vuelve más ácido, lo que daña corales y moluscos."],
  ["N y P", "Flujos biogeoquímicos (nitrógeno y fósforo)", true, "Cruzado desde la evaluación de 2015. El exceso de fertilizantes provoca eutrofización (tema 4.4)."],
  ["Agua dulce", "Cambio en el agua dulce", true, "Cruzado desde 2022, al incluir el «agua verde» (la humedad del suelo disponible para las plantas)."],
  ["Uso del suelo", "Cambio en el uso del suelo", true, "Cruzado desde 2015, sobre todo por la deforestación para la agricultura."],
  ["Biodiversidad", "Integridad de la biosfera", true, "Cruzado desde 2015. Las especies se extinguen mucho más rápido que el ritmo natural."],
];

const angulos = LIMITES.map((_, k) => -90 + k * 40);
let cuñas = "", pastillas = "";
LIMITES.forEach(([corto, largo, cruzado, info], k) => {
  const g = angulos[k];
  if (cruzado) {
    const [a1, a2] = [g - 13, g + 13];
    const p1 = pt(rTecho + 2, a1), p2 = pt(rTecho + 40, a1), p3 = pt(rTecho + 40, a2), p4 = pt(rTecho + 2, a2);
    cuñas += `<path class="surge" style="--d:${(0.6 + k * 0.06).toFixed(2)}s" d="M${p1}L${p2}A${rTecho + 40} ${rTecho + 40} 0 0 1 ${p3}L${p4}A${rTecho + 2} ${rTecho + 2} 0 0 0 ${p1}Z" fill="#DC2626" fill-opacity=".8"/>\n`;
  }
  const [x, y] = pt(rEtiq, g);
  const w = Math.max(96, corto.length * 9 + 28);
  const color = cruzado ? "#B91C1C" : "#15803D";
  pastillas += `<g class="surge" style="--d:${(0.8 + k * 0.06).toFixed(2)}s"><g data-titulo="${largo}" data-info="${info}">
  <rect class="marco" x="${(x - w / 2).toFixed(1)}" y="${(y - 16).toFixed(1)}" width="${w}" height="32" rx="16" fill="${color}" stroke="${color}" stroke-width="2"/>
  <text x="${x}" y="${(y + 5).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="800" fill="#FFFFFF">${corto}</text></g></g>\n`;
});

const [ta, tb] = [pt(130, 180), pt(130, 0)];
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 600">
<title>La economía rosquilla</title>
<desc>Un anillo verde (el espacio seguro y justo) entre dos límites: la base social, en el borde interior, y el techo ecológico, en el borde exterior. Alrededor están los nueve límites planetarios; siete aparecen en rojo, cruzados según la evaluación de 2025, y dos en verde, dentro del límite: ozono y aerosoles.</desc>
<defs><path id="r13-arco" d="M${ta}A130 130 0 0 1 ${tb}"/></defs>
${cuñas}
<g class="surge" style="--d:.1s"><g data-titulo="Techo ecológico (anillo exterior)" data-info="Basado en los **9 límites planetarios**. Si la economía lo sobrepasa, hay **sobrepaso ecológico** (cuñas rojas): degradamos los sistemas que sostienen la vida.">
  <circle class="marco" cx="${cx}" cy="${cy}" r="${rTecho + 14}" fill="none" stroke="#DC2626" stroke-width="3" stroke-dasharray="6 6"/>
  <circle cx="${cx}" cy="${cy}" r="${rTecho + 14}" fill="none" stroke="transparent" stroke-width="22"/></g></g>
<g class="surge" style="--d:.2s"><g data-titulo="Espacio seguro y justo" data-info="El anillo verde: aquí se cubren las necesidades de **todas** las personas sin sobrepasar los límites del planeta. Para llegar se necesita una economía **regenerativa** y **distributiva**.">
  <path class="marco" d="M${cx - rTecho} ${cy}a${rTecho} ${rTecho} 0 1 0 ${2 * rTecho} 0a${rTecho} ${rTecho} 0 1 0 ${-2 * rTecho} 0ZM${cx - rHueco} ${cy}a${rHueco} ${rHueco} 0 1 1 ${2 * rHueco} 0a${rHueco} ${rHueco} 0 1 1 ${-2 * rHueco} 0Z" fill="#15803D" fill-rule="evenodd" stroke="#15803D" stroke-width="2"/>
  <text font-size="16" font-weight="800" fill="#FFFFFF" letter-spacing="2"><textPath href="#r13-arco" startOffset="50%" text-anchor="middle">ESPACIO SEGURO Y JUSTO</textPath></text></g></g>
<g class="surge" style="--d:.3s"><g data-titulo="Base social y déficit social (el agujero)" data-info="El borde interior es la **base social**: 12 necesidades mínimas tomadas de los ODS (alimentación, salud, educación, ingresos y trabajo, paz y justicia, voz política, equidad social, igualdad de género, vivienda, redes, energía y agua). Quien vive en el **agujero** no las alcanza: es el **déficit social**.">
  <circle class="marco f-caja" cx="${cx}" cy="${cy}" r="${rHueco - 3}" stroke="#7C3AED" stroke-width="4"/>
  <text x="${cx}" y="${cy - 8}" text-anchor="middle" font-size="17" font-weight="800" class="t-fuerte">Base social</text>
  <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="14" font-weight="700" class="t-suave">12 necesidades</text>
  <text x="${cx}" y="${cy + 32}" text-anchor="middle" font-size="14" font-weight="700" class="t-suave">mínimas</text></g></g>
${pastillas}
<g font-size="14" font-weight="800">
  <rect x="150" y="566" width="22" height="16" rx="8" fill="#B91C1C"/><text x="180" y="579" class="t-fuerte">Límite cruzado (2025)</text>
  <rect x="380" y="566" width="22" height="16" rx="8" fill="#15803D"/><text x="410" y="579" class="t-fuerte">Dentro del límite</text>
</g>
</svg>
`;
writeFileSync(path.join(RAIZ, "diagramas", "1.3-rosquilla.svg"), svg);
console.log("diagramas/1.3-rosquilla.svg listo");
