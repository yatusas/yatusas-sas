// Graba la intro tal como está en el sitio, cuadro por cuadro: node herramientas/grabar_intro.mjs <ffmpeg>
// Deja en revision/ intro.mp4, intro.gif (computadora) e intro-celular.jpg (12 momentos en celular)
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url"; import { spawnSync } from "node:child_process";
const { chromium } = createRequire("D:/PROYECTOS CLAUDE/_herramientas/playwright/package.json")("playwright-core");
const R = path.dirname(path.dirname(fileURLToPath(import.meta.url))), SITIO = path.join(R, "sitio_v2"), SAL = path.join(R, "revision"), T = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".webp": "image/webp", ".png": "image/png", ".woff": "font/woff" }; fs.mkdirSync(SAL, { recursive: true });
const srv = http.createServer((q, r) => { const f = path.join(SITIO, decodeURIComponent(q.url.split("?")[0])); if (!f.startsWith(SITIO) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": T[path.extname(f)] ?? "application/octet-stream" }); fs.createReadStream(f).pipe(r); }).listen(0, "127.0.0.1"); await new Promise((r) => srv.on("listening", r));
const nav = await chromium.launch({ channel: "chrome", headless: true }), dir = fs.mkdtempSync(path.join(os.tmpdir(), "intro-")), ff = (a) => { const f = spawnSync(process.argv[2], ["-y", "-loglevel", "error", ...a], { encoding: "utf8" }); if (f.stderr) console.log(f.stderr); };
async function graba(w, h, fps, tag) {
  const p = await nav.newPage({ viewport: { width: w, height: h }, reducedMotion: "no-preference" }); p.on("pageerror", (e) => console.log("ERROR", e.message));
  await p.addInitScript(() => { performance.now = () => 0; let Q = [], t = 1000; window.requestAnimationFrame = (f) => Q.push(f); window.paso = (ms) => { t += ms; const L = Q; Q = []; L.forEach((f) => f(t)); }; }); // el reloj lo mueve la grabación
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); await p.evaluate(() => window.paso(0)); const N = Math.round(fps * 7.6), sub = Math.ceil(60 / fps);
  for (let i = 0; i < N; i++) { await p.evaluate(([s, m]) => { for (let j = 0; j < s; j++) window.paso(m); }, [sub, 1000 / fps / sub]); await p.screenshot({ path: path.join(dir, tag + String(i).padStart(4, "0") + ".jpg"), type: "jpeg", quality: 90 }); }
  await p.close();
}
await Promise.all([graba(1280, 720, 20, "a"), graba(390, 844, 2.5, "c")]); await nav.close(); srv.close();
ff(["-framerate", "20", "-i", path.join(dir, "a%04d.jpg"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-movflags", "+faststart", path.join(SAL, "intro.mp4")]);
ff(["-framerate", "20", "-i", path.join(dir, "a%04d.jpg"), "-vf", "fps=10,scale=640:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer:bayer_scale=4", path.join(SAL, "intro.gif")]);
ff(["-framerate", "1", "-start_number", "1", "-i", path.join(dir, "c%04d.jpg"), "-vf", "scale=260:-1,tile=9x2:padding=6", "-frames:v", "1", path.join(SAL, "intro-celular.jpg")]);
ff(["-i", path.join(SAL, "intro.mp4"), "-vf", "fps=2.5,scale=420:-1,tile=4x5", "-frames:v", "1", path.join(SAL, "intro-momentos.jpg")]);
console.log(fs.readdirSync(SAL).filter((f) => f.startsWith("intro")).map((f) => `${f} ${(fs.statSync(path.join(SAL, f)).size / 1048576).toFixed(1)} MB`).join(" · "));
