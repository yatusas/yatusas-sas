// Separa el logo en piezas para la intro, sin redibujarlo: node herramientas/logo_piezas.mjs
// 1) Chrome dice dónde queda cada letra; 2) logo_piezas.py saca el contorno exacto de esa letra de la fuente original;
// 3) se compara píxel a píxel con el logo original.
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
const { chromium } = createRequire("D:/PROYECTOS CLAUDE/_herramientas/playwright/package.json")("playwright-core");
const R = path.dirname(path.dirname(fileURLToPath(import.meta.url))), ORIG = path.join(R, "logos", "logo_planeta_simbolo.svg"), SAL = path.join(R, "v2", "intro"), TMP = process.argv[2];
fs.mkdirSync(SAL, { recursive: true }); const svg = fs.readFileSync(ORIG, "utf8");
const nav = await chromium.launch({ channel: "chrome", headless: true }), p = await nav.newPage({ viewport: { width: 800, height: 800 } });
await p.setContent(`<body style="margin:0;background:#123">${svg}</body>`);
const letras = await p.$$eval("svg text", (L) => L.map((t) => { const s = getComputedStyle(t), o = []; for (let i = 0; i < t.getNumberOfChars(); i++) { const a = t.getStartPositionOfChar(i); o.push([t.textContent.trim()[i] ?? "", a.x, a.y, t.getRotationOfChar(i)]); } return { peso: +s.fontWeight, cuerpo: parseFloat(s.fontSize), color: s.fill, letras: o, texto: t.textContent.trim() }; }));
fs.writeFileSync(path.join(TMP, "letras.json"), JSON.stringify(letras));
const trazos = JSON.parse(execFileSync("D:/PROYECTOS CLAUDE/VIDEOS/.venv/Scripts/python.exe", ["-I", "-X", "utf8", path.join(R, "herramientas", "logo_piezas.py"), path.join(TMP, "letras.json")], { encoding: "utf8" }));
// arma el SVG con una <g data-p> por pieza, en el mismo orden de dibujo
const doc = await p.evaluate((trazos) => {
  const s = document.querySelector("svg"), NS = "http://www.w3.org/2000/svg"; let k = 0; const info = [];
  const envuelve = (e, tipo) => { const g = document.createElementNS(NS, "g"); g.setAttribute("data-p", tipo); e.replaceWith(g); g.append(e); return g; };
  [...s.querySelectorAll("text")].forEach((t) => { const T = trazos[k++], g = document.createElementNS(NS, "g"); T.d.forEach((d) => { const a = document.createElementNS(NS, "path"); a.setAttribute("d", d); a.setAttribute("fill", T.color); g.append(a); }); g.setAttribute("data-texto", T.texto); t.replaceWith(g); });
  for (const e of [...s.children]) { if (e.tagName === "defs") continue; info.push([e.tagName, e.getAttribute("transform") ?? "", e.getAttribute("r") ?? "", e.getAttribute("data-texto") ?? ""].join("|")); }
  s.querySelectorAll("#arco_arriba,#arco_abajo").forEach((e) => e.remove());
  return { html: s.outerHTML, info };
}, trazos);
console.log(doc.info.join("\n"));
fs.writeFileSync(path.join(SAL, "logo-trazos.svg"), doc.html);
// comparación
const foto = async (h) => { await p.setContent(`<body style="margin:0;background:#123">${h}</body>`); return (await p.screenshot()).toString("base64"); };
const a = await foto(svg), b = await foto(doc.html);
console.log("diferencia:", await p.evaluate(async ([a, b]) => { const lee = async (x) => { const i = new Image(); i.src = "data:image/png;base64," + x; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const g = c.getContext("2d"); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; }; const A = await lee(a), B = await lee(b); let n = 0, m = 0; for (let i = 0; i < A.length; i += 4) { const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])); if (d > 60) n++; m = Math.max(m, d); } return `${n} píxeles de 640000 con diferencia visible (máx. ${m})`; }, [a, b]));
await nav.close();
