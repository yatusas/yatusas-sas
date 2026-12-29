// Storyboard de la intro sobre la página de inicio real.
//   node herramientas/storyboard.mjs              → 5 fotogramas (computadora y celular) y la lámina storyboard.jpg
//   node herramientas/storyboard.mjs 4.4 5.2      → fotogramas sueltos
//   node herramientas/storyboard.mjs video <ffmpeg> → borrador en movimiento (7 s)
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url"; import { spawnSync } from "node:child_process";
const { chromium } = createRequire("D:/PROYECTOS CLAUDE/_herramientas/playwright/package.json")("playwright-core");
const R = path.dirname(path.dirname(fileURLToPath(import.meta.url))), SITIO = path.join(R, "sitio_v2"), SAL = path.join(R, "revision", "storyboard"); fs.mkdirSync(SAL, { recursive: true });
const TIPOS = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".webp": "image/webp", ".png": "image/png", ".woff": "font/woff" };
const srv = http.createServer((q, r) => { const f = path.join(SITIO, decodeURIComponent(q.url.split("?")[0])); if (!f.startsWith(SITIO) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": TIPOS[path.extname(f)] ?? "application/octet-stream" }); fs.createReadStream(f).pipe(r); }).listen(0, "127.0.0.1"); await new Promise((r) => srv.on("listening", r));
const nav = await chromium.launch({ channel: "chrome", headless: true }), logo = fs.readFileSync(path.join(R, "v2", "intro", "logo-trazos.svg"), "utf8"), args = process.argv.slice(2);
async function abre(w, h) {
  const p = await nav.newPage({ viewport: { width: w, height: h } }); p.on("pageerror", (e) => console.log("error", e.message)); await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await p.evaluate(() => document.fonts.ready);
  await p.addScriptTag({ path: path.join(R, "v2", "intro", "boceto.js") }); await p.evaluate((s) => { window.B = window.Boceto(s); }, logo); return p;
}
const ESC = [
  [1.1, "0 a 2 s", "Energía", "Fondo oscuro. Un río de partículas con los colores del logo cruza la pantalla."],
  [3.02, "2 a 3,5 s", "El sistema", "Las partículas forman 8 cajas unidas por flechas: almacenamientos y flujos. Son los 8 temas, en el color de su número en el logo."],
  [3.92, "3,5 a 4 s", "Destello", "El sistema se cierra en un círculo, estalla la luz y nace el centro del logo."],
  [4.72, "4 a 5,5 s", "El logo, pieza por pieza", "Llegan volando la casa, el conejo, los árboles, el panel solar… y cada letra cae en su lugar."],
  [6.25, "5,5 a 7 s", "Entra a Inicio", "El logo se encoge y vuela a su sitio en la cabecera mientras aparece la página."],
];
if (args[0] === "video") {
  const FPS = 24, N = FPS * 7 + 12, dir = fs.mkdtempSync(path.join(os.tmpdir(), "intro-")); let k = 0;
  await Promise.all([1, 2, 3].map(async () => { const p = await abre(1280, 720); while (k < N) { const i = k++; await p.evaluate((t) => window.B.cuadro(t), Math.min(7, i / FPS)); await p.screenshot({ path: path.join(dir, String(i).padStart(4, "0") + ".jpg"), type: "jpeg", quality: 90 }); } }));
  const sal = path.join(SAL, "borrador_intro.mp4"), f = spawnSync(args[1], ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(dir, "%04d.jpg"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-movflags", "+faststart", sal], { encoding: "utf8" });
  console.log(f.stderr || `video listo: ${N} cuadros · ${(fs.statSync(sal).size / 1048576).toFixed(1)} MB`);
} else {
  const T = args.map(Number), lista = T.length ? T : ESC.map((e) => e[0]);
  await Promise.all([[1440, 810, "pc"], [390, 844, "celular"]].map(async ([w, h, n]) => { const p = await abre(w, h); for (const [i, t] of lista.entries()) { await p.evaluate((t) => window.B.cuadro(t), t); await p.screenshot({ path: path.join(SAL, T.length ? `t${t}-${n}.jpg` : `${i + 1}-${n}.jpg`), type: "jpeg", quality: 88 }); } }));
  if (!T.length) {
    const im = (f) => `data:image/jpeg;base64,${fs.readFileSync(path.join(SAL, f)).toString("base64")}`, p = await nav.newPage({ viewport: { width: 1500, height: 900 } });
    await p.setContent(`<style>body{margin:0;padding:48px 56px;background:#fff;color:#15303b;font:21px/1.45 "Segoe UI",sans-serif}h1{font:600 38px/1.2 Georgia,serif;margin:0 0 30px}.e{display:grid;grid-template-columns:760px 197px 1fr;gap:28px;align-items:center;margin-bottom:30px}img{display:block;width:100%;border-radius:14px}h2{font:600 28px/1.25 Georgia,serif;margin:0 0 8px}p{margin:0}.t{color:#0b6b74;margin-bottom:4px}</style><h1>Intro YATUSAS: storyboard</h1>${ESC.map((e, i) => `<div class="e"><img src="${im(`${i + 1}-pc.jpg`)}"><img src="${im(`${i + 1}-celular.jpg`)}"><div><p class="t">${i + 1} · ${e[1]}</p><h2>${e[2]}</h2><p>${e[3]}</p></div></div>`).join("")}`);
    await p.screenshot({ path: path.join(SAL, "storyboard.jpg"), type: "jpeg", quality: 88, fullPage: true });
  }
  console.log("fotogramas listos", lista.join(" · "));
}
await nav.close(); srv.close();
