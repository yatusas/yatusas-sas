// Prueba automática del sitio v2. Uso: node herramientas/probar_v2.mjs
// Sirve el sitio con una CSP estricta y lo recorre con el Chrome instalado, sin ventana.
import http from "node:http"; import fs from "node:fs"; import path from "node:path";
import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? "D:/PROYECTOS CLAUDE/_herramientas/playwright/package.json")("playwright-core");
const RAIZ = path.dirname(path.dirname(fileURLToPath(import.meta.url))), SITIO = path.join(RAIZ, "sitio_v2"), CAP = path.join(RAIZ, "capturas_v2");
fs.mkdirSync(CAP, { recursive: true });
const J = (...f) => JSON.parse(fs.readFileSync(path.join(RAIZ, ...f), "utf8").replace(/^\uFEFF/, "")), MIS = fs.readdirSync(path.join(RAIZ, "v2/misiones")).map((f) => f.replace(".json", ""));
const TIPOS = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".webp": "image/webp", ".mp4": "video/mp4", ".png": "image/png", ".woff": "font/woff" };
const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; media-src 'self'; font-src 'self'; connect-src 'self'; frame-src https://www.youtube-nocookie.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
const srv = http.createServer((q, r) => {
  const f = path.join(SITIO, decodeURIComponent(q.url.split("?")[0]));
  if (!f.startsWith(SITIO) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  const cab = { "Content-Type": TIPOS[path.extname(f)] ?? "application/octet-stream", "Content-Security-Policy": CSP, "X-Content-Type-Options": "nosniff" }, tam = fs.statSync(f).size, ran = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range ?? "");
  if (ran) { const a = +ran[1], b = ran[2] ? Math.min(+ran[2], tam - 1) : tam - 1; r.writeHead(206, { ...cab, "Accept-Ranges": "bytes", "Content-Range": `bytes ${a}-${b}/${tam}`, "Content-Length": b - a + 1 }); return fs.createReadStream(f, { start: a, end: b }).pipe(r); }
  r.writeHead(200, cab); fs.createReadStream(f).pipe(r);
}).listen(0, "127.0.0.1");
await new Promise((r) => srv.on("listening", r));
const B = `http://127.0.0.1:${srv.address().port}/`, t0 = Date.now(), fallos = [], notas = [];
const mal = (m) => fallos.push(m), dice = (ok, m) => (ok ? notas.push("✓ " + m) : mal(m));
const nav = await chromium.launch({ ...(process.env.NAVEGADOR ? { executablePath: process.env.NAVEGADOR } : { channel: "chrome" }), headless: true, args: ["--no-proxy-server", ...(/^[wc]\d/.test(process.argv[2] ?? "") ? [] : ["--disable-gpu-vsync", "--disable-frame-rate-limit"])] });
async function abrir(w, h, extra = {}, conDemo = false, conIntro = false) {
  const c = await nav.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", ...extra }), p = await c.newPage();
  if (!conDemo) await c.addInitScript((L) => localStorage.setItem("yts2-demo", L), JSON.stringify(MIS)); // la demo que se abre sola tiene su propia prueba
  if (!conIntro) await c.addInitScript(() => { try { sessionStorage.setItem("yts2-intro", "1"); } catch { /* marcos ajenos */ } }); // la intro tiene su propia prueba
  p.setDefaultTimeout(20000);
  p.on("console", (m) => { if (m.type() === "error" || /Content Security/.test(m.text())) mal(`${w} consola: ${m.text().slice(0, 200)}`); });
  p.on("pageerror", (e) => mal(`${w} error: ${e.message}`)); p.on("response", (r) => { if (r.status() >= 400) mal(`${w} ${r.status()} ${r.url()}`); });
  return p;
}
// revisa la vista actual: desbordes, títulos cortados, negritas fuera de títulos y contraste
const REVISA = () => {
  const o = [], W = document.documentElement.clientWidth, vis = (e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  if (document.documentElement.scrollWidth > W) o.push("desborde horizontal " + document.documentElement.scrollWidth);
  const lum = (c) => { const v = c.map((x) => ((x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const rgb = (s) => (s.match(/[\d.]+/g) ?? []).map(Number);
  const tw = document.createTreeWalker(document.body, 1, (n) => (n.hidden || n.matches("script,svg,dialog:not([open]),.oculto,.saltar") ? 2 : 1));
  for (let e; (e = tw.nextNode()); ) {
    const s = getComputedStyle(e), txt = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
    if (!txt || !vis(e) || e.closest(".oculto,svg,.saltar,script")) continue;
    const r = e.getBoundingClientRect(), id = `${e.tagName}.${e.className} «${e.textContent.trim().slice(0, 30)}»`;
    if (!r.width || s.clipPath !== "none") continue;
    const enScroll = e.closest(".riel,.diagrama-marco,.panel,.mochila");
    if (!enScroll && (r.right > W + 1 || r.left < -1)) o.push("fuera de pantalla " + id);
    if (/^H\d$/.test(e.tagName) || /-tit|carta-/.test(e.className)) if (e.scrollWidth > e.clientWidth + 1 || s.textOverflow === "ellipsis") o.push("título cortado " + id);
    // ninguna palabra de un título debe quedar partida en dos renglones
    if (/^H\d$/.test(e.tagName) || /-tit/.test(e.className)) for (const n of e.childNodes) if (n.nodeType === 3) for (const m of n.data.matchAll(/[^\s\-–—/]{5,}/g)) { const g = document.createRange(); g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length); if (new Set([...g.getClientRects()].map((q) => Math.round(q.top))).size > 1) o.push(`palabra partida «${m[0]}» en ${id}`); }
    if (+s.fontWeight >= 600 && !s.fontFamily.includes("TitulosYT")) o.push("negrita en texto " + id);
    const it = e.closest("button,summary,input"); if (it && !it.matches(".termino")) { const q = it.getBoundingClientRect(); if (q.width < 24 || q.height < 24) o.push("objetivo táctil menor de 24 px " + id); }
    if (e.closest(":disabled")) continue;
    let b = e, f = null; while (b) { const g = getComputedStyle(b), c = rgb(g.backgroundColor); if (g.backgroundImage !== "none") { f = null; break; } if (c.length === 3 || c[3] === 1) { f = c; break; } b = b.parentElement; if (!b) f = [255, 255, 255]; }
    if (f) { const [x, y] = [lum(rgb(s.color)), lum(f)].sort((m, n) => n - m), k = (x + 0.05) / (y + 0.05); if (k < 4.5 && !(parseFloat(s.fontSize) >= 24 && k >= 3)) o.push(`contraste ${k.toFixed(2)} ${id}`); }
  }
  return [...new Set(o)];
};
const revisa = async (p, donde) => { for (const x of await p.evaluate(REVISA)) mal(`${donde}: ${x}`); };
// espera a que se pinten las fotos que se ven (las diferidas fuera de la vista no se cargan)
const listas = (p) => p.waitForFunction(() => [...document.images].every((i) => { const b = i.getBoundingClientRect(); return !i.offsetParent || b.top >= innerHeight || b.bottom <= 0 || b.left >= innerWidth || b.right <= 0 || (i.complete && i.naturalWidth); })).then(() => p.evaluate(() => Promise.all([...document.images].filter((i) => i.complete && i.naturalWidth && i.offsetParent).map((i) => i.decode()))));
const cap = async (p, n, op = {}) => { await listas(p); const f = () => p.screenshot({ path: path.join(CAP, n + ".jpg"), type: "jpeg", quality: 78, ...op }); return f().catch((e) => { if (!/Timeout/.test(e.message)) throw e; return f(); }); }; // con la computadora cargada la foto puede tardar: un segundo intento

// 1 · todas las páginas y todas las pantallas de la misión en los 5 anchos
async function anchos(w, h, parte = 0) { // parte 1: páginas y tema 1; parte 2: los demás temas; 0: todo
  const p = await abrir(w, h); let n = 0;
  if (parte < 2) for (const u of fs.readdirSync(SITIO).filter((f) => f.endsWith(".html") && !f.startsWith("mision"))) { await p.goto(B + u); await p.evaluate(() => document.fonts.ready); await revisa(p, `${w} ${u}`); n++; if (u === "index.html") await cap(p, `inicio-${w}`); if (u === "tema-1.html" && (w === 390 || w === 1440)) await cap(p, `tema-${w}`); }
  for (const m of MIS.filter((m) => !parte || (parte < 3 ? (parte === 1) === m.startsWith("1.") && m < "3" : m[0] === String(parte)))) {
    await p.goto(`${B}mision-${m.replace(".", "-")}.html`); const ids = await p.$$eval(".pantalla", (x) => x.map((e) => e.id));
    // todas las pantallas en un solo viaje al navegador; las capturas van después
    const res = await p.evaluate(`(async (ids) => { const REVISA = ${REVISA}, cuadro = () => new Promise(requestAnimationFrame), o = [];
      for (const id of ids) { location.hash = id; do await cuadro(); while (document.getElementById(id).hidden); await cuadro(); o.push([id, scrollY, REVISA()]); } return o; })(${JSON.stringify(ids)})`);
    for (const [id, y, l] of res) { n++; if (y) mal(`${w} ${m}#${id}: no empieza arriba`); for (const t of l) mal(`${w} ${m}#${id}: ${t}`); }
    if (res.length !== ids.length) mal(`${w} ${m}: revisadas ${res.length} de ${ids.length} pantallas`);
    if (w === 390 || w === 1440) for (const id of ids.filter((k) => ["intro", "juego"].includes(k) || CAPS.includes(`${m}#${k}`))) { await p.evaluate((k) => { location.hash = k; }, id); await p.locator("#" + id).waitFor(); await cap(p, `${m}-${id.slice(0, 12)}-${w}`); }
  }
  await p.context().close(); return n;
}
// 2 · recorrido completo: jugar arrastrando, tocar, teclado, quiz, recompensa
const CAPS = ["1.1#d-1-1-sva", "1.1#t-1-1-10-el-desarrollo-del-movimiento-ambientalista", "1.3#t-1-3-6-desarrollo-sostenible", "1.3#d-1-3-modelos", "1.3#reto-5",
  "2.1#caso", "2.1#caso2", "2.1#d-2-1-curvas", "2.1#d-2-1-niveles", "2.2#caso2", "2.2#d-2-2-flujo", "2.3#d-2-3-carbono", "2.4#d-2-4-tricelular", "2.5#caso2", "2.5#d-2-5-cometa"];
const LUGAR = "biomasa hojarasca nutrientes fotosintesis respiracion lluvia caida descomposicion absorcion lixiviacion".split(" ");
// responde bien todas las preguntas, vengan en el orden que vengan
async function respondeQuiz(p, Q) { for (let i = 0; i < Q.length; i++) { const t = await p.locator("[data-quiz] h3").first().textContent(), limpia = (s) => s.replace(/\*/g, '').replace(/\s+/g, ' ').trim(), q = Q.find((x) => limpia(x.pregunta) === limpia(t)); if (!q) throw new Error('pregunta desconocida: ' + t); await p.locator("[data-quiz] .opcion").nth(q.correcta).click(); await p.locator("[data-quiz] .boton").last().click(); } }
// demo de los juegos: se abre sola la primera vez, cada paso señala algo visible sin taparlo y se puede cerrar
async function demos(w, h, lista = MIS, foto = false) {
  const p = await abrir(w, h, w < 700 ? { hasTouch: true, isMobile: true } : {}, true); let n = 0;
  for (const m of lista) {
    await p.goto(`${B}mision-${m.replace(".", "-")}.html#juego`); await p.locator("dialog.demo[open]").waitFor();
    for (let k = 1, fin = false; !fin; k++) {
      n++; const x = await p.evaluate(() => { const g = document.querySelector(".demo-globo").getBoundingClientRect(), W = innerWidth, H = innerHeight, b = document.querySelector(".demo-borde").getBBox(), fl = document.querySelector(".demo-flecha").getAttribute("d"), q = document.createElementNS("http://www.w3.org/2000/svg", "path"); q.setAttribute("d", document.querySelector(".demo-borde").getAttribute("d").split("z")[0] + "z"); document.querySelector(".demo-velo").append(q); const a = q.getBBox(); q.remove(); const ox = Math.min(g.right, a.x + a.width) - Math.max(g.left, a.x), oy = Math.min(g.bottom, a.y + a.height) - Math.max(g.top, a.y); return { fuera: g.left < 0 || g.top < 0 || g.right > W + 1 || g.bottom > H + 1, tapa: ox > 0 && oy > 0 ? Math.round(ox * oy / (a.width * a.height) * 100) : 0, flecha: !!fl, vacio: b.width < 20 || b.height < 14, ultimo: /jugar/.test(document.querySelector(".demo-globo .boton").textContent), t: document.querySelector(".demo-texto").textContent.slice(0, 40) }; });
      if (x.fuera) mal(`${w} demo ${m} paso ${k}: el globo se sale`); if (x.tapa > 0 || !x.flecha) mal(`${w} demo ${m} paso ${k}: tapa ${x.tapa} % de lo que señala, flecha ${x.flecha} «${x.t}»`); if (x.vacio) mal(`${w} demo ${m} paso ${k}: no se ve lo señalado`);
      if (foto) await cap(p, `demo-${m}-${k}-${w}`); await revisa(p, `${w} demo ${m} paso ${k}`); fin = x.ultimo; await p.locator(".demo-globo .boton").first().click();
    }
    if (await p.locator("dialog.demo[open]").count()) mal(`${w} demo ${m}: no se cierra`);
  }
  await p.reload(); await p.waitForTimeout(1100); dice(!(await p.locator("dialog.demo[open]").count()), `demo a ${w} px: solo se abre sola la primera vez`);
  await p.locator("[data-juego] .demo-ver").click(); await p.locator("dialog.demo[open]").waitFor(); await p.keyboard.press("Escape"); dice(!(await p.locator("dialog.demo[open]").count()) && (await p.evaluate(() => document.activeElement.className)) === "demo-ver", `demo a ${w} px: se repite con el botón, Escape la cierra y el foco vuelve`);
  for (const id of ["#reto-1", "#reto-2", "#reto-3"]) { await p.goto(`${B}mision-1-2.html${id}`); const b = p.locator(`${id} .demo-ver`); await b.click(); while (await p.locator("dialog.demo[open]").count()) { n++; await revisa(p, `${w} demo ${id}`); if (foto) await cap(p, `demo${id.slice(1)}-${await p.locator("dialog.demo[open]").getAttribute("data-paso")}-${w}`); await p.locator(".demo-globo .boton").first().click(); } }
  await p.context().close(); return n;
}
// portadas 3D: la animación calza con su imagen, avanza, se repite, solo corre a la vista, se puede detener y respeta «menos movimiento»
async function animaciones(w, h) {
  const p = await abrir(w, h, { reducedMotion: "no-preference" }), est = () => p.evaluate(() => [...document.querySelectorAll("video.vivo")].map((v) => { const a = v.getBoundingClientRect(), b = v.previousElementSibling.getBoundingClientRect(), W = innerWidth, x = Math.max(0, Math.min(a.right, W) - Math.max(a.left, 0)) / a.width, y = Math.max(0, Math.min(a.bottom, innerHeight) - Math.max(a.top, 0)) / a.height; return { n: v.dataset.src, ve: x * y, corre: !v.paused && v.readyState > 2, t: v.currentTime, dur: v.duration, op: +getComputedStyle(v).opacity, calza: Math.abs(a.width - b.width) + Math.abs(a.height - b.height) + Math.abs(a.left - b.left) + Math.abs(a.top - b.top), ra: v.videoWidth / v.videoHeight, ri: v.previousElementSibling.naturalWidth / v.previousElementSibling.naturalHeight, mudo: v.muted && !v.controls }; }));
  await p.goto(B + "index.html"); if ((await est()).length !== 8) mal(`${w}: hay ${(await est()).length} portadas animadas de 8`);
  await p.locator(".riel").scrollIntoViewIfNeeded(); await p.locator(".riel").evaluate((r) => { r.style.scrollBehavior = "auto"; r.scrollIntoView({ block: "center" }); });
  const vistas = new Set();
  for (let i = 0; i < 8; i++) {
    await p.locator(".riel li").nth(i).evaluate((l) => l.scrollIntoView({ inline: "center", block: "center" })); await p.waitForTimeout(1500);
    for (const x of await est()) { if (x.ve > .6 && !x.corre) mal(`${w}: ${x.n} se ve y no se mueve`); if (x.ve < .3 && x.corre) mal(`${w}: ${x.n} corre sin verse`); if (x.corre && x.ve > .6) { vistas.add(x.n); if (x.op < .99) mal(`${w}: ${x.n} no se muestra`); if (x.calza > 2) mal(`${w}: ${x.n} no calza con su imagen (${x.calza})`); if (Math.abs(x.ra - x.ri) > .02) mal(`${w}: ${x.n} proporción`); if (!x.mudo) mal(`${w}: ${x.n} con sonido o controles`); } }
  }
  dice(vistas.size === 8, `${w}: se mueven ${vistas.size} portadas de 8 en el carrusel`);
  const bt = p.locator(".carrusel [data-quieto]"); await bt.scrollIntoViewIfNeeded(); await bt.click(); await p.waitForTimeout(300); dice(!(await est()).some((x) => x.corre) && (await bt.getAttribute("aria-label")) === "Mover las animaciones", `${w}: el botón detiene las animaciones`);
  await p.goto(B + "tema-4.html"); await p.waitForTimeout(700); dice(!(await est())[0].corre, `${w}: siguen detenidas al cambiar de página`); await p.locator("[data-quieto]").click();
  for (let n = 1; n < 9; n++) {
    await p.goto(`${B}tema-${n}.html`); await p.locator("video.vivo.va").waitFor(); await p.waitForTimeout(600); const [a] = await est(); await p.waitForTimeout(700); const [b] = await est(); if (!b.corre || a.t === b.t || b.calza > 2) mal(`${w} tema ${n}: la portada no avanza o no calza`); if (Math.abs(b.dur - (n === 1 ? 15 : 5)) > .15) mal(`${w} tema ${n}: dura ${b.dur}`);
    await p.locator("video.vivo").evaluate((v) => { v.currentTime = v.duration - .3; }); await p.waitForTimeout(1100); const [c] = await est(); if (!c.corre || c.t > 2) mal(`${w} tema ${n}: no se repite (${c.t})`); await revisa(p, `${w} tema-${n}`); await cap(p, `anim-tema-${n}-${w}`);
  }
  await p.context().close();
  const q = await abrir(w, h), ped = []; q.on("request", (r) => { if (/\.mp4/.test(r.url())) ped.push(r.url()); }); for (const u of ["index", "tema-1", "tema-5"]) { await q.goto(`${B}${u}.html`); await q.waitForTimeout(500); if (await q.locator("[data-quieto]").isVisible()) mal(`${w} ${u}: botón de más`); } dice(!ped.length, `${w}: con «menos movimiento» no se baja ningún video`); await q.context().close(); return 8;
}
// portadas: la imagen entera, con su proporción real, y video solo en el inicio y en los temas
async function portadas(w, h) {
  const p = await abrir(w, h, { reducedMotion: "no-preference" }); let n = 0;
  for (const u of ["index", ...[1, 2, 3, 4, 5, 6, 7, 8].map((i) => "tema-" + i), ...MIS.map((m) => "mision-" + m.replace(".", "-")), ...[1, 2, 3, 4, 5, 6, 7, 8].map((i) => "desafio-" + i)]) {
    await p.goto(`${B}${u}.html`); n++;
    for (const x of await p.evaluate(async () => { const L = [...document.querySelectorAll(".carta img,.tema-cab img,.portada-mision img")], o = []; if (!L.length) o.push("sin portada"); if (document.querySelector("main video:not(.vivo)") || (document.querySelector("main video") && !document.querySelector(".p-inicio,.p-tema"))) o.push("hay video"); for (const i of L) { i.loading = "eager"; await i.decode(); const s = getComputedStyle(i), m = i.parentElement.getBoundingClientRect(), b = i.getBoundingClientRect(); if (s.objectFit !== "contain" && Math.abs(b.width / b.height - i.naturalWidth / i.naturalHeight) > .03) o.push("recortada"); if (b.width > m.width + 1 || b.height > m.height + 1) o.push("tapada por el marco"); if (b.width < 200) o.push("muy chica"); if (s.transform !== "none" || i.getAnimations().length || i.parentElement.getAnimations().length) o.push("con movimiento"); } return o; })) mal(`${w} ${u}: portada ${x}`);
    if (/^(index|tema-.|mision-3-1|desafio-2)$/.test(u)) { await p.waitForTimeout(400); await revisa(p, `${w} ${u}`); await cap(p, `portada-${u}-${w}`); }
  }
  if (w > 1000) { await p.goto(B + "index.html"); await p.locator(".riel").screenshot({ path: path.join(CAP, `riel-${w}-a.jpg`), type: "jpeg", quality: 80 }); await p.locator(".riel").evaluate((r) => { r.style.scrollBehavior = "auto"; r.scrollLeft = r.scrollWidth; }); await p.waitForTimeout(500); await p.locator(".riel").screenshot({ path: path.join(CAP, `riel-${w}-b.jpg`), type: "jpeg", quality: 80 }); }
  await p.context().close(); notas.push(`✓ ${n} portadas completas y fijas a ${w} px`); return n;
}
async function jugar(w, h, modo) {
  const p = await abrir(w, h, modo === "tactil" ? { hasTouch: true, isMobile: true } : {}); await p.goto(B + "mision-1-2.html#juego");
  if (modo === "arrastre") { // primero un error a propósito
    const a = await p.locator('[data-pieza="biomasa"]').boundingBox(), b = await p.locator(".c-hojarasca").boundingBox();
    await p.mouse.move(a.x + 20, a.y + 20); await p.mouse.down(); await p.mouse.move(b.x + 30, b.y + 30, { steps: 5 }); await p.mouse.up();
    dice((await p.locator(".tb-aviso").textContent()).includes("no va ahí"), "arrastre a un lugar equivocado da una pista");
  }
  for (let v = 0; v < LUGAR.length; v++) { const k = await p.locator(".bandeja .ficha").first().getAttribute("data-pieza");
    const f = p.locator(`[data-pieza="${k}"]`), c = p.locator(`.c-${k}`);
    if (modo === "teclado") { await f.focus(); await p.keyboard.press("Enter"); await c.focus(); await p.keyboard.press("Enter"); }
    else if (modo === "tactil") { await f.tap(); await c.tap(); }
    else { await f.scrollIntoViewIfNeeded(); const a = await f.boundingBox(), b = await c.boundingBox(); await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 }); await p.mouse.up(); }
    if (!(await c.evaluate((e) => e.classList.contains("puesta")))) mal(`${modo} ${w}: ${k} no encajó`);
  }
  await p.waitForTimeout(100); if (!(await p.evaluate(() => { const b = document.querySelector(".pasos").getBoundingClientRect(); return b.top >= 0 && b.bottom < innerHeight; }))) mal(`${w} la barra de pasos no se ve`); await revisa(p, `${w} juego completo`);
  const choque = await p.evaluate(() => { const r = [...document.querySelectorAll(".casilla")].map((e) => [e.textContent, e.getBoundingClientRect()]), o = []; const t = document.querySelector(".tablero").getBoundingClientRect(); r.forEach(([a, x], i) => { if (x.right > t.right + 2 || x.left < t.left - 2) o.push(a + " sale del tablero"); r.slice(i + 1).forEach(([b, y]) => { if (x.left < y.right && y.left < x.right && x.top < y.bottom && y.top < x.bottom) o.push(a + "/" + b); }); }); return o; });
  if (choque.length) mal(`${w} etiquetas encimadas: ${choque.join(", ")}`);
  await cap(p, `juego-completo-${w}`);
  dice(/\+(95|100) XP/.test(await p.locator(".juego-lado > h3").textContent()), `minijuego completo por ${modo} a ${w} px`);
  await p.getByRole("button", { name: "Ver el bosque completo" }).click(); await revisa(p, `${w} fin de juego`);
  await p.locator(".juego-fin [data-titulo]").first().click(); dice((await p.locator(".juego-fin .diagrama-info").textContent()).length > 50, "el diagrama completo se puede tocar");
  // quiz: el primero se pierde a propósito en modo teclado
  const quiz = JSON.parse(fs.readFileSync(path.join(RAIZ, "quiz", "1.2.json"), "utf8")); await p.locator('[data-paso-ir="4"]').click();
  if (modo === "teclado") {
    for (let i = 0; i < 3; i++) { await p.locator("[data-quiz] .opcion").nth((quiz[i].correcta + 1) % 4).click(); if (!i) await cap(p, `quiz-error-${w}`); await p.locator("[data-quiz] .boton").last().click(); }
    dice((await p.locator(".quiz-fin h3").textContent()).includes("Se acabaron tus 3 intentos") && (await p.locator("[data-quiz] .boton").count()) === 1, "quiz: con 3 errores se acaban los intentos y la única salida es volver al inicio"); await revisa(p, "quiz perdido"); await cap(p, `quiz-sin-intentos-${w}`);
    await p.getByRole("button", { name: "Volver al inicio de la misión" }).click(); dice(await p.locator("#intro").isVisible(), "quiz: sin intentos regresa al inicio de la misión"); await p.locator('[data-paso-ir="4"]').click();
    dice((await p.locator("[data-quiz]").textContent()).includes("Pregunta 1 de") && (await p.locator("[data-quiz]").textContent()).includes("Te quedan 3 intentos"), "quiz: empieza de nuevo desde la pregunta 1 con 3 intentos");
  }
  await respondeQuiz(p, quiz);
  await p.getByRole("button", { name: "Ver mi recompensa" }).click(); dice((await p.locator("[data-premio] h2").textContent()).includes("Arquitecto de sistemas"), `quiz e insignia a ${w} px`); await p.waitForTimeout(100); await revisa(p, `${w} recompensa`); await cap(p, `recompensa-${w}`);
  const xp1 = await p.locator("[data-xp]").textContent(); await p.locator('[data-paso-ir="4"]').click(); await p.getByRole("button", { name: "Repetir el quiz" }).click(); await respondeQuiz(p, quiz);
  dice(xp1 === (await p.locator("[data-xp]").textContent()), "repetir el quiz no infla el XP");
  await p.goto(B + "index.html"); dice((await p.locator("[data-continuar]").textContent()).includes("Continuar"), "el inicio ofrece continuar"); await p.context().close();
}
// 3 · retos, búsqueda, carrusel, teclado
async function resto() {
  const p = await abrir(1440, 900), M = JSON.parse(fs.readFileSync(path.join(RAIZ, "v2/misiones/1.2.json"), "utf8")); await p.goto(B + "index.html");
  const cartas = await p.$$eval(".riel li", (l) => { const r = document.querySelector(".riel").getBoundingClientRect(), x0 = l[0].getBoundingClientRect().left, fin = x0 + 1200; return l.map((e) => { const b = e.getBoundingClientRect(); return Math.max(0, Math.min(b.right, fin) - Math.max(b.left, x0)) / b.width; }); });
  dice(cartas[0] === 1 && cartas[1] === 1 && Math.abs(cartas[2] - 0.5) < 0.03, `carrusel a 1440: ${cartas.slice(0, 4).map((x) => x.toFixed(2)).join(" / ")} tarjetas visibles`);
  await p.locator('[data-car="1"]').click(); dice(await p.waitForFunction(() => document.querySelector("[data-car-pos]").textContent === "Tema 2 de 8", null, { timeout: 1000 }).then(() => true, () => false), "flecha del carrusel");
  const r = await p.locator(".riel").boundingBox(); await p.mouse.move(900, r.y + 100); await p.mouse.down(); await p.mouse.move(300, r.y + 100, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(400); dice(p.url().endsWith("index.html") && (await p.$eval(".riel", (e) => e.scrollLeft)) > 700, "arrastrar el carrusel lo mueve y no abre la tarjeta");
  await p.locator(".riel a").nth(3).focus(); await p.keyboard.press("ArrowRight"); dice((await p.evaluate(() => document.activeElement.getAttribute("href"))) === "tema-5.html", "carrusel con teclado");
  await p.locator(".num").nth(5).hover(); await p.waitForTimeout(50); await cap(p, "hover-numero"); await p.locator(".num").nth(5).click(); dice(p.url().endsWith("tema-6.html"), "el número 6 lleva al tema 6");
  await p.goto(B + "index.html"); await p.locator(".riel a").first().hover(); await p.waitForTimeout(50); await cap(p, "hover-tarjeta");
  dice((await p.locator('input[type="search"]').count()) === 0, "la cabecera ya no lleva búsqueda"); await p.goto(B + "glosario.html"); await p.locator("#q").fill("inflexion"); await cap(p, "busqueda"); dice((await p.locator("[data-temas]:visible").count()) === 1, "el buscador del glosario encuentra sin tildes"); await revisa(p, "búsqueda");
  await p.locator("#q").fill("<img src=x onerror=alert(1)>"); dice((await p.locator("main img").count()) === 0 && (await p.locator("[data-glo-cuenta]").textContent()).includes("no aparece en ningún tema"), "la búsqueda no inserta código escrito por el usuario");
  dice((await p.locator('input[type="search"]').count()) === 1, "una sola barra de búsqueda");
  let i = 0; for (const [k, R] of [...Object.entries(M.retos), ...Object.entries(M.retosBloque ?? {})]) { i++; await p.goto(`${B}mision-1-2.html#reto-${i}`); const c = p.locator(`#reto-${i}`);
    await resuelve(p, c, R, true);
    if (!(await c.locator(".resultado.bien").count())) mal(`reto ${k} no se completó`); await revisa(p, `reto ${i} resuelto`); }
  dice((await p.locator("[data-xp]").textContent()).includes(`${i * 10} XP`), `${i} retos resueltos: ${await p.locator("[data-xp]").textContent()}`);
  const memo = JSON.parse(fs.readFileSync(path.join(RAIZ, "flashcards", "1.2.json"), "utf8").replace(/^\uFEFF/, "")); await p.goto(B + "mision-1-2.html#tarjetas"); for (let k = 0; k <= memo.length; k++) { await p.locator(".naipe").click(); if (!k) { await revisa(p, "tarjeta girada"); await cap(p, "memoria"); } await p.locator("#tarjetas").getByRole("button", { name: k ? "La sabía" : "Repasar después" }).click(); }
  dice((await p.locator("#tarjetas .resultado").textContent()).includes("12 tarjetas"), "tarjetas de memoria: 12 vistas y una repetida"); await revisa(p, "fin de tarjetas");
  await p.goto(B + "mision-1-2.html#resumen"); await p.locator("#resumen .termino").first().click(); dice(await p.locator(".globo").isVisible(), "tocar un término muestra su definición"); await revisa(p, "globo"); await cap(p, "termino"); await p.keyboard.press("Escape"); await p.keyboard.press("ArrowRight"); dice(await p.locator("#video").isVisible(), "después del resumen viene el video"); await p.keyboard.press("ArrowRight"); dice(await p.locator("#t-1-2-1-1-2-2-sistemas-y-enfoque-sistemico").isVisible(), "la flecha del teclado pasa de tarjeta");
  await p.locator("[data-mochila]").click(); await revisa(p, "glosario"); await p.keyboard.press("Escape"); dice(!(await p.locator(".mochila").isVisible()), "el glosario se cierra con Escape");
  await p.context().close();
}
async function quieto() { // el cursor en el borde inferior de un botón no lo hace temblar
  const p = await abrir(1440, 900);
  const quietos = []; for (const [u, sels] of [["index.html", [".num", ".riel a"]], ["mision-2-4.html#juego", [".bioma-rejilla .boton", ".pasos button"]], ["mision-2-1.html#juego", [".zona"]], ["mision-1-2.html#reto-1", ["#reto-1 .opcion"]], ["mision-1-2.html#tarjetas", [".naipe"]], ["mision-1-1.html#juego", [".carta-juego", ".cesto"]]]) { await p.goto(B + u); for (const s of sels) { const e = p.locator(s).first(); await e.scrollIntoViewIfNeeded(); await p.mouse.move(2, 2); await p.waitForTimeout(50); const b = await e.boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height - 1); await p.waitForTimeout(60); const v = await e.evaluate(async (x) => { const o = new Set(); for (let i = 0; i < 15; i++) { await new Promise(requestAnimationFrame); o.add(Math.round(x.getBoundingClientRect().bottom * 2)); } return o.size; }); if (v > 1) quietos.push(s); } }
  dice(!quietos.length, "nada tiembla con el cursor en el borde" + (quietos.length ? " → " + quietos.join(", ") : ""));
  // tabulador: el foco siempre se ve y no queda tapado
  await p.goto(B + "index.html"); let tapados = 0; for (let k = 0; k < 40; k++) { await p.keyboard.press("Tab"); if (await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return false; const s = getComputedStyle(e); return s.outlineStyle === "none" && s.boxShadow === "none"; })) tapados++; } dice(!tapados, "el foco del teclado siempre se ve (40 tabulaciones)");
  await p.context().close();
}
async function foco(w, h) { // WCAG 2.4.11: el elemento con foco no queda tapado por las barras fijas
  const p = await abrir(w, h), ocultos = []; { for (const id of ["t-1-2-3-diagramas-de-sistemas", "reto-2", "juego", "quiz", "recompensa"]) { await p.goto(`${B}mision-1-2.html#${id}`); await p.reload(); await p.evaluate(() => scrollTo(0, 0)); for (let k = 0; k < 34; k++) { await p.keyboard.press("Tab"); const t = await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const r = e.getBoundingClientRect(); for (const [a, b] of [[.5, .5], [.1, .5], [.9, .5], [.5, .15], [.5, .85]]) { const x = document.elementFromPoint(r.left + r.width * a, r.top + r.height * b); if (x && (e.contains(x) || x.contains(e) && x !== document.body && !x.matches("html,main"))) return null; } return e.tagName + "." + e.className + " " + e.textContent.trim().slice(0, 20); }); if (t) ocultos.push(`${w} ${id}: ${t}`); } } }
  dice(!ocultos.length, `el foco no queda tapado en la misión a ${w} px` + (ocultos.length ? " → " + [...new Set(ocultos)].slice(0, 6).join(" | ") : ""));
  await p.context().close();
}
// 4 · minijuegos «clasifica» y «decide», desafío final, progreso y glosario
const suelta = async (p, a, b) => { await a.scrollIntoViewIfNeeded(); const r = await a.boundingBox(), s = await b.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.mouse.move(s.x + s.width / 2, s.y + Math.min(s.height / 2, 60), { steps: 5 }); await p.mouse.up(); };
async function clasifica(w, h, modo) {
  const p = await abrir(w, h, modo === "tactil" ? { hasTouch: true, isMobile: true } : {}), G = J("v2/misiones/1.1.json").juego; await p.goto(B + "mision-1-1.html#juego"); let mal1 = true;
  for (const R of G.rondas) {
    for (let i = 0; i < R.items.length; i++) {
      const t = await p.locator(".carta-juego").textContent(), it = R.items.find((x) => x.t === t);
      const pon = async (g) => { const c = p.locator(`.cesto[data-g="${g}"]`); if (modo === "arrastre") await suelta(p, p.locator(".carta-juego"), c); else if (modo === "tactil") await c.locator("button").tap(); else { await c.locator("button").focus(); await p.keyboard.press("Enter"); } };
      if (mal1) { mal1 = false; await pon((it.g + 1) % R.grupos.length); dice((await p.locator(".cl-aviso").textContent()).includes("Ahí no va"), `1.1 ${modo}: un error da una pista`); }
      await pon(it.g); if (!(await p.locator(`.cesto[data-g="${it.g}"] li`).allTextContents()).includes(t)) { mal(`1.1 ${modo} ${w}: «${t}» no se guardó`); break; }
    }
    await revisa(p, `${w} 1.1 ronda`); await cap(p, `1.1-ronda${G.rondas.indexOf(R) + 1}-${w}`);
    if (R !== G.rondas.at(-1)) await p.getByRole("button", { name: "Siguiente ronda" }).click();
  }
  dice((await p.locator("[data-juego] > h3").textContent()).includes("+95 XP"), `1.1: minijuego completo por ${modo} a ${w} px`);
  await p.getByRole("button", { name: G.boton_fin }).click(); await revisa(p, `${w} 1.1 fin`); await p.context().close();
}
async function decide(w, h) {
  const p = await abrir(w, h), G = J("v2/misiones/1.3.json").juego; await p.goto(B + "mision-1-3.html#juego");
  for (const [i, s] of G.sectores.entries()) {
    const buena = s.opciones.find((o) => o.s && o.e), mala = s.opciones.find((o) => !o.e); await p.locator(".dona-lado h3").first().waitFor();
    if (i < 2) { await p.getByRole("button", { name: mala.t, exact: true }).click(); dice((await p.locator(".senal.mal").count()) > 0, `1.3: una mala decisión muestra su efecto (${s.t})`); await revisa(p, `${w} 1.3 mala`); if (!i) await cap(p, `1.3-mala-${w}`); }
    await p.getByRole("button", { name: buena.t, exact: true }).click(); await revisa(p, `${w} 1.3 buena`); if (i === 4) await cap(p, `1.3-final-${w}`);
    if (i < 4) await p.getByRole("button", { name: "Siguiente decisión" }).click();
  }
  dice((await p.locator(".d-anillo.logrado").count()) === 5 && (await p.locator(".d-techo.falla,.d-base.falla").count()) === 0, `1.3: las 5 decisiones dejan la rosquilla en equilibrio a ${w} px`);
  dice((await p.locator(".dona-lado .resultado h3").textContent()).includes("+80 XP"), "1.3: dos errores bajan el puntaje a 80 XP");
  await p.getByRole("button", { name: G.boton_fin }).click(); await revisa(p, `${w} 1.3 fin`); await p.context().close();
}
async function resuelve(p, c, R, limpio) {
  const da = (n) => c.getByRole("button", { name: n, exact: true }).click(), fila = async (t, ok, no) => { const g = c.getByRole("group", { name: t, exact: true }); if (no) await g.getByRole("button", { name: no, exact: true }).click(); await g.getByRole("button", { name: ok, exact: true }).click(); };
  if (R.tipo === "marca") { if (!limpio) await da(R.opciones.find((o) => !o.ok).t); for (const o of R.opciones.filter((o) => o.ok)) await da(o.t); }
  else if (R.tipo === "cadena") { if (!limpio) { await da(R.cadena.at(-1)); if (!(await c.locator(".resultado.mal").textContent()).includes("Eso pasa después")) mal("cadena: no avisa que ese paso va después"); await da(R.trampas[0].t); } for (const x of R.cadena) await da(x); }
  else if (R.tipo === "balance") { for (const [l, g] of [[R.favor, 0], [R.contra, 1]]) for (const [i, t] of l.entries()) await fila(t, ["A favor", "En contra"][g], !limpio && !i && !g ? "En contra" : null); if (!limpio) await da(R.veredictos.find((v) => !v.ok).t); await da(R.veredictos.find((v) => v.ok).t); }
  else if (R.tipo === "completa") { const pon = async (t, n) => { await c.locator(".ficha").getByText(t, { exact: true }).click(); await c.getByRole("button", { name: n + ": falta una pieza", exact: true }).click(); }, L = R.nodos.filter((n) => n.r); if (!limpio) { await pon(R.trampas[0].t, L[0].t); if (!(await c.locator(".resultado.mal").textContent()).includes(R.trampas[0].por)) mal("completa: la pieza que sobra no explica por qué"); } for (const n of L) await pon(n.r, n.t); }
  else for (const [i, it] of R.items.entries()) await fila(it.t, R.grupos[it.g], !limpio && !i ? R.grupos[(it.g + 1) % R.grupos.length] : null);
  if (R.modelo && !(await c.locator(".resultado").textContent()).includes(R.modelo)) mal(`«${R.pregunta}»: no muestra la respuesta modelo`);
}
async function preguntaIB(p, m, w) {
  const Q = J("v2/misiones", m + ".json").ib, c = p.locator("[data-ib]"); await p.goto(`${B}mision-${m.replace(".", "-")}.html#pregunta-ib`); await c.locator("textarea").waitFor(); await revisa(p, `${w} ${m} pregunta IB`);
  await c.locator("textarea").fill("No sé"); await c.getByRole("button", { name: "Comparar con la pauta" }).click(); if (await c.locator(".pauta").count()) mal(`${m}: la pauta se ve sin haber respondido`);
  await c.locator("textarea").fill(""); await c.locator("textarea").pressSequentially("Respuesta de prueba / con una barra y flechas"); await p.keyboard.press("ArrowRight"); if (!(await c.isVisible())) mal(`${m}: las flechas sacan de la pregunta mientras se escribe`);
  await c.getByRole("button", { name: "Comparar con la pauta" }).click(); for (const x of await c.locator(".pauta input").all()) await x.check(); dice((await c.locator(".llevas").textContent()).includes(`${Q.pauta.length} de ${Q.pauta.length} puntos. ¡Completa!`), `${m}: la pregunta tipo IB muestra su pauta y suma los puntos`); await revisa(p, `${w} ${m} pauta`); if (["1.1", "1.3", "2.1"].includes(m)) await cap(p, `ib-${m}-${w}`, { fullPage: true });
}
async function desafio(w, h, n = 1) {
  const p = await abrir(w, h), D = J(`v2/desafios/${n}.json`); await p.goto(`${B}tema-${n}.html`); await p.locator(".cam-final").click(); await p.waitForURL(/desafio-/, { waitUntil: "load" }); await p.locator("[data-empezar]").click();
  for (let i = 0; i < 3; i++) { await resuelve(p, p.locator("[data-desafio]"), D.escenas[i].reto, false); if (i === 2) await revisa(p, "desafío con errores"); await p.locator("[data-desafio] .boton").click(); }
  dice((await p.locator("[data-desafio] h2").textContent()).includes("cayeron"), "desafío: con 3 errores se acaban las hojas y se puede reintentar"); await revisa(p, `${w} desafío perdido`); await p.getByRole("button", { name: "Jugar de nuevo" }).click();
  for (const [i, E] of D.escenas.entries()) { await revisa(p, `${w} desafío escena ${i + 1}`); if (i === 0 || i === 4) await cap(p, `desafio${n}-${i + 1}-${w}`); await resuelve(p, p.locator("[data-desafio]"), E.reto, true); await p.locator("[data-desafio] .fila .boton").click(); }
  dice((await p.locator("[data-desafio] .premio h2").textContent()).includes(D.insignia.nombre) && (await p.locator("[data-xp]").textContent()).includes("200 XP"), `desafío ${n} completo: 200 XP e insignia a ${w} px`); await revisa(p, `${w} desafío fin`); await cap(p, `desafio${n}-fin-${w}`);
  await p.goto(`${B}tema-${n}.html`); dice((await p.locator(".cam-final .cam-est").textContent()) === "Completado · 200 XP", "la página del tema muestra el desafío ganado"); await p.context().close();
}
async function retosDe(m, w = 1024, h = 768, limpio = true) {
  const p = await abrir(w, h), M = J("v2/misiones", m + ".json"), Q = J("quiz", m + ".json"); let i = 0; for (const R of Object.values(M.retos)) { i++; await p.goto(`${B}mision-${m.replace(".", "-")}.html#reto-${i}`); await resuelve(p, p.locator(`#reto-${i}`), R, limpio); if (!(await p.locator(`#reto-${i} .resultado.bien`).count())) mal(`${m} reto ${i} no se completó`); await revisa(p, `${w} ${m} reto ${i}`); if (!limpio && ["cadena", "balance"].includes(R.tipo)) await cap(p, `reto-${m}-${i}-${w}`, { fullPage: true }); }
  await preguntaIB(p, m, w); if (!limpio) { await p.context().close(); return; }
  dice((await p.locator("[data-xp]").textContent()).includes(`${i * 10 + 10} XP`), `${m}: ${i} retos y su pregunta IB suman ${i * 10 + 10} XP`);
  await p.locator('[data-paso-ir="4"]').click(); for (const q of Q) { await p.locator("[data-quiz] .opcion").nth(q.correcta).click(); await p.locator("[data-quiz] .boton").last().click(); } await p.getByRole("button", { name: "Ver mi recompensa" }).click(); dice((await p.locator("[data-premio] h2").textContent()).includes(M.insignia.nombre), `${m}: quiz e insignia «${M.insignia.nombre}»`); await p.context().close();
}
// 5 · minijuegos del tema 2
const fin = async (p, w, m, G) => { await revisa(p, `${w} ${m} antes del fin`); await p.getByRole("button", { name: G.boton_fin, exact: true }).click(); await p.locator(".juego-fin").waitFor(); await revisa(p, `${w} ${m} fin`); await cap(p, `${m}-fin-${w}`); await p.context().close(); };
const abreJuego = async (m, w, h, modo) => { const p = await abrir(w, h, modo === "tactil" ? { hasTouch: true, isMobile: true } : {}); await p.goto(`${B}mision-${m.replace(".", "-")}.html#juego`); await p.locator("[data-juego]").waitFor(); return [p, J("v2/misiones", m + ".json").juego]; };
async function recaptura(w, h, modo) {
  const [p, G] = await abreJuego("2.1", w, h, modo), tit = p.locator(".recaptura h3").first(), lee = async (k) => +(await p.locator(`[data-dato="${k}"] dd`).textContent());
  const lanza = async () => { const t = await tit.textContent(); let n = 0; while ((await tit.textContent()) === t && n < 12) { const z = p.locator(".zona:not(:disabled)").first(); if (modo === "teclado") { await z.focus(); await p.keyboard.press("Enter"); } else if (modo === "tactil") await z.tap(); else await z.click(); n++; if (n === 2) await cap(p, `2.1-red-${t.slice(0, 7)}-${w}`); } return n; };
  if ((await lanza()) < G.redes) mal("2.1: la primera salida terminó antes de usar todas las redes"); const M = await lee("M"); await revisa(p, `${w} 2.1 marcados`); await p.getByRole("button", { name: "Esperar unos días" }).click(); await lanza(); const N = await lee("N"), r = await lee("R");
  if ((await p.locator(".zona .con-marca").count()) !== r) mal(`2.1: se ven ${await p.locator(".zona .con-marca").count()} marcados y R = ${r}`);
  dice(M > 0 && r > 0 && r <= M && r <= N, `2.1 ${modo} a ${w} px: M=${M}, N=${N}, R=${r} son coherentes`); await revisa(p, `${w} 2.1 cálculo`); await cap(p, `2.1-calculo-${w}`);
  if (modo === "raton") { await p.locator(".recaptura .opcion", { hasText: "M + N" }).click(); dice((await p.locator(".recaptura .resultado.mal").count()) === 1, "2.1: un cálculo equivocado da una pista"); await revisa(p, `${w} 2.1 error`); }
  await p.locator(".recaptura .opcion", { hasText: "(M × N)" }).click(); dice((await p.locator(".recaptura .resultado h3").textContent()).includes(`unos ${Math.round(M * N / r)} `), "2.1: la estimación usa el índice de Lincoln"); await p.locator(".recaptura .boton").last().click();
  for (const [i, q] of G.preguntas.entries()) { await p.getByRole("button", { name: q.opciones[q.correcta], exact: true }).click(); await revisa(p, `${w} 2.1 pregunta`); if (!i) await p.locator(".recaptura .boton").last().click(); }
  dice((await tit.textContent()).includes(modo === "raton" ? "+80 XP" : "+100 XP"), `2.1: minijuego completo a ${w} px`); await fin(p, w, "2.1", G);
}
async function piramide(w, h, modo) {
  const [p, G] = await abreJuego("2.2", w, h, modo), n = G.niveles.length; if (modo === "arrastre") { await suelta(p, p.locator('[data-pieza="0"]'), p.locator('[data-nivel="3"]')); dice((await p.locator(".resultado.mal").count()) === 1, "2.2: un nivel equivocado da una pista"); }
  for (let v = 0; v < n; v++) { const f = p.locator(".bandeja .ficha").first(), k = await f.getAttribute("data-pieza"), d = p.locator(`[data-nivel="${k}"]`); if (modo === "arrastre") await suelta(p, f, d); else if (modo === "tactil") { await f.tap(); await d.tap(); } else { await f.focus(); await p.keyboard.press("Enter"); await d.focus(); await p.keyboard.press("Enter"); } if (!(await d.getAttribute("class")).includes("puesto")) mal(`2.2 ${modo} ${w}: nivel ${k} no encajó`); }
  await revisa(p, `${w} 2.2 cadena`); for (const L of G.niveles.slice(1)) { await p.getByRole("button", { name: String(L.energia).replace(/\B(?=(\d{3})+$)/g, "\u00a0"), exact: true }).click(); await revisa(p, `${w} 2.2 energía`); await p.getByRole("button", { name: "Seguir" }).click(); }
  await p.waitForTimeout(100); await cap(p, `2.2-energia-${w}`); const anc = await p.$$eval(".barra-energia", (l) => l.map((e) => e.getBoundingClientRect().width)); dice(Math.abs(anc[3] / anc[2] - 10) < .6 && Math.abs(anc[2] / anc[1] - 10) < 2, `2.2: las barras están a escala (${anc.reverse().map((x) => x.toFixed(0)).join(" / ")} px)`);
  await p.locator('[data-nivel="0"]').click(); dice((await p.locator(".resultado.mal").count()) === 1, "2.2: elegir la base para el mercurio da una pista"); await p.locator(`[data-nivel="${n - 1}"]`).click(); await revisa(p, `${w} 2.2 mercurio`); await cap(p, `2.2-mercurio-${w}`);
  await p.getByRole("button", { name: G.pregunta.opciones[G.pregunta.correcta], exact: true }).click(); dice((await p.locator(".piramide-rejilla h3").first().textContent()).includes(modo === "arrastre" ? "+88 XP" : "+93 XP"), `2.2: minijuego completo por ${modo} a ${w} px`); await fin(p, w, "2.2", G);
}
async function ciclo(w, h, modo) {
  const [p, G] = await abreJuego("2.3", w, h, modo), tot = G.rondas.flatMap((r) => r.piezas);
  for (let v = 0; v < tot.length; v++) { const f = p.locator(".bandeja .ficha").first(), k = await f.getAttribute("data-pieza"), c = p.locator(`.casilla.c-${k}`); if (modo === "arrastre") await suelta(p, f, c); else { await f.tap(); await c.tap(); } if (!(await c.getAttribute("class")).includes("puesta")) mal(`2.3 ${modo} ${w}: ${k} no encajó`); }
  const choque = await p.evaluate(() => { const t = document.querySelector(".tablero").getBoundingClientRect(), r = [...document.querySelectorAll(".casilla,.tb-fijo,.tb-rot")].map((e) => [e.textContent, e.getBoundingClientRect(), e.matches(".tb-rot")]), o = []; r.forEach(([a, x, z], i) => { if (!z && (x.right > t.right + 2 || x.left < t.left - 2 || x.bottom > t.bottom + 2)) o.push(a + " sale del tablero"); r.slice(i + 1).forEach(([b, y]) => { if (x.left < y.right && y.left < x.right && x.top < y.bottom && y.top < x.bottom) o.push(a + "/" + b); }); }); return o; });
  if (choque.length) mal(`${w} 2.3 etiquetas encimadas: ${choque.join(", ")}`); await cap(p, `2.3-completo-${w}`); dice((await p.locator(".juego-lado > h3").textContent()).includes(`+${tot.length * 10} XP`), `2.3: ciclo completo por ${modo} a ${w} px`); await fin(p, w, "2.3", G);
}
async function bioma(w, h) {
  const [p, G] = await abreJuego("2.4", w, h); const pon = async (id, v) => { const i = p.locator(id); await i.focus(); await i.evaluate((e, x) => { e.value = x; e.dispatchEvent(new Event("input", { bubbles: true })); }, v); };
  await p.locator("#c-temp").focus(); await p.keyboard.press("ArrowRight"); dice((await p.locator("#c-temp").inputValue()) === "11" && (await p.locator(".control output").first().textContent()) === "11 °C", "2.4: los controles se mueven con el teclado");
  await pon("#c-temp", -15); await pon("#c-lluvia", 4400); await p.getByRole("button", { name: "Probar este clima" }).click(); dice((await p.locator(".bioma-rejilla .resultado").textContent()).includes("más calor"), "2.4: un clima equivocado dice qué falta"); await revisa(p, `${w} 2.4 error`); await cap(p, `2.4-error-${w}`);
  for (const [i, e] of G.encargos.entries()) { const z = G.biomas.find((b) => b.id === e.id).zonas[0]; await pon("#c-temp", Math.round((z[0] + z[1]) / 2)); await pon("#c-lluvia", Math.round((z[2] + z[3]) / 200) * 100); await p.getByRole("button", { name: "Probar este clima" }).click(); await revisa(p, `${w} 2.4 ${e.id}`); if (i === 3) await cap(p, `2.4-templado-${w}`); await p.locator(".bioma-rejilla .boton").last().click(); }
  const C = G.calentamiento; await p.getByRole("button", { name: C.opciones[C.correcta], exact: true }).click(); await cap(p, `2.4-calor-${w}`); dice((await p.locator(".bioma-rejilla .ayuda").textContent()).includes("+92 XP"), `2.4: minijuego completo a ${w} px (un error: 92 XP)`); await fin(p, w, "2.4", G);
}
async function sucesion(w, h, modo) {
  const [p, G] = await abreJuego("2.5", w, h, modo);
  for (const [i, e] of G.etapas.entries()) {
    if (!i) { await cap(p, `2.5-roca-${w}`); await p.getByRole("button", { name: e.opciones.find((o) => !o.ok).t, exact: true }).click(); dice((await p.locator(".sucesion-rejilla .resultado h3").textContent()) === "No prospera", "2.5: una mala elección explica por qué falla"); }
    if (i === 5) { dice((await p.locator(".escena").getAttribute("aria-label")).includes("quemado"), "2.5: tras el incendio la escena muestra el bosque quemado"); await cap(p, `2.5-incendio-${w}`); }
    const b = p.getByRole("button", { name: e.opciones.find((o) => o.ok).t, exact: true }); if (modo === "tactil") await b.tap(); else { await b.focus(); await p.keyboard.press("Enter"); } await revisa(p, `${w} 2.5 etapa ${i + 1}`); await cap(p, `2.5-etapa${i + 1}-${w}`); if (i < 5) await p.getByRole("button", { name: "Seguir" }).click();
  }
  dice((await p.locator(".sucesion-rejilla .resultado h3").textContent()).includes("+92 XP"), `2.5: minijuego completo a ${w} px (un error: 92 XP)`); await fin(p, w, "2.5", G);
}
// 6 · minijuegos de los temas 3 a 8: se resuelven a partir de los datos de la misión, con un error a propósito
async function juega(m, w, h, modo = "raton") {
  const [p, G] = await abreJuego(m, w, h, modo), caja = p.locator("[data-juego]"), xp = async () => (await caja.locator("h3").allTextContents()).find((t) => t.includes("¡Completo!"));
  const pulsa = async (l) => { if (modo === "tactil") await l.tap(); else if (modo === "teclado") { await l.focus(); await p.keyboard.press("Enter"); } else await l.click(); }, da = (t) => pulsa(caja.getByRole("button", { name: t, exact: true }));
  const preguntas = async (L, malo) => { for (const [i, q] of L.entries()) { await caja.getByRole("heading", { name: q.pregunta, exact: true }).waitFor(); if (malo && !i) { await da(q.opciones.find((o) => !o.ok).t); if (!(await caja.locator(".resultado.mal").count())) mal(`${m}: el error no da pista`); } await da(q.opciones.find((o) => o.ok).t); await revisa(p, `${w} ${m} pregunta`); if (i < L.length - 1) await da("Siguiente"); } };
  await cap(p, `${m}-inicio-${w}`);
  if (G.plantilla === "etapas") for (const [i, e] of G.etapas.entries()) {
    if (!i) { await da(e.opciones.find((o) => !o.ok).t); if ((await caja.locator(".resultado h3").textContent()) !== "Todavía no") mal(`${m}: un error no avisa`); await revisa(p, `${w} ${m} error`); }
    if (e.antes) await cap(p, `${m}-antes${i + 1}-${w}`); await da(e.opciones.find((o) => o.ok).t); await revisa(p, `${w} ${m} etapa ${i + 1}`); await p.evaluate(() => scrollTo(0, 0)); await cap(p, `${m}-etapa${i + 1}-${w}`); if (i < G.etapas.length - 1) await da("Seguir");
  }
  else if (G.plantilla === "plan") {
    await da("Probar el plan"); if (!(await caja.locator(".resultado.mal").count())) mal(`${m}: un plan vacío no avisa`); await revisa(p, `${w} ${m} plan vacío`);
    const n = G.opciones.length; let sol = null; for (let k = 0; k < 2 ** n && !sol; k++) { const u = [...Array(n).keys()].filter((i) => k >> i & 1); if (u.reduce((s, i) => s + G.opciones[i].costo, 0) <= G.monedas && G.indicadores.every((x, j) => { const v = Math.max(0, Math.min(100, u.reduce((s, i) => s + G.opciones[i].efecto[j], x.inicio))); return x.sentido === "baja" ? v <= x.meta : v >= x.meta; })) sol = u; }
    for (const i of sol) await pulsa(caja.locator(".plan-carta").nth(i)); await revisa(p, `${w} ${m} plan`); await cap(p, `${m}-plan-${w}`, { fullPage: true }); await da("Probar el plan"); await revisa(p, `${w} ${m} plan logrado`); await da("Siguiente"); await preguntas(G.preguntas);
  }
  else if (G.plantilla === "pesca") {
    const pon = async (v) => { const i = p.locator("#c-cuota"); await i.evaluate((e, x) => { e.value = x; e.dispatchEvent(new Event("input", { bubbles: true })); }, v); }, B1 = caja.getByRole("button", { name: "Pescar esta temporada" });
    await pon(G.maxima); for (let i = 0; i < 10 && (await B1.isVisible()); i++) await pulsa(B1); dice((await caja.locator(".resultado h3").textContent()).includes("colapsó"), `${m}: pescar al máximo colapsa la pesquería`); await revisa(p, `${w} ${m} colapso`); await cap(p, `${m}-colapso-${w}`);
    await da("Intentar otra vez"); await pon(Math.round(G.r * G.K / 4 / 10) * 10); for (let i = 0; i < 10; i++) await pulsa(B1); dice((await caja.locator(".resultado h3").textContent()) === "¡Pesca sostenible!", `${m}: con la cuota sostenible se logra la meta`); await revisa(p, `${w} ${m} logrado`); await cap(p, `${m}-logrado-${w}`); await da("Siguiente"); await preguntas(G.preguntas);
  }
  else if (G.plantilla === "seleccion") {
    for (const [i, q] of G.preguntas.entries()) {
      if (!i) { await pulsa(caja.locator(".oscuro").first()); if (!(await caja.locator(".resultado.mal").count())) mal(`${m}: cazar a uno oculto no avisa`); await cap(p, `${m}-caza-${w}`); }
      for (let k = 0; k < 4; k++) await pulsa(caja.locator(".claro:not(:disabled)").first()); await revisa(p, `${w} ${m} generación ${i + 1}`); await da("Que se reproduzcan"); await preguntas([q]); if (i < G.preguntas.length - 1) await da("Siguiente generación");
    }
    dice((await caja.locator(".sel-graf li").last().textContent()).includes("75"), `${m}: los oscuros pasan de 25 % a 75 %`); await cap(p, `${m}-final-${w}`);
  }
  else if (G.plantilla === "clasifica") for (const R of G.rondas) {
    for (let i = 0; i < R.items.length; i++) { const it = R.items.find((x) => x.t === ""), t = await p.locator(".carta-juego").textContent(), e = R.items.find((x) => x.t === t); const pon = async (g) => { const c = p.locator(`.cesto[data-g="${g}"]`); if (modo === "raton") await suelta(p, p.locator(".carta-juego"), c); else await pulsa(c.locator("button")); }; if (!i && R === G.rondas[0]) await pon((e.g + 1) % R.grupos.length); await pon(e.g); if (!(await p.locator(`.cesto[data-g="${e.g}"] li`).allTextContents()).includes(t)) mal(`${m} ${w}: «${t}» no se guardó`); }
    await revisa(p, `${w} ${m} ronda`); await cap(p, `${m}-ronda${G.rondas.indexOf(R) + 1}-${w}`); if (R !== G.rondas.at(-1)) await da("Siguiente ronda");
  }
  else if (G.plantilla === "decide") for (const [i, s] of G.sectores.entries()) { await caja.getByRole("heading", { name: `${s.t}: ${s.situacion}`, exact: true }).waitFor(); if (!i) { await da(s.opciones.find((o) => !o.e).t); await revisa(p, `${w} ${m} mala`); } await da(s.opciones.find((o) => o.s && o.e).t); await revisa(p, `${w} ${m} decisión`); if (i < G.sectores.length - 1) await da("Siguiente decisión"); else await cap(p, `${m}-final-${w}`); }
  else if (G.plantilla === "arma-el-sistema") {
    const tot = G.rondas.flatMap((r) => r.piezas);
    for (let v = 0; v < tot.length; v++) { const f = p.locator(".bandeja .ficha").first(), k = await f.getAttribute("data-pieza"), c = p.locator(`.casilla.c-${k}`); if (modo === "raton") await suelta(p, f, c); else { await pulsa(f); await pulsa(c); } if (!(await c.getAttribute("class")).includes("puesta")) mal(`${m} ${modo} ${w}: ${k} no encajó`); }
    const choque = await p.evaluate(() => { const t = document.querySelector(".tablero").getBoundingClientRect(), r = [...document.querySelectorAll(".casilla,.tb-fijo")].map((e) => [e.textContent, e.getBoundingClientRect()]), o = []; r.forEach(([a, x], i) => { if (x.right > t.right + 2 || x.left < t.left - 2 || x.bottom > t.bottom + 2 || x.top < t.top - 2) o.push(a + " sale del tablero"); r.slice(i + 1).forEach(([b, y]) => { if (x.left < y.right && y.left < x.right && x.top < y.bottom && y.top < x.bottom) o.push(a + "/" + b); }); }); return o; });
    if (choque.length) mal(`${w} ${m} etiquetas encimadas: ${choque.join(", ")}`); await cap(p, `${m}-completo-${w}`);
  }
  else throw new Error("sin prueba para " + G.plantilla);
  const t = await xp(), n = +(t?.match(/\+(\d+) XP/) ?? [])[1]; dice(n >= 75 && n <= 100, `${m}: ${G.plantilla} por ${modo} a ${w} px → ${t}`); await fin(p, w, m, G);
}
async function progreso() {
  const p = await abrir(1440, 900); await p.goto(B + "progreso.html"); dice((await p.locator(".progreso").textContent()).includes("primera misión"), "progreso vacío invita a empezar"); await revisa(p, "progreso vacío");
  // 25 s de estudio reales simulados con el reloj de la página
  await p.clock.install(); await p.goto(B + "mision-1-1.html#quiz"); await p.clock.runFor(25000); const Q = J("quiz/1.1.json");
  for (let i = 0; i < 3; i++) { await p.locator("[data-quiz] .opcion").nth((Q[i].correcta + 1) % 4).click(); await p.locator("[data-quiz] .boton").last().click(); }
  dice((await p.evaluate(() => Almacen.tiempoTotal(1))) === 20, "el tiempo de estudio se cuenta cada 10 s");
  await p.clock.runFor(300000); dice((await p.evaluate(() => Almacen.tiempoTotal(1))) <= 160, "sin actividad deja de contar a los 2 minutos");
  // historia de ejemplo para ver la página llena
  await p.evaluate(() => { const f = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }; const a = JSON.parse(localStorage.getItem("yts2")); [1, 2, 3, 5].forEach((n, i) => { a.dias.push(f(n)); a.tiempo[f(n)] = { 1: [1500, 840, 2100, 300][i] }; }); a.xp["1.2"] = { quiz: 100, juego: 100 }; a.quiz["1.2"] = { ultimo: 100, mejor: 100 }; a.insignias["1.2"] = "Arquitecto de sistemas"; localStorage.setItem("yts2", JSON.stringify(a)); });
  for (const [w, h] of [[1440, 900], [390, 844], [768, 1024]]) { await p.setViewportSize({ width: w, height: h }); await p.goto(B + "progreso.html"); await revisa(p, `${w} progreso lleno`); await cap(p, `progreso-${w}`, { fullPage: true }); }
  const t = await p.locator(".progreso").textContent(); dice(t.includes("Quiz: 0 %") && t.includes("4 días") && t.includes("1 de 3 misiones"), "progreso muestra qué reforzar, la racha y el avance por tema");
  dice(!/descargar|borrar mi/i.test(t) && (await p.locator(".progreso button").count()) === 0 && t.includes("se guarda solo en este navegador"), "Mi progreso ya no ofrece descargar ni borrar"); await p.context().close();
}
async function glosario() {
  const p = await abrir(1440, 900); await p.goto(B + "glosario.html"); const n = await p.locator("[data-temas]:visible").count(); await cap(p, "glosario-1440"); await p.locator("[data-glo]").selectOption("1"); const m = await p.locator("[data-temas]:visible").count(); dice(m > 40 && m < n, `glosario: ${n} términos; ${m} del tema 1`); await revisa(p, "glosario filtrado");
  // al buscar quedan solo los temas que tienen la palabra. Se compara con el texto de las misiones, leído aparte
  await p.locator("[data-glo]").selectOption(""); const quita = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), CONT = {}; for (const f of fs.readdirSync(path.join(RAIZ, "contenido"), { recursive: true }).map(String).filter((f) => f.endsWith(".md"))) { const c = f.match(/(\d)[.-]\d/); if (c) CONT[c[1]] = (CONT[c[1]] ?? "") + " " + quita(fs.readFileSync(path.join(RAIZ, "contenido", f), "utf8")); }
  for (const w of ["hielo", "ozono", "inflexión", "manglar", "mercurio"]) { await p.locator("#q").fill(w); const T = await p.$$eval(".hallado", (l) => l.map((x) => x.dataset.tema)), E = Object.keys(CONT).filter((t) => new RegExp("[^a-z0-9ñ]" + quita(w)).test(CONT[t])), x = await p.evaluate(() => ({ enlaces: [...document.querySelectorAll("main a[href]")].filter((a) => a.offsetParent).length, marcas: [...document.querySelectorAll(".hallado > div")].every((d) => d.querySelector("mark")), mazos: [...document.querySelectorAll(".mazo")].filter((m) => m.offsetParent).map((m) => m.dataset.mazo).join(), barra: Math.round(document.querySelector(".glo-busca").getBoundingClientRect().top) })); dice(T.length > 0 && T.every((t) => E.includes(t)) && !x.enlaces && x.marcas && x.mazos === T.join() && x.barra === 16 && await p.evaluate(() => document.activeElement.id === "q"), `buscar «${w}» deja solo los temas ${T} (en los textos: ${E}), sin enlaces`); await revisa(p, "buscar " + w); if (w === "hielo") await cap(p, "glosario-busca"); }
  await p.goto(B + "glosario.html"); dice(await p.evaluate(() => document.querySelector(".glo-busca").getBoundingClientRect().top > document.querySelector(".mazos").getBoundingClientRect().bottom), "la búsqueda está debajo de las tarjetas");
  await p.locator("#q").fill("xilofon"); dice(!(await p.locator(".hallado").count()) && (await p.locator("[data-glo-cuenta]").textContent()).includes("no aparece en ningún tema"), "si no está, lo dice"); await revisa(p, "buscador sin resultados"); await p.locator("#q").fill(""); dice(await p.locator(".mazo:visible").count() === 8 && await p.locator("[data-temas]:visible").count() === n && await p.locator(".glo-cod:not([href])").count() === 0, "al borrar la palabra vuelve todo"); await p.locator("[data-glo]").selectOption("1"); await p.evaluate(() => { location.hash = "g-biocapacidad"; }); await p.waitForTimeout(200); dice(await p.locator("#g-biocapacidad").evaluate((e) => { const r = e.getBoundingClientRect(); return !e.hidden && r.top >= 40 && r.bottom <= innerHeight; }), "un enlace directo a un término se ve aunque haya un filtro"); await p.setViewportSize({ width: 360, height: 640 }); await p.locator("#q").fill("hielo"); await revisa(p, "360 buscar"); await p.context().close();
}
// videos: nada se pide a YouTube antes de tocar; se reproducen de verdad y se quitan al salir (necesita internet)
async function videos(w, h, m, corto) {
  const c = await nav.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" }), p = await c.newPage(), pide = []; p.setDefaultTimeout(12000);
  p.on("request", (q) => { if (!q.url().startsWith(B)) pide.push(q.url()); }); p.on("pageerror", (e) => mal(`${w} error: ${e.message}`));
  p.on("console", (k) => { if (/Content Security/.test(k.text()) && k.location().url.startsWith(B)) mal(`${w} consola: ${k.text().slice(0, 200)}`); });
  const suena = async (id) => { const f = p.frameLocator("iframe"), v = f.locator("video"); await v.waitFor({ state: "attached" }); let s = 0; for (let i = 0; i < 40 && !(s > 0.3); i++) { await p.waitForTimeout(250); s = await v.evaluate((e) => e.currentTime); } return s > 0.3 && (await p.locator("iframe").getAttribute("src")).includes(`youtube-nocookie.com/embed/${id}`); };
  await p.goto(B + `mision-${m.replace(".", "-")}.html#video`); await p.waitForTimeout(200); dice(!pide.length, `${m} a ${w}: nada se pide a YouTube antes de tocar`); await revisa(p, `${w} ${m} video`); await cap(p, `video-${m}-${w}`);
  const t = p.locator(".video-tapa:visible"), id = await t.getAttribute("data-video"); await t.focus(); await p.keyboard.press("Enter"); dice(await suena(id), `${m} a ${w}: la clase se reproduce`); await cap(p, `video-${m}-suena-${w}`);
  await p.locator('.mandos [data-ir="sig"]').click(); dice(!(await p.locator("iframe").count()), `${m} a ${w}: el video se detiene al pasar de página`);
  if (corto) {
    const s = p.locator(".corto").first(), ancla = await s.evaluate((e) => e.closest(".pantalla").id); await p.goto(B + `mision-${m.replace(".", "-")}.html#${ancla}`); await p.reload(); await cap(p, `corto-${m}-${w}`); const k = await s.getAttribute("data-video"); await s.click(); dice(await suena(k), `${m} a ${w}: el video corto se reproduce`); await cap(p, `corto-${m}-suena-${w}`);
    const b = await p.locator(".video-corto").boundingBox(); dice(b.x >= 0 && b.y >= 0 && b.x + b.width <= w && b.y + b.height <= h, `${m} a ${w}: la ventana del corto entra completa`);
    await p.getByRole("button", { name: "Cerrar" }).last().click(); const volvio = await s.evaluate(async (e) => { for (let k = 0; k < 40; k++) { if (!document.querySelector("iframe, .video-corto") && e === document.activeElement) return true; await new Promise((r) => setTimeout(r, 50)); } return false; }); dice(volvio, `${m} a ${w}: al cerrar se detiene y vuelve al botón`);
  }
  await c.close(); return 1;
}
// la misión completa por bloques, como un estudiante: Empezar → 1.1; reto al final de cada bloque; repetir; volver a la misma pantalla; insignia y celebración
async function mision(w, h, m = "1.2") {
  const piloto = m === "1.2", sigue = MIS[MIS.indexOf(m) + 1];
  const tactil = w < 700, p = await abrir(w, h, { ...(tactil ? { hasTouch: true, isMobile: true } : {}) }), D = J("v2/misiones", m + ".json"), url = `mision-${m.replace(".", "-")}.html`, q = `${m} a ${w}`;
  const xp = async () => +((await p.locator("[data-xp]").textContent()).match(/(\d+) XP/) ?? [0, 0])[1], foto = async (n) => { if (piloto && (tactil || w === 1440)) await cap(p, `p-${n}-${w}`); }, sig = p.locator('.mandos [data-ir="sig"]'), quietoXp = async () => { let a = -1, b = await xp(); while (a !== b) { await p.waitForTimeout(20); a = b; b = await xp(); } return b; };
  await p.goto(B + "index.html"); const emp = p.locator("[data-continuar]"); dice((await emp.textContent()).trim() === "Empezar", `${q}: la primera vez el botón dice «Empezar»`); await emp.click(); await p.waitForURL(/mision-1-1\.html/); notas.push(`✓ ${q}: «Empezar» lleva a la misión 1.1`);
  dice(!/\b0 XP|2000/.test(await p.locator("body").innerText()), `${q}: no se muestra «0 XP» ni una meta lejana`);
  await p.goto(B + url); await p.locator("#intro [data-gana] .in-candado").waitFor(); await foto("intro");
  // recorrido con «Siguiente»
  const N = D.bloques.filter((b) => !b.juego).length, R = { ...D.retos, ...D.retosBloque }, claves = [...Object.keys(D.retos), ...Object.keys(D.retosBloque ?? {})], nb = N; let n = 0, xpAntes = 0, vistas = 0;
  const estado = () => p.evaluate(() => { const a = document.querySelector(".pantalla:not([hidden])"); return { id: a.id, paso: a.dataset.paso, b: a.dataset.bloque, donde: document.querySelector("[data-donde]").textContent, sig: document.querySelector('.mandos [data-ir="sig"]').textContent.trim() }; });
  let e = await estado(), previo = null, j = 0;
  while (e.paso !== "4") {
    vistas++; // el diseño de cada pantalla lo revisan los grupos por ancho
    if (e.b !== undefined && !D.bloques[e.b].juego) {
      if (e.b !== previo) { n++; j = 0; } j++;
      const L = await p.locator(`.pantalla[data-bloque="${e.b}"]`).count(); if (e.donde !== `Bloque ${n} de ${nb} · Pantalla ${j} de ${L}`) mal(`${q} ${e.id}: dice «${e.donde}»`); if (L < 3 || L > 4) mal(`${q}: bloque de ${L} pantallas`);
      const r = e.id.match(/^reto-(\d+)$/); if (j === L && !r) mal(`${q}: el bloque ${n} no termina en un reto`);
      if (r) {
        const c = p.locator("#" + e.id), Q = R[claves[r[1] - 1]], conError = n === 1; if (n < 3) await foto("reto" + n);
        await resuelve(p, c, Q, !conError); await c.locator(".fin-reto").waitFor(); let x = await quietoXp(); if (x !== xpAntes + (conError ? 5 : 10)) mal(`${q} ${e.id}: XP ${xpAntes} → ${x}`);
        await revisa(p, `${w} ${e.id} resuelto`); if (n < 3) await foto("reto" + n + "-fin");
        if (n < 3 || Q.tipo === "completa") { // repetir: mejora de 5 a 10 y la segunda vez ya no suma
          await c.getByRole("button", { name: "Jugar de nuevo" }).click(); await resuelve(p, c, Q, true); await c.locator(".fin-reto").waitFor(); const y = await quietoXp(); if (y !== xpAntes + 10) mal(`${q} ${e.id}: al repetir, XP ${y}`); if (!(await c.locator(".fin-reto .mejor").textContent()).includes("Mejor puntaje: 10 XP")) mal(`${q}: no dice el mejor puntaje`); x = y;
          if (n === 2) { await c.getByRole("button", { name: "Jugar de nuevo" }).click(); await (Q.tipo === "marca" ? c.getByRole("button", { name: Q.opciones.find((o) => !o.ok).t, exact: true }) : c.locator(".clasifica .opcion, .opciones .opcion, .ficha")).first().click(); await c.getByRole("button", { name: "Reiniciar" }).click(); dice(!(await c.locator(".opcion.bien, .opcion.mal, .puesto").count()), `${q}: «Reiniciar» deja el reto como al principio`); }
        }
        xpAntes = x; if (!(await p.locator(`[data-bloque-ir="${e.b}"]`).getAttribute("class"))?.includes("hecho")) mal(`${q}: el tramo ${n} no se marca como hecho`);
      }
      if (n === 3 && j === 2) { // sale y vuelve: mismo bloque y misma pantalla, por el inicio y por el enlace de la misión
        await foto("bloque"); await p.goto(B + "index.html"); const t = (await emp.textContent()).trim(); dice(t.startsWith(`Continuar: ${m} `) && t.endsWith(" · Bloque 3"), `${q}: el inicio dice «${t}»`); await foto("inicio"); await emp.click(); await p.locator("#" + e.id).waitFor(); await p.goto(B + url); dice(await p.locator("#" + e.id).isVisible() && await p.locator(".retomas").isVisible(), `${q}: vuelve al mismo bloque y pantalla`); await revisa(p, `${w} retoma`); await foto("retoma");
      }
      previo = e.b;
    } else if (e.b !== undefined && !piloto) previo = e.b; // los demás minijuegos los prueba juega()
    else if (e.b !== undefined) { // minijuego a mitad de la misión
      const pieza = async () => { for (let v = 0; v < LUGAR.length; v++) { const k = await p.locator(".bandeja .ficha:visible").first().getAttribute("data-pieza"), f = p.locator(`[data-pieza="${k}"]`), c = p.locator(`.c-${k}`); await f.click(); await c.click(); } };
      await foto("juego"); await p.locator(".bandeja .ficha").first().click(); await p.locator(".casilla:not(:disabled)").first().click(); await p.locator("[data-juego]").getByRole("button", { name: "Reiniciar" }).click(); if (await p.locator(".casilla.puesta").count()) mal(`${q}: Reiniciar no limpia el juego`);
      await pieza(); let x = await quietoXp(); await p.locator("[data-juego]").getByRole("button", { name: "Jugar de nuevo" }).waitFor(); if (x !== xpAntes + 100) mal(`${q}: juego XP ${xpAntes} → ${x}`); await revisa(p, `${w} juego ganado`); await foto("juego-fin");
      await p.locator("[data-juego]").getByRole("button", { name: "Jugar de nuevo" }).click(); await pieza(); dice((await quietoXp()) === x, `${q}: se juega otra vez sin recargar y el XP no se infla`); await p.getByRole("button", { name: D.juego.boton_fin }).click(); await revisa(p, `${w} fin del juego`); await foto("juego-diagrama"); dice(await p.locator(".juego-fin").getByRole("button", { name: "Jugar de nuevo" }).isVisible(), `${q}: «Jugar de nuevo» se ve al terminar el juego`); xpAntes = x;
    }
    await sig.click(); e = await estado();
  }
  dice(n === N, `${q}: ${n} bloques, ${vistas} pantallas`);
  await p.locator('[data-paso-ir="5"]').click(); await p.locator(".medalla .in-candado").waitFor(); await revisa(p, `${w} recompensa por ganar`); await foto("premio-antes"); dice(/ XP para |% del camino|próximo nivel/.test(await p.locator("[data-premio]").textContent()) && await p.locator(".medalla .in-arco").count() === 1, `${q}: la insignia se ve a color con su anillo y la meta cercana`);
  if (piloto) await p.locator("[data-premio]").getByRole("button", { name: "Hacer el quiz" }).click(); else await p.locator('[data-paso-ir="4"]').click(); await respondeQuiz(p, J("quiz", m + ".json")); await p.getByRole("button", { name: "Ver mi recompensa" }).click();
  dice(!(await p.locator("canvas").count()), `${q}: con movimiento reducido no hay confeti`);
  await p.locator(".medalla .ganada").waitFor(); await revisa(p, `${w} recompensa`); await foto("premio");
  dice((await p.locator(".sonido").getAttribute("aria-pressed")) === "false", `${q}: el sonido empieza apagado`); await p.locator(".sonido").click(); dice((await p.locator(".sonido").getAttribute("aria-pressed")) === "true" && (await p.locator(".mandos [data-sonido]").getAttribute("aria-pressed")) === "true", `${q}: el sonido se puede activar`);
  await p.goto(B + "progreso.html"); await revisa(p, `${w} progreso`); dice(await p.locator(".insignias svg.ganada").count() === 1 && await p.locator(".insignias .sin-empezar").count() === 34 && await p.locator(".avanzada").count() === 1 && await p.locator(".anillos .sin-empezar").count() === 7, `${q}: en Mi progreso solo tiene color la misión hecha; las otras 34 insignias y 7 temas van en gris`); await p.locator(".insignias").scrollIntoViewIfNeeded(); await p.evaluate(() => document.querySelector(".insignias").scrollIntoView()); await foto("progreso");
  await p.goto(B + "index.html"); await p.locator("[data-continuar]").waitFor(); if (sigue) dice((await emp.textContent()).includes("Continuar: " + sigue), `${q}: con la insignia ganada, el inicio ofrece la misión que sigue`); await p.context().close(); return vistas;
}
// la celebración con movimiento: subir de nivel, ganar la insignia, confeti, giro y contador. Se celebra una sola vez
async function celebra(w, h, m = "1.2") {
  const p = await abrir(w, h, { reducedMotion: "no-preference" }), n = Object.keys({ ...J("v2/misiones", m + ".json").retos, ...J("v2/misiones", m + ".json").retosBloque }).length, url = `${B}mision-${m.replace(".", "-")}.html`;
  await p.goto(B + "index.html"); await p.evaluate(([m, n]) => localStorage.setItem("yts2", JSON.stringify({ xp: { [m]: { ...Object.fromEntries([...Array(n).keys()].map((i) => ["reto" + i, 10])), juego: 50 } } })), [m, n]);
  await p.goto(url + "#recompensa"); await p.locator(".medalla .in-candado").waitFor(); await p.waitForTimeout(900); await cap(p, `p-casi-${w}`); await p.goto(url + "#quiz"); await respondeQuiz(p, J("quiz", m + ".json")); dice((await p.locator(".aviso-xp").textContent()).includes("¡Subiste a Pionero III!") && await p.locator("canvas.confeti").count() === 1, `${w}: subir de nivel se avisa y se celebra`);
  await p.locator("canvas.confeti").waitFor({ state: "detached" }); await p.getByRole("button", { name: "Ver mi recompensa" }).click(); await p.locator(".medalla.voltea").waitFor(); const a = await p.locator("[data-premio] dd").first().textContent(); const ve = await p.waitForFunction(() => { const c = document.querySelector("canvas.confeti"); if (!c) return 0; const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 16) if (d[i]) n++; return n > 400; }, null, { polling: 60 }).then(() => true, () => false); await p.screenshot({ path: path.join(CAP, `p-celebra-${w}.jpg`), type: "jpeg", quality: 78 }); dice(ve, `${w}: el confeti se ve en pantalla`); await p.locator("canvas.confeti").waitFor({ state: "detached" });
  const b = await p.locator("[data-premio] dd").first().textContent(); dice(parseInt(a) < parseInt(b) && await p.locator(".medalla .ganada").count() === 1, `${w}: la insignia se voltea y se desbloquea; el contador sube de ${a} a ${b}`); await revisa(p, `${w} celebración`);
  await p.reload(); await p.locator(".medalla .ganada").waitFor(); await p.waitForTimeout(800); dice(!(await p.locator("canvas.confeti, .voltea").count()), `${w}: se celebra una sola vez`); await p.context().close(); return 1;
}
// navegación: cada enlace interno lleva a donde dice
// lo pedido el 29-12: carrusel con vida, videos con miniatura y tarjetas del glosario
async function carrusel(w, h) {
  let p = await abrir(w, h, { reducedMotion: "no-preference" }); await p.goto(B + "index.html"); await p.locator(".carrusel").scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
  const c = p.locator(".riel li").nth(w > 700 ? 1 : 0), caja = await c.boundingBox(); await p.mouse.move(caja.x + caja.width * .9, caja.y + 30, { steps: 5 }); await p.waitForTimeout(900);
  const v = await c.evaluate((li) => { const a = li.querySelector(".carta"), s = getComputedStyle(li), i = li.querySelector("img"), g = li.querySelector(".carta-gancho"), G = g.getBoundingClientRect(), R = li.getBoundingClientRect(), o = [...li.parentNode.children].filter((x) => x !== li).map((x) => +getComputedStyle(x).opacity); return { rx: parseFloat(s.getPropertyValue("--rx")), ry: parseFloat(s.getPropertyValue("--ry")), zoom: new DOMMatrix(getComputedStyle(i).transform).a, gancho: +getComputedStyle(g).opacity, cabe: G.width <= R.width * 1.12 && g.scrollHeight <= g.clientHeight + 1, sube: a.getBoundingClientRect().top < R.top, otras: Math.max(...o), arriba: a.getBoundingClientRect().top >= li.parentNode.getBoundingClientRect().top }; });
  dice(v.ry > 3 && v.ry <= 8 && Math.abs(v.rx) > 1 && Math.abs(v.rx) <= 8 && v.sube, `carrusel ${w}: la tarjeta se eleva y se inclina hacia el cursor (${v.ry}°, ${v.rx}°)`); dice(v.zoom > 1.05 && v.gancho === 1 && v.cabe && v.otras < .6 && v.arriba, `carrusel ${w}: acercamiento, pregunta completa y las demás atenuadas ${JSON.stringify(v)}`); await cap(p, `carrusel-${w}`);
  await p.mouse.move(5, 5); await p.waitForTimeout(700); dice(await c.evaluate((li) => !li.classList.contains("viva") && !li.parentNode.classList.contains("con-viva")), `carrusel ${w}: al salir todo vuelve a su sitio`); await c.locator("a").click(); await p.waitForURL(/tema-/); await p.context().close();
  p = await abrir(w, h, { hasTouch: true, isMobile: w < 1000 }); await p.goto(B + "index.html"); const t = p.locator(".riel li").first(); await t.scrollIntoViewIfNeeded(); await t.locator("a").tap(); await p.waitForTimeout(300); const primero = p.url().endsWith("index.html") && await t.evaluate((li) => li.classList.contains("viva")); await cap(p, `carrusel-tacto-${w}`); await t.locator("a").tap(); await p.waitForURL(/tema-1/); dice(primero, `carrusel ${w}: el primer toque muestra la pregunta y el segundo entra`); await p.context().close();
  p = await abrir(w, h); await p.goto(B + "index.html"); const q = p.locator(".riel li").first(); await p.locator(".riel").focus(); await p.keyboard.press("Tab"); await q.evaluate((li) => li.dispatchEvent(new PointerEvent("pointermove", { pointerType: "mouse", clientX: 60, clientY: 300 }))); dice(await q.evaluate((li) => li.classList.contains("viva") && getComputedStyle(li.querySelector(".carta-gancho")).opacity === "1" && !li.style.getPropertyValue("--ry")), `carrusel ${w}: con teclado y movimiento reducido, pregunta y brillo sin inclinación`); await p.keyboard.press("Enter"); await p.waitForURL(/tema-1/); await p.context().close();
}
// mapa de misiones: lugares, estados y enlaces de los 8 temas
async function mapa(w, h, parte = 1) { // parte 1: temas 1 a 4; parte 2: temas 5 a 8, el selector y el pulso
  const p = await abrir(w, h), q = `mapa ${w}`; let n = 0;
  for (let t = parte * 4 - 3; t <= parte * 4; t++) {
    const L = MIS.filter((m) => m[0] === String(t)), est = () => p.$$eval(".mapa li", (l) => l.map((x) => [x.className, x.querySelector(".cam-est").textContent]));
    const pon = async (d) => { await p.evaluate((d) => { localStorage.setItem("yts2", JSON.stringify(d)); }, d); await p.reload(); await p.locator(".mapa .insignia").first().waitFor(); await p.evaluate(() => document.fonts.ready); };
    await p.goto(`${B}tema-${t}.html`); await pon({}); let e = await est();
    if (e.length !== L.length + 1 || e[0][0] !== "por-hacer sigue" || e[0][1] !== "Empieza aquí" || e.slice(1).some((x) => x[0] !== "por-hacer" || x[1] !== "Por hacer")) mal(`${q} tema ${t}: estado inicial ${JSON.stringify(e)}`);
    await pon({ pos: { [L[0]]: "intro" } }); if ((await est())[0][0] !== "por-hacer sigue") mal(`${q} tema ${t}: abrir la portada no debe contar como empezar`);
    // la primera, completada; la segunda, en curso
    await pon({ insignias: { [L[0]]: "x" }, xp: { [L[0]]: { reto0: 10, juego: 100 }, [L[1]]: { reto0: 10 } } }); e = await est();
    if (e[0].join() !== "hecha,Completada · 110 XP" || e[1].join() !== "en-curso,En curso · 10 XP" || e.slice(2).some((x) => x[0] !== "por-hacer")) mal(`${q} tema ${t}: estados ${JSON.stringify(e)}`);
    if (!(await p.locator("[data-mapa-cuenta]").textContent()).startsWith(`1 de ${L.length} misiones`) || await p.locator(".tramo.andado:visible").count() !== 1) mal(`${q} tema ${t}: cuenta o sendero`);
    // geometría: todo dentro del mapa, sin taparse y con el sendero pasando por cada insignia
    for (const x of await p.evaluate(() => {
      const o = [], R = (x) => x.getBoundingClientRect(), M = R(document.querySelector(".mapa")), S = [...document.querySelectorAll(".mapa .cam-sello")].map(R), C = [...document.querySelectorAll(".mapa .cam-cartel")].map(R), toca = (a, b, m = 2) => a.left < b.right - m && b.left < a.right - m && a.top < b.bottom - m && b.top < a.bottom - m;
      [...S, ...C].forEach((r, i) => { if (r.left < M.left + 2 || r.right > M.right - 2 || r.top < M.top + 2 || r.bottom > M.bottom - 2) o.push(`el ${i < S.length ? "sello" : "cartel"} ${i % S.length + 1} se sale del mapa`); });
      S.forEach((s, i) => { if (s.width < 72 || Math.abs(s.width - s.height) > 2) o.push(`sello ${i + 1} de ${s.width}×${s.height}`); C.forEach((c, j) => { if (toca(s, c, 3)) o.push(`sello ${i + 1} y cartel ${j + 1} se tapan`); if (j > i && toca(C[i], c)) o.push(`carteles ${i + 1} y ${j + 1} se tapan`); }); S.forEach((b, j) => { if (j > i && toca(s, b)) o.push(`sellos ${i + 1} y ${j + 1} se tapan`); }); });
      const T = [...document.querySelectorAll(".mapa .tramo")].filter((x) => R(x).width), m = T[0].getScreenCTM(); T.forEach((x, i) => { const f = x.getPointAtLength(x.getTotalLength()).matrixTransform(m), s = S[i]; if (Math.hypot(f.x - s.left - s.width / 2, f.y - s.top - s.height / 2) > 4) o.push(`el sendero no llega al sello ${i + 1}`); }); if (T.length !== S.length) o.push("faltan tramos");
      document.querySelectorAll(".cam-tit").forEach((x) => { if (x.scrollWidth > x.clientWidth + 1) o.push("título cortado: " + x.textContent); }); return o; })) mal(`${q} tema ${t}: ${x}`);
    await revisa(p, `${w} mapa del tema ${t}`); if (w === 390 || w === 1440) { await p.locator(".mapa").scrollIntoViewIfNeeded(); await cap(p, `mapa-${t}-${w}`); }
    // todo hecho: el siguiente es el desafío
    await pon({ insignias: Object.fromEntries(L.map((m) => [m, "x"])) }); e = await est(); if (e.at(-1).join() !== "por-hacer sigue,Sigue aquí" || !(await p.locator("[data-mapa-cuenta]").textContent()).startsWith("¡Completaste las")) mal(`${q} tema ${t}: al completar todo ${JSON.stringify(e.at(-1))}`);
    // ninguna misión está bloqueada
    for (const x of await p.evaluate(async (L) => { const o = []; for (const [i, a] of [...document.querySelectorAll(".mapa a")].entries()) { a.scrollIntoView({ block: "center", behavior: "instant" }); for (const c of [".cam-sello", ".cam-cartel"]) { const b = a.querySelector(c).getBoundingClientRect(), e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); if (e?.closest("a") !== a) o.push(`${c} ${i + 1} no se puede tocar`); } if (a.getAttribute("href") !== L[i]) o.push(`el nodo ${i + 1} lleva a ${a.getAttribute("href")}`); } return o; }, [...L.map((m) => `mision-${m.replace(".", "-")}.html`), `desafio-${t}.html`])) mal(`${q} tema ${t}: ${x}`); n += L.length + 1;
    if (t === 5) for (const [i, m] of [...L, "D" + t].entries()) { await p.goto(`${B}tema-${t}.html`); await p.locator(".mapa a").nth(i).click(); await p.waitForURL(m[0] === "D" ? /desafio-/ : new RegExp(`mision-${m.replace(".", "-")}`)); }
  }
  if (parte === 1) { await p.context().close(); dice(true, `${q}: ${n} nodos de los temas 1 a 4`); return n; }
  // el selector 1 a 8 lleva directo al mapa del otro tema, con el mapa a la vista
  await p.goto(B + "tema-1.html"); await p.locator(".num").nth(4).click(); await p.waitForURL(/tema-5\.html#mapa/); await p.waitForTimeout(150); const y = await p.evaluate(() => [document.querySelector("#h-mapa").getBoundingClientRect().top, document.querySelector(".numeros").getBoundingClientRect().bottom, innerHeight]); dice(y[0] >= y[1] - 1 && y[0] < y[2] * .5, `${q}: el selector de temas abre el mapa del tema 5 (${y.map(Math.round)})`);
  await p.context().close(); dice(true, `${q}: ${n} nodos de los temas 5 a 8`); return n;
}
// la misión en curso late suave; con movimiento reducido, anillo quieto (grupo w6: la animación va en tiempo real)
async function pulso(w, h) {
  const d = JSON.stringify({ xp: { 1.2: { reto0: 10 } } }), r = []; let fps = 0;
  for (const reducedMotion of ["reduce", "no-preference"]) { const p = await abrir(w, h, { reducedMotion }); await p.goto(B + "tema-1.html"); await p.evaluate((d) => localStorage.setItem("yts2", d), d); await p.reload(); await p.locator(".en-curso .insignia").waitFor(); r.push(await p.locator(".en-curso .cam-sello").evaluate((s) => getComputedStyle(s, "::before").animationName)); await p.locator(".mapa").scrollIntoViewIfNeeded(); fps = await p.evaluate(() => new Promise((ok) => { let n = 0; const t0 = performance.now(); (function f(t) { n++; t - t0 < 1500 ? requestAnimationFrame(f) : ok(Math.round(n / (t - t0) * 1000)); })(t0); })); await p.locator(".mapa a").nth(1).focus(); await p.keyboard.press("Enter"); await p.waitForURL(/mision-1-2/); await p.context().close(); }
  dice(r.join() === "none,pulso", `mapa ${w}: la misión en curso late suave (${fps} cuadros por segundo); con movimiento reducido no; se entra con el teclado`); return 1;
}
async function paginaVideos(w, h) {
  const p = await abrir(w, h), fuera = []; p.on("request", (r) => { if (!r.url().startsWith(B)) fuera.push(r.url()); }); await p.goto(B + "videos.html"); const n = await p.locator(".vtarj").count();
  dice(n === 75 && !fuera.length, `videos ${w}: ${n} miniaturas, sin pedir nada a YouTube`); const ve = p.locator(".vtarj:visible"), rejilla = () => p.evaluate(() => { const L = [...document.querySelectorAll(".vgrupo li")].filter((x) => x.offsetParent).map((x) => x.getBoundingClientRect()); return [new Set(L.map((r) => Math.round(r.left))).size, new Set(L.map((r) => Math.round(r.top))).size, Math.round((Math.max(...L.map((r) => r.right)) - Math.min(...L.map((r) => r.left))) / document.documentElement.clientWidth * 100)].join("x"); });
  const G = await rejilla(), espera = w >= 1000 ? /^3x2x9\d/ : w >= 640 ? /^2x3x9\d/ : /^1x6x9\d/; dice(espera.test(G) && await ve.count() === 6, `videos ${w}: grilla (columnas x filas x % del ancho) ${G}`); await revisa(p, `${w} videos`); await cap(p, `videos-${w}`);
  let malas = 0, vistos = 0; for (const [t, total] of [["clase", 27], ["corto", 46], ["evaluacion", 2]]) { await p.locator(`[data-vtipo="${t}"]`).click(); let suma = 0; for (let g = 1; ; g++) { await listas(p); suma += await ve.count(); malas += await p.evaluate(() => [...document.querySelectorAll(".vtarj img")].filter((i) => i.offsetParent && i.complete && (i.naturalWidth < 300 || Math.abs(i.clientWidth / i.clientHeight - i.naturalWidth / i.naturalHeight) > .03)).length); if (g === 1) { await revisa(p, `${w} videos ${t}`); await cap(p, `videos-${t}-${w}`); } const s = p.locator('[data-pag="sig"]'); if (!(await s.isVisible()) || await s.isDisabled()) break; await s.click(); } if (suma !== total) mal(`videos ${w}: ${t} muestra ${suma} de ${total}`); vistos += suma; } dice(vistos === 75 && !malas, `videos ${w}: pasando páginas se ven los 75, con su miniatura completa`); await p.locator('[data-vtipo="clase"]').click();
  await p.locator("[data-vid]").selectOption("4"); dice(await p.locator(".vtarj:visible").count() === 4 && (await p.locator("[data-vid-cuenta]").textContent()) === "4 videos", `videos ${w}: el filtro deja solo las clases del tema 4`); await revisa(p, `${w} videos tema 4`); await cap(p, `videos-t4-${w}`); await p.locator("[data-vid]").selectOption("");
  const v = p.locator(".vtarj").nth(1), id = await v.getAttribute("data-video"); await v.click(); const f = p.locator("dialog iframe"); await f.waitFor(); dice((await f.getAttribute("src")).startsWith("https://www.youtube-nocookie.com/embed/" + id) && await p.locator("dialog").getByRole("link", { name: "Ir a la misión 1.2" }).isVisible(), `videos ${w}: se abre en una ventana con enlace a su misión`); const cb = await p.locator("dialog").boundingBox(); const vm = await p.locator("dialog .video-marco").boundingBox(); if (cb.y < 0 || cb.y + cb.height > h + 1 || cb.x < 0 || vm.x + vm.width > cb.x + cb.width - 8) mal(`videos ${w}: la ventana no cabe`); await p.waitForTimeout(1500); await cap(p, `videos-abierto-${w}`);
  await p.keyboard.press("Escape"); dice(!(await p.locator("iframe").count()), `videos ${w}: al cerrar se detiene`); await p.context().close();
}
async function tarjetas(w, h) {
  const p = await abrir(w, h, { reducedMotion: "no-preference" }); await p.goto(B + "glosario.html"); dice(await p.locator(".mazo").count() === 8, `tarjetas ${w}: 8 mazos`); await revisa(p, `${w} mazos`); await cap(p, `mazos-${w}`);
  for (let t = 1; t <= 8; t++) { const dice1 = parseInt(await p.locator(`[data-mazo="${t}"] small`).textContent()); await p.locator(`[data-mazo="${t}"]`).click(); const S = await p.$$eval("[data-mazo]", (l) => l.map((b) => [b.dataset.mazo, parseInt(b.querySelector("small").textContent)])); if (S.length !== MIS.filter((m) => m[0] === String(t)).length + 1 || S.at(-1)[1] !== dice1) mal(`tarjetas ${w}: tema ${t} ${JSON.stringify(S)}`); if (t === 4) { await revisa(p, `${w} subtemas`); await cap(p, `subtemas-${w}`); } for (const [k, c] of S) { await p.locator(`[data-mazo="${k}"]`).click(); if ((await p.locator(".sesion [role=status]").textContent()) !== `Tarjeta 1 de ${c}`) mal(`tarjetas ${w}: ${k} anuncia ${c} y no los muestra`); await p.getByRole("button", { name: "Elegir otro subtema" }).click(); } await p.getByRole("button", { name: "Ver los 8 temas" }).click(); } dice(true, `tarjetas ${w}: en los 8 temas, cada subtema ofrece todas las tarjetas que anuncia`);
  await p.locator('[data-mazo="1"]').click(); await p.locator('[data-mazo="1.1"]').click(); const vistas = []; let mal1 = null, vuelve = 0;
  for (let i = 0; i < 40 && !(await p.locator(".sesion-fin").count()); i++) {
    const t = await p.locator(".cara-t").textContent(); vistas.push(t); if (await p.locator(".sesion .fila").isVisible()) mal("tarjetas: los botones salen antes de girar");
    await p.locator(".volteo button").click(); if (!i) { await p.waitForTimeout(800); const d = await p.locator(".dorso").evaluate((e) => ({ t: e.querySelector(".cara-d").textContent, cabe: e.scrollHeight <= e.clientHeight + 6 })); dice(d.t.length > 15 && d.cabe, `tarjetas ${w}: gira y muestra la definición`); await revisa(p, `${w} tarjeta girada`); await cap(p, `tarjeta-${w}`); }
    if (i === 0) { mal1 = t; await p.getByRole("button", { name: "Repasar otra vez" }).click(); await p.waitForTimeout(500); await cap(p, `tarjeta-frente-${w}`); } else { if (t === mal1) vuelve = i; await p.getByRole("button", { name: "Lo sé" }).click(); }
  }
  dice(vuelve === 4 && vistas.length === 17 && new Set(vistas).size === 16, `tarjetas ${w}: la que no se sabe vuelve tras 3 tarjetas (${vuelve})`); await p.mouse.move(2, 2); await p.waitForTimeout(1800); dice(/Supiste 15 de 16/.test(await p.locator(".sesion-fin").textContent()) && /16 XP/.test(await p.locator("[data-xp]").textContent()), `tarjetas ${w}: pasan las 16 y suman 16 XP`); await revisa(p, `${w} fin de repaso`); await cap(p, `tarjetas-fin-${w}`);
  await p.reload(); dice((await p.locator('[data-mazo="1"]').textContent()).includes("Sabes 16 de"), `tarjetas ${w}: el progreso queda guardado`); await p.locator('[data-mazo="1"]').click(); await p.locator('[data-mazo="todo-1"]').click(); await p.getByRole("button", { name: "Solo las que me faltan: 50" }).click(); dice((await p.locator(".sesion [role=status]").textContent()) === "Tarjeta 1 de 50", `tarjetas ${w}: se pueden repasar solo las que faltan`); await p.context().close();
}
async function intro(w, h) {
  const nuevo = (extra) => abrir(w, h, { reducedMotion: "no-preference", ...extra }, false, true), listo = (p) => p.waitForFunction(() => !document.querySelector(".intro-capa") && !document.documentElement.classList.contains("intro"), null, { timeout: 12000 }), va = (p) => p.locator(".intro-capa").waitFor({ timeout: 4000 });
  let p = await nuevo(); await p.goto(B + "index.html"); await va(p); const t0 = Date.now(), caja = await p.locator(".intro-saltar").boundingBox();
  dice(await p.getByRole("button", { name: "Saltar intro" }).isVisible() && await p.evaluate(() => document.querySelector(".intro-capa").contains(document.activeElement) && document.querySelector("main").inert), `intro ${w}: «Saltar intro» se ve desde el inicio`);
  const b = caja; if (!b || b.x < 0 || b.x + b.width > w || b.y + b.height > h || b.height < 44) mal(`intro ${w}: el botón no cabe`); await listo(p); const dura = (Date.now() - t0) / 1000;
  dice(dura < 8.2, `intro ${w}: termina sola en ${dura.toFixed(1)} s`); dice(await p.evaluate(() => !document.querySelector("main").inert && getComputedStyle(document.querySelector(".marca img")).visibility === "visible" && getComputedStyle(document.querySelector(".logo-grande")).opacity === "1" && document.querySelector('meta[name="theme-color"]').content === "#04121A"), `intro ${w}: Inicio queda completo`);
  for (let k = 0; k < 3; k++) { await p.reload(); await va(p); await p.keyboard.press("Escape"); await listo(p); } dice(true, `intro ${w}: sale en cada recarga (3 seguidas)`); await p.goto(B + "index.html"); await va(p); await p.keyboard.press("Escape"); await listo(p); await p.locator(".menu a").first().click(); await p.waitForURL(/videos/); await p.locator(".marca").click(); await p.waitForURL(/index/); await p.waitForTimeout(300); dice(await p.locator(".intro-capa").count() === 0, `intro ${w}: al volver con un enlace no se repite`); await p.goto(B + "index.html"); await va(p); await p.keyboard.press("Escape"); await listo(p); await p.locator("[data-continuar]").click(); await p.waitForURL(/mision-1-1/); dice(true, `intro ${w}: Empezar lleva a la 1.1`); await p.context().close();
  for (const [n, f] of [["el botón", (p) => p.locator(".intro-saltar").click()], ["Esc", (p) => p.keyboard.press("Escape")], ["un clic", (p) => p.mouse.click(40, h / 2)], ["Tab y Enter", async (p) => { await p.keyboard.press("Tab"); const foco = await p.evaluate(() => `${document.activeElement.tagName}.${document.activeElement.className} (intro ${document.querySelector(".intro-capa") ? "abierta" : "ya cerrada"})`); if (!foco.startsWith("BUTTON.intro-saltar ")) mal(`intro: Tab no llega a «Saltar intro»: ${foco}`); await p.keyboard.press("Enter"); }]]) { p = await nuevo(); await p.goto(B + "index.html"); await va(p); await p.waitForTimeout(500); await f(p); const t = Date.now(); await listo(p); const s = Date.now() - t; dice(s < 1500 && p.url().endsWith("index.html"), `intro ${w}: ${n} la salta`); await p.context().close(); }
  p = await nuevo({ reducedMotion: "reduce" }); await p.goto(B + "index.html"); await va(p); const t1 = Date.now(), quieto = await p.locator(".intro-lienzo").count() === 0 && await p.locator(".intro-logo.ve").count() === 1; await cap(p, `intro-reducida-${w}`); await listo(p); dice(quieto && Date.now() - t1 < 2500, `intro ${w}: con movimiento reducido, logo fijo 1 s`); await p.context().close();
  p = await nuevo(); await p.route(/\/intro\.js/, (r) => r.fulfill({ contentType: "text/javascript", body: "" })); await p.goto(B + "index.html"); await p.waitForTimeout(3300); dice(!(await p.evaluate(() => document.documentElement.classList.contains("intro"))), `intro ${w}: si no carga, Inicio aparece igual`); await p.context().close();
}
async function enlaces() {
  const p = await abrir(1280, 800); let n = 0; const ids = {}, vistos = new Set();
  for (const u of fs.readdirSync(SITIO).filter((f) => f.endsWith(".html"))) { const t = fs.readFileSync(path.join(SITIO, u), "utf8"); ids[u] = new Set([...t.matchAll(/\sid="([^"]+)"/g)].map((x) => x[1])); }
  for (const u of Object.keys(ids)) {
    await p.goto(B + u); const L = await p.$$eval("a[href]", (l) => l.map((a) => [a.getAttribute("href"), (a.querySelector(".carta-num") ?? a).textContent.trim(), a.className, a.getAttribute("aria-label") ?? "", a.dataset.sub ?? ""]));
    for (const [r, t, cl, ar, sub] of L) { if (/^(https?:|#)/.test(r)) continue; n++; const [a, id] = r.split("#"); if (!ids[a]) mal(`${u}: enlace roto ${r}`); else if (id && !ids[a].has(id)) mal(`${u}: ancla rota ${r}`);
      const cod = sub || (/glo-cod/.test(cl) ? t : ""); if (/^\d\.\d$/.test(cod) && a !== `mision-${cod.replace(".", "-")}.html`) mal(`${u}: «${cod}» lleva a ${r}`); if (/^D\d$/.test(cod) && a !== `desafio-${cod[1]}.html`) mal(`${u}: ${cod} lleva a ${r}`);
      if (/\bnum\b/.test(cl) && a !== `tema-${ar.match(/\d/)[0]}.html`) mal(`${u}: el número ${ar} lleva a ${r}`); if (/\bcarta\b/.test(cl) && a !== `tema-${t.match(/\d/)[0]}.html`) mal(`${u}: la tarjeta ${t} lleva a ${r}`); vistos.add(a); }
  }
  dice(true, `${n} enlaces de navegación en ${Object.keys(ids).length} páginas; llegan a ${vistos.size} páginas`); const sin = Object.keys(ids).filter((u) => !vistos.has(u)); if (sin.length) mal("páginas sin enlace: " + sin.join(", ")); await p.context().close(); return n;
}
// grupos independientes: se lanzan a la vez en procesos distintos (ver probar_v2.ps1)
// control final: un estudiante nuevo hace todo el recorrido, de la intro al carrusel; deja las capturas en revision/control/
async function recorrido(w, h) {
  const DIR = path.join(RAIZ, "revision", "control"); fs.mkdirSync(DIR, { recursive: true }); let n = 0;
  const p = await abrir(w, h, { reducedMotion: "no-preference" }, false, true), q = `recorrido ${w}`, foto = async (t) => { n++; await listas(p); await p.screenshot({ path: path.join(DIR, `${String(n).padStart(2, "0")}-${t}-${w}.jpg`), type: "jpeg", quality: 80 }); };
  // 1 · intro y «Saltar»
  await p.goto(B + "index.html"); await p.locator(".intro-capa").waitFor(); await p.waitForTimeout(1500); await foto("intro"); await p.locator(".intro-saltar").click(); await p.waitForFunction(() => !document.querySelector(".intro-capa") && !document.documentElement.classList.contains("intro")); await p.waitForTimeout(500); await foto("inicio"); dice(true, `${q}: la intro se salta y queda Inicio`);
  // 2 · Empezar lleva a la 1.1
  await p.locator("[data-continuar]").click(); await p.waitForURL(/mision-1-1\.html/); await foto("mision"); dice(true, `${q}: Empezar abre la 1.1`);
  // 3 · la misión completa con sus bloques y retos; el primero con un error y repetido
  const D = J("v2/misiones/1.1.json"), R = { ...D.retos, ...D.retosBloque }, K = [...Object.keys(D.retos), ...Object.keys(D.retosBloque ?? {})], xp = async () => { let a = "", b = await p.locator("[data-xp]").textContent(); while (a !== b) { await p.waitForTimeout(150); a = b; b = await p.locator("[data-xp]").textContent(); } return +(b.match(/(\d+) XP/) ?? [0, 0])[1]; }; let retos = 0, pantallas = 0;
  const juego = async () => { for (const [i, ro] of D.juego.rondas.entries()) { for (let k = 0; k < ro.items.length; k++) { const t = await p.locator(".carta-juego").textContent(); await p.locator(`.cesto[data-g="${ro.items.find((x) => x.t === t).g}"] button`).click(); } if (!i) await foto("minijuego"); if (i < D.juego.rondas.length - 1) await p.getByRole("button", { name: "Siguiente ronda" }).click(); } await p.getByRole("button", { name: D.juego.boton_fin }).click(); };
  for (;;) {
    const id = await p.evaluate(() => document.querySelector(".pantalla:not([hidden])").id); pantallas++; await p.waitForTimeout(450); await revisa(p, `${w} recorrido ${id}`); if (id === "juego") await juego(); if (await p.locator("#" + id).getAttribute("data-paso") === "4") break; if (pantallas > 60) throw new Error("no llega al repaso");
    const r = id.match(/^reto-(\d+)$/); if (pantallas === 3) await foto("bloque");
    if (r) { const c = p.locator("#" + id), Q = R[K[r[1] - 1]]; await resuelve(p, c, Q, retos > 0); await c.locator(".fin-reto").waitFor(); if (!retos++) { const a = await xp(); await foto("reto"); await c.getByRole("button", { name: "Jugar de nuevo" }).click(); await resuelve(p, c, Q, true); await c.locator(".fin-reto").waitFor(); const b = await xp(); dice(b > a, `${q}: «Jugar de nuevo» mejora de ${a} a ${b} XP`); } }
    await p.locator('.mandos [data-ir="sig"]').click(); await p.waitForFunction((v) => document.querySelector(".pantalla:not([hidden])").id !== v, id);
  }
  dice(retos === K.length, `${q}: ${pantallas} pantallas y ${retos} retos de la 1.1`);
  await p.locator('[data-paso-ir="4"]').click(); await p.waitForTimeout(600); await foto("quiz"); await respondeQuiz(p, J("quiz/1.1.json")); await p.locator("canvas.confeti").waitFor({ state: "detached" });
  // 4 · se desbloquea la insignia
  await p.getByRole("button", { name: "Ver mi recompensa" }).click(); await p.locator(".medalla.voltea").waitFor(); await p.waitForTimeout(1200); await foto("celebracion"); await p.locator(".medalla .ganada").waitFor(); await p.locator("canvas.confeti").waitFor({ state: "detached" }); dice(await p.locator(".medalla .ganada").count() === 1, `${q}: insignia de la 1.1 desbloqueada`); await foto("insignia");
  // 5 · mapa
  await p.goto(B + "tema-1.html#mapa"); await p.locator(".mapa .hecha").waitFor({ state: "attached" }); await p.waitForTimeout(400); const e = await p.$$eval(".mapa li", (l) => l.map((x) => x.className)); dice(e[0] === "hecha" && e[1] === "por-hacer sigue", `${q}: el mapa marca la 1.1 y propone la 1.2`); await foto("mapa");
  // 6 · un video
  await p.goto(B + "videos.html"); await p.locator(".vtarj").nth(1).click(); await p.locator("dialog iframe").waitFor(); await p.waitForTimeout(1800); await p.screenshot({ path: path.join(DIR, `${String(++n).padStart(2, "0")}-video-${w}.jpg`), type: "jpeg", quality: 80 }); await p.keyboard.press("Escape"); dice(!(await p.locator("iframe").count()), `${q}: el video abre y se cierra`);
  // 7 · repaso del glosario
  await p.goto(B + "glosario.html"); await p.locator('[data-mazo="1"]').click(); await p.locator('[data-mazo="1.1"]').click(); await p.locator(".volteo button").click(); await p.waitForTimeout(800); await foto("repaso"); for (let i = 0; i < 40 && !(await p.locator(".sesion-fin").count()); i++) { if (i) await p.locator(".volteo button").click(); await p.getByRole("button", { name: "Lo sé" }).click(); } dice(/Supiste 16 de 16/.test(await p.locator(".sesion-fin").textContent()), `${q}: repaso de las 16 tarjetas de la 1.1`);
  // 8 · carrusel
  await p.goto(B + "index.html"); await p.locator(".intro-saltar").click(); await p.waitForFunction(() => !document.querySelector(".intro-capa")); await p.locator(".carrusel").scrollIntoViewIfNeeded(); await p.waitForTimeout(1200); const c = p.locator(".riel li").nth(w > 700 ? 1 : 0), b = await c.boundingBox(); await p.mouse.move(b.x + b.width * .7, b.y + 40, { steps: 5 }); await p.waitForTimeout(900); dice(await c.evaluate((l) => l.classList.contains("viva")), `${q}: la tarjeta del carrusel cobra vida`); await foto("carrusel");
  await p.context().close(); return pantallas;
}
// lo pedido el 30-12: un solo botón, tema siempre a la vista, reto que solo deja marcada la correcta, foto en cada pregunta, porcentaje en la insignia
async function cambios(w, h, parte) { // parte 1: temas 1 a 4; parte 2: temas 5 a 8; parte 3: páginas de tema, retos, insignias y cabecera
  const p = await abrir(w, h), q = `cambios ${w}`; let n = 0;
  const fijoArriba = async (u) => { const r = await p.evaluate(async () => { scrollTo(0, 1e6); await new Promise(requestAnimationFrame); const e = document.querySelector(".tema-fijo"), t = e?.querySelector(".tf-tit"), a = e?.getBoundingClientRect(); return !e ? "no hay título fijo" : a.top < 0 || a.bottom > innerHeight * .4 ? `el título queda en ${Math.round(a.top)}` : t.getBoundingClientRect().right > document.documentElement.clientWidth || !e.contains(document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2)) && !document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2).closest(".pasos-fila,.cab-fija,.franja-fija") ? "título tapado o cortado" : ""; }); if (r) mal(`${q} ${u}: ${r}`); n++; };
  if (parte < 3) for (const m of MIS.filter((m) => (m < "5") === (parte === 1))) {
    await p.goto(`${B}mision-${m.replace(".", "-")}.html`); const V = await p.locator("button:visible, a.boton:visible").allTextContents(), L = V.map((x) => x.trim()).filter((x) => /^(Empezar la misión|Siguiente|Anterior)$/.test(x)); if (L.join() !== "Empezar la misión") mal(`${q} ${m}: al empezar se ven ${JSON.stringify(L)}`);
    if (!(await p.locator(".tema-fijo").textContent()).startsWith("Tema " + m[0] + m)) mal(`${q} ${m}: el título fijo dice «${await p.locator(".tema-fijo").textContent()}»`);
    await p.locator('.mandos [data-ir="sig"]').click(); if ((await p.locator('.mandos [data-ir="sig"]').textContent()).trim() === "Empezar la misión" || !(await p.locator('.mandos [data-ir="ant"]').isVisible())) mal(`${q} ${m}: después del inicio los botones no cambian`);
    await p.evaluate(() => { const L = [...document.querySelectorAll(".pantalla[data-paso='1']")]; location.hash = L.sort((a, b) => b.innerHTML.length - a.innerHTML.length)[0].id; }); await p.waitForTimeout(60); await fijoArriba("misión " + m);
    // las 5 fotos del quiz cargan, tienen descripción y crédito, y no se repiten
    const F = await p.evaluate(async () => { const Q = JSON.parse(document.querySelector("#datos").textContent).quiz; return Promise.all(Q.map(async (x) => { const i = new Image(); i.src = "recursos/img/" + x.foto.k + "-640.webp"; const ok = await i.decode().then(() => i.naturalWidth >= 320, () => false); return [x.foto.k, ok && x.foto.alt.length > 10 && !!x.foto.autor && !!x.foto.lic]; })); }); if (F.length !== 5 || F.some((x) => !x[1]) || new Set(F.map((x) => x[0])).size !== 5) mal(`${q} ${m}: fotos del quiz ${JSON.stringify(F)}`);
    await p.locator('[data-paso-ir="4"]').click(); await p.evaluate(() => scrollTo(0, 0)); await listas(p); const i = await p.locator(".quiz-foto img").boundingBox(); if (!i || i.width < 180 || i.height < 90) mal(`${q} ${m}: la foto del quiz mide ${JSON.stringify(i)}`); await revisa(p, `${w} ${m} quiz`); if (m === "1.1" || m === "6.2") await cap(p, `quiz-foto-${m}-${w}`);
  }
  if (parte === 3) for (let t = 1; t <= 8; t++) for (const u of ["tema-", "desafio-"]) { await p.goto(`${B}${u}${t}.html`); await fijoArriba(u + t); }
  dice(true, `${q}: ${n} páginas con el tema siempre a la vista${parte < 3 ? ", un solo botón al empezar y foto en cada pregunta del quiz" : ""}`); if (parte < 3) { await p.context().close(); return n; }
  // retos: la equivocada avisa, se suelta sola y no queda marcada ni bloqueada
  for (const [m, tipo] of [["1.3", "marca"], ["1.1", "clasifica"], ["3.2", "balance"], ["3.1", "cadena"]]) {
    const M = J("v2/misiones", m + ".json"), T = [...Object.entries(M.retos), ...Object.entries(M.retosBloque ?? {})], k = T.findIndex((x) => (x[1].tipo ?? "clasifica") === tipo); if (k < 0) { mal(`${q}: sin reto ${tipo} en ${m}`); continue; }
    const Q = T[k][1], c = p.locator("#reto-" + (k + 1)); await p.goto(`${B}mision-${m.replace(".", "-")}.html#reto-${k + 1}`); let b;
    if (tipo === "marca") b = c.getByRole("button", { name: Q.opciones.find((o) => !o.ok).t, exact: true }); else if (tipo === "cadena") b = c.getByRole("button", { name: Q.trampas[0].t, exact: true }); else if (tipo === "balance") b = c.getByRole("group", { name: Q.favor[0], exact: true }).getByRole("button", { name: "En contra" }); else b = c.getByRole("group", { name: Q.items[0].t, exact: true }).getByRole("button", { name: Q.grupos[(Q.items[0].g + 1) % Q.grupos.length], exact: true });
    b = await b.elementHandle(); // la marca ✗ cambia el nombre del botón: se sigue el elemento, no el nombre
    await b.click(); const avisa = await b.evaluate((e) => e.classList.contains("mal")); await p.waitForTimeout(1400); const libre = await b.evaluate((e) => !e.classList.contains("mal") && !e.classList.contains("bien") && !e.disabled); dice(avisa && libre && await c.locator(".mal:is(button)").count() === 0, `${q}: en el reto «${tipo}» la respuesta equivocada no queda seleccionada`);
  }
  // porcentaje al pasar por la insignia
  await p.evaluate(() => localStorage.setItem("yts2", JSON.stringify({ xp: { 1.1: { reto0: 10, reto1: 10, juego: 80 } } }))); 
  await p.goto(B + "tema-1.html"); const pasa = async (l) => { await l.scrollIntoViewIfNeeded(); await p.waitForTimeout(200); await p.mouse.move(2, 2); await l.hover(); }; await pasa(p.locator(".cam-sello .insignia").first()); const g = p.locator(".pista-pct"); dice(await g.isVisible() && /^[1-9]\d? % de avance$/.test(await g.textContent()), `${q}: en el mapa, la insignia dice «${await g.textContent()}»`); const gb = await g.boundingBox(); if (gb.x < 0 || gb.x + gb.width > w || gb.y < 0) mal(`${q}: el globo se sale`);
  const enMapa = await g.textContent(); await p.goto(B + "progreso.html"); await pasa(p.locator(".insignias .insignia").first()); dice((await g.textContent()) === enMapa && (await p.locator(".insignias li").first().textContent()).includes(enMapa.replace(" de avance", "")), `${q}: en Mi progreso dice lo mismo`); await p.mouse.move(1, 1); dice(!(await g.isVisible()), `${q}: al salir, el globo se quita`);
  // cabecera: el menú se ve en todos los anchos
  dice(await p.locator(".menu a:visible").count() === 3 && await p.locator("header input").count() === 0, `${q}: Videos, Glosario y Mi progreso a la vista`); await p.context().close(); return n;
}
// lo pedido el 31-12: botones dentro del panel, menú sin repetir, cada número a su tema y sonido que de verdad suena
async function pedido(w, h, parte) { // parte 1: botones y sonido; parte 2: menú y números
  const p = await abrir(w, h), q = `pedido ${w}`; let n = 0;
  // el sonido se mide de verdad: se cuentan las notas y el volumen que salen al parlante
  await p.addInitScript(() => { window.NOTAS = []; const T = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (t) { window.NOTAS.push(this.frequency.value); return T.call(this, t); }; });
  if (parte === 1) { for (const m of MIS) { await p.goto(`${B}mision-${m.replace(".", "-")}.html#resumen`); await p.locator("#resumen").waitFor(); for (const y of [0, 1e6]) { const x = await p.evaluate(async (y) => { scrollTo(0, y); await new Promise(requestAnimationFrame); const M = document.querySelector(".mision").getBoundingClientRect(), o = []; for (const b of document.querySelectorAll('.mandos button')) { const r = b.getBoundingClientRect(); if (!r.width) continue; if (r.left < M.left || r.right > M.right + .5 || r.top < M.top || r.bottom > M.bottom + .5) o.push(b.textContent.trim() + " fuera del panel"); if (r.bottom > innerHeight + 1 && y === 0) o.push(b.textContent.trim() + " no se ve"); if (r.height > 62) o.push(b.textContent.trim() + " en dos líneas"); } return o; }, y); for (const t of x) mal(`${q} ${m}: ${t}`); } n++; }
  dice(true, `${q}: en ${n} misiones los botones van dentro del panel`); }
  if (parte === 2) { for (const u of ["index", "tema-3", "desafio-4", "mision-6-2", "mision-1-1", "videos", "glosario", "progreso"]) for (let k = 1; k <= 8; k++) { await p.goto(`${B}${u}.html`); if (k % 2) await p.keyboard.press(String(k)); else await p.evaluate((k) => { (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent("keydown", { key: String(k), code: "Numpad" + k, bubbles: true, cancelable: true })); }, k); await p.waitForURL(new RegExp(`tema-${k}\\.html`), { timeout: 5000 }).catch(() => mal(`${q} ${u}: la tecla ${k} no lleva a su tema`)); n++; }
    await p.goto(B + "glosario.html"); await p.locator("#q").pressSequentially("ods 13"); dice(p.url().endsWith("glosario.html") && (await p.locator("#q").inputValue()) === "ods 13", `${q}: las teclas 1 a 8 llevan a su tema, y al escribir en la búsqueda no`);
    for (const u of ["index", "tema-3", "desafio-4", "mision-6-2", "videos", "glosario", "progreso"]) { await p.goto(`${B}${u}.html`); await p.waitForTimeout(60); const t = await p.evaluate(() => ["Videos", "Glosario", "Mi progreso"].map((x) => [...document.querySelectorAll("a:not(h1 *), button")].filter((e) => e.offsetParent && e.textContent.trim() === x).length)); if (t.join() !== "1,1,1") mal(`${q} ${u}: Videos, Glosario y Mi progreso salen ${t} veces`); if (await p.locator(".num:visible").count() !== 8) mal(`${q} ${u}: hay ${await p.locator(".num:visible").count()} números`); for (let k = 0; k < 8; k++) { await p.goto(`${B}${u}.html`); await p.locator(".num").nth(k).click(); await p.waitForURL(new RegExp(`tema-${k + 1}\\.html`)); if (!(await p.locator(".num[aria-current]").textContent()).trim().startsWith(String(k + 1))) mal(`${q} ${u}: el ${k + 1} no queda marcado`); n++; } }
  for (let k = 1; k <= 8; k++) { await p.goto(B + "index.html"); await p.locator(".lp" + k).click(); await p.waitForURL(new RegExp(`tema-${k}\\.html`)); } dice(true, `${q}: desde 7 páginas y desde el logo, cada número lleva a su tema`); await p.context().close(); return n; }
  const suena = async () => { await p.waitForTimeout(350); return p.evaluate(() => window.NOTAS.splice(0).length); }, son = p.locator(".mandos [data-sonido]"), R1 = J("v2/misiones/1.3.json"), T = [...Object.entries(R1.retos), ...Object.entries(R1.retosBloque ?? {})], k = T.findIndex((x) => x[1].tipo === "marca"), Q = T[k][1], c = p.locator("#reto-" + (k + 1)), da = (o) => c.getByRole("button", { name: o.t, exact: true }).click();
  await p.goto(`${B}mision-1-3.html#reto-${k + 1}`); await da(Q.opciones.find((o) => !o.ok)); const callado = await suena(); await son.click(); const prende = await suena(); await p.waitForTimeout(1200); await da(Q.opciones.find((o) => !o.ok)); const error = await suena(); await p.waitForTimeout(1200); await da(Q.opciones.find((o) => o.ok)); const acierto = await suena(); await p.locator('.mandos [data-ir="sig"]').click(); const pasa = await suena(); await p.goto(`${B}mision-1-3.html#quiz`); const sigue = await son.getAttribute("aria-pressed"); await p.locator("[data-quiz] .opcion").first().click(); const quiz = await suena(); await son.click(); await p.locator("[data-quiz] .boton").last().click(); await p.locator("[data-quiz] .opcion").first().click(); const apagado = await suena();
  dice(!callado && prende && error && acierto && pasa && quiz && sigue === "true" && !apagado, `${q}: sonido: apagado ${callado}; al activar ${prende} notas, error ${error}, acierto ${acierto}, pasar de pantalla ${pasa}, quiz ${quiz}; al apagarlo ${apagado}`); await p.context().close(); return n;
}
// barra de desplazamiento gruesa y carrusel que avanza con el mouse
async function barra(w, h) {
  const p = await abrir(w, h, { reducedMotion: "no-preference" }), q = `barra ${w}`; await p.goto(B + "index.html"); await p.locator(".carrusel").scrollIntoViewIfNeeded(); await p.waitForTimeout(1300);
  dice(await p.evaluate(() => getComputedStyle(document.documentElement, "::-webkit-scrollbar").width) === "20px", `${q}: la barra de la página mide 20 px`);
  const T = p.locator(".riel-pos"), S = p.locator(".riel-pos span"), x = () => p.$eval(".riel", (r) => Math.round(r.scrollLeft)), max = await p.$eval(".riel", (r) => r.scrollWidth - r.clientWidth), b = await S.boundingBox(), t = await T.boundingBox(); if (t.height < 24) mal(`${q}: la barra del carrusel mide ${t.height}`);
  await p.mouse.move(b.x + 40, b.y + b.height / 2); await p.mouse.down(); await p.mouse.move(b.x + 200, b.y + 5, { steps: 6 }); const medio = await x(), sigue = Math.abs((await S.boundingBox()).x - b.x - 160); await p.mouse.move(b.x + 2000 > w ? w - 3 : b.x + 2000, b.y + 5, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(700);
  dice(medio > 200 && sigue < 8 && max - (await x()) < 3, `${q}: la barra del carrusel se arrastra y sigue al cursor (${medio} → ${await x()} de ${max})`); await p.mouse.click(t.x + 6, t.y + t.height / 2); await p.waitForTimeout(700); dice((await x()) < 3, `${q}: tocar el inicio de la barra vuelve al tema 1`);
  const r = await p.locator(".riel").boundingBox(), y = r.y + r.height / 2; await p.mouse.move(r.x + r.width / 2, y, { steps: 4 }); await p.waitForTimeout(400); const quieto = await x(); await p.mouse.move(r.x + r.width - 30, y, { steps: 4 }); await p.waitForTimeout(1000); const va = await x(); await p.mouse.move(r.x + r.width / 2, y, { steps: 4 }); await p.waitForTimeout(800); const para = await x(); await p.waitForTimeout(300);
  if (w >= 700) { dice(quieto < 3 && va > 250 && Math.abs((await x()) - para) < 2, `${q}: con el mouse a la derecha el carrusel avanza (${va} px en 1 s) y al centro se detiene`); await p.mouse.move(r.x + 20, y, { steps: 4 }); await p.waitForTimeout(5200); dice((await x()) < 5, `${q}: con el mouse a la izquierda regresa`); } else dice(va === quieto, `${q}: en pantalla angosta no se mueve solo`);
  await cap(p, `barra-${w}`); await p.context().close(); return 1;
}
// saltos del contenido mientras carga, con red y procesador lentos (Lighthouse pide menos de 0,1)
async function saltos(w, h, par) {
  const L = fs.readdirSync(SITIO).filter((f, i) => f.endsWith(".html") && i % 2 === par), o = [];
  for (const f of L) {
    const p = await abrir(w, h, w < 700 ? { isMobile: true, hasTouch: true } : {}); await p.addInitScript(() => { window.SAL = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.SAL.push([e.value, e.sources.map((s) => s.node?.className || s.node?.nodeName).join(",")]))).observe({ type: "layout-shift", buffered: true }); });
    await p.route(/\.webp/, async (r) => { await new Promise((s) => setTimeout(s, 450)); await r.continue().catch(() => {}); }); // las fotos llegan después del texto, como en un celular
    const k = await p.context().newCDPSession(p); await k.send("Network.enable"); await k.send("Network.emulateNetworkConditions", { offline: false, latency: 60, downloadThroughput: 400000, uploadThroughput: 93750 });
    await p.goto(B + f); await p.waitForTimeout(350); const s = await p.evaluate(() => window.SAL), v = s.reduce((a, x) => a + x[0], 0); o.push(v); if (v > .1) mal(`${w} salto ${f}: el contenido salta ${v.toFixed(2)} al cargar (${s.sort((a, b) => b[0] - a[0])[0][1].slice(0, 90)})`); await p.context().close();
  }
  dice(true, `saltos a ${w}: ${L.length} páginas, el mayor ${Math.max(...o).toFixed(3)}`); return L.length;
}
const GRUPOS = {
  c6: [() => saltos(412, 823, 0)], c8: [() => saltos(412, 823, 1)], c7: [() => saltos(1350, 940, 0)], c9: [() => saltos(1350, 940, 1)],
  ...Object.fromEntries([[1440, 900], [390, 844], [1024, 768], [360, 640], [768, 1024]].flatMap(([w, h], i) => [1, 2].map((k) => [`e${i + 1}${k}`, [() => pedido(w, h, k)]]))),
  c1: [() => recorrido(1440, 900)], c2: [() => recorrido(390, 844)], c3: [() => recorrido(360, 640)], c4: [() => recorrido(768, 1024)], c5: [() => recorrido(1024, 768)], // control final
  ...Object.fromEntries([[1440, 900], [390, 844], [1024, 768], [360, 640], [768, 1024]].flatMap(([w, h], i) => [1, 2, 3].map((k) => [`u${i + 1}${k}`, [() => cambios(w, h, k)]]))), s5: [() => barra(1440, 900)], s6: [() => barra(1024, 768)], s7: [() => barra(768, 1024)], s8: [() => barra(390, 844)], // el carrusel va en tiempo real
  n1: [() => carrusel(1440, 900), () => carrusel(390, 844)], n2: [() => carrusel(1024, 768), () => carrusel(768, 1024), () => carrusel(360, 640)], n3: [() => paginaVideos(1440, 900), () => paginaVideos(390, 844), () => paginaVideos(768, 1024)], n4: [() => tarjetas(1440, 900), () => tarjetas(390, 844)], n5: [() => tarjetas(360, 640), () => tarjetas(768, 1024), () => tarjetas(1024, 768), () => paginaVideos(360, 640), () => paginaVideos(1024, 768)],
  q1: [() => mapa(1440, 900), () => mapa(390, 844), () => mapa(360, 640)], q2: [() => mapa(1440, 900, 2), () => mapa(390, 844, 2), () => mapa(360, 640, 2)], q3: [() => mapa(768, 1024), () => mapa(1024, 768)], q4: [() => mapa(768, 1024, 2), () => mapa(1024, 768, 2)],
  w1: [() => intro(1440, 900)], w2: [() => intro(390, 844)], w3: [() => intro(360, 640)], w4: [() => intro(768, 1024)], w5: [() => intro(1024, 768)], w6: [() => pulso(1440, 900), () => pulso(390, 844)], // uno por grupo: la intro mide tiempo real
  x: [() => mision(1440, 900), () => mision(390, 844), () => mision(1024, 768)], y: [() => mision(360, 640), () => mision(768, 1024), ], z: [enlaces], w7: [() => celebra(1440, 900), () => celebra(390, 844)], // la celebración va en tiempo real
  // todas las misiones por bloques, un grupo por tema: r1 … r8 (celular pequeño y grande, tableta y laptop, alternados)
  ...Object.fromEntries("12345678".split("").map((t) => ["r" + t, MIS.filter((m) => m[0] === t && m !== "1.2").map((m, i) => () => mision(...[[360, 640], [1440, 900], [390, 844], [768, 1024]][(i + +t) % 4], m))])),
  l: [() => demos(1440, 900), () => demos(390, 844)], m: [() => demos(360, 640), () => demos(768, 1024), () => demos(1024, 768)],
  p1: [() => animaciones(1440, 900)], p2: [() => animaciones(390, 844)], p3: [() => animaciones(360, 780)], p4: [() => animaciones(768, 1024)], n: [() => portadas(1440, 900), () => portadas(390, 844)], o: [() => portadas(360, 780), () => portadas(768, 1024), () => portadas(1024, 768)],
  fotos: [() => demos(1440, 900, ["1.1", "1.2", "1.3", "2.1", "2.2", "2.4", "2.5", "3.1", "4.2", "4.3"], true), () => demos(390, 844, ["1.1", "1.2", "1.3", "2.1", "2.2", "2.4", "2.5", "3.1", "4.2", "4.3"], true)],
  a: [() => anchos(360, 780, 1), () => anchos(360, 780, 2)], i: [() => anchos(390, 844, 1), () => anchos(390, 844, 2)], j: [() => anchos(768, 1024, 1), () => anchos(768, 1024, 2)], b: [resto, () => anchos(1024, 768, 1), () => anchos(1024, 768, 2)], c: [() => anchos(1440, 900, 1), () => anchos(1440, 900, 2)],
  f: [() => recaptura(1440, 900, "raton"), () => recaptura(390, 844, "tactil"), () => recaptura(1024, 768, "teclado"), () => piramide(1440, 900, "arrastre"), () => piramide(360, 780, "tactil"), () => piramide(1024, 768, "teclado"), () => ciclo(1440, 900, "arrastre"), () => ciclo(390, 844, "tactil"), () => ciclo(360, 780, "tactil"), () => bioma(1440, 900), () => bioma(390, 844), () => bioma(360, 780), () => sucesion(1440, 900, "teclado"), () => sucesion(390, 844, "tactil")],
  k: [() => videos(1440, 900, "1.1", true), () => videos(390, 844, "2.1", true), () => videos(360, 640, "1.2", true), () => videos(1024, 768, "8.3")],
  g: [() => desafio(1440, 900, 2), () => desafio(390, 844, 2), ...["2.1", "2.2", "2.3", "2.4", "2.5"].map((m) => () => retosDe(m))],
  h: MIS.filter((m) => m < "3").map((m) => () => retosDe(m, 360, 780, false)),
  // por tema (3 a 8): t3 = retos con errores a 360 px y limpios a 1024, minijuegos en tres modos y desafío en dos anchos
  ...Object.fromEntries("345678".split("").map((t) => { const L = MIS.filter((m) => m[0] === t); return ["t" + t, [...L.flatMap((m) => [() => retosDe(m, 360, 780, false), () => retosDe(m)]), ...L.flatMap((m) => [() => juega(m, 1440, 900), () => juega(m, 360, 780, "tactil"), () => juega(m, 1024, 768, "teclado")]), ...(fs.existsSync(path.join(RAIZ, `v2/desafios/${t}.json`)) ? [() => desafio(1440, 900, +t), () => desafio(390, 844, +t)] : [])]]; })),
  // las pantallas nuevas de un tema en los cinco anchos: v3, v4…
  ...Object.fromEntries("345678".split("").map((t) => ["v" + t, [[360, 780], [390, 844], [768, 1024], [1024, 768], [1440, 900]].map(([w, h]) => () => anchos(w, h, +t))])),
  d: [() => jugar(1440, 900, "arrastre"), () => jugar(390, 844, "tactil"), () => jugar(1024, 768, "teclado"), () => jugar(360, 780, "tactil"), quieto, () => foco(1440, 900), () => foco(390, 844), glosario],
  e: [() => clasifica(1440, 900, "arrastre"), () => clasifica(390, 844, "tactil"), () => clasifica(1024, 768, "teclado"), () => decide(1440, 900), () => decide(390, 844), () => desafio(1440, 900), () => desafio(390, 844), () => retosDe("1.1"), () => retosDe("1.2"), () => retosDe("1.3"), progreso],
};
if (/^desafio=/.test(process.argv[2] ?? "")) { const n = +process.argv[2].slice(8); GRUPOS[process.argv[2]] = [() => desafio(1440, 900, n), () => desafio(1440, 900, n), () => desafio(1440, 900, n), () => desafio(390, 844, n)]; } // un solo desafío, repetido: desafio=2
// una sola misión por bloques: probar_v2.mjs mision=4.1 (o mision=4.1@360x640)
if (/^mision=/.test(process.argv[2] ?? "")) { const [m, d] = process.argv[2].slice(7).split("@"), [w, h] = (d ?? "390x844").split("x").map(Number); GRUPOS[process.argv[2]] = [() => mision(w, h, m)]; }
// un solo minijuego: probar_v2.mjs juego=4.1
if (/^juego=/.test(process.argv[2] ?? "")) { const m = process.argv[2].slice(6); GRUPOS[process.argv[2]] = [() => juega(m, 1440, 900), () => juega(m, 360, 780, "tactil"), () => juega(m, 1024, 768, "teclado")]; }
const g = process.argv[2], tareas = g ? GRUPOS[g] : Object.values(GRUPOS).flat(), R = [];
// como mucho 3 pestañas a la vez por grupo; si se acaba el tiempo, informa lo hecho y lo que faltó
const LIMITE = +(process.argv[3] ?? 55) * 1000; let sig = 0;
const trabaja = async () => { while (sig < tareas.length) { const i = sig++, t = Date.now(); try { R[i] = { status: "fulfilled", value: await tareas[i]() }; } catch (e) { R[i] = { status: "rejected", reason: e }; } R[i].s = Math.round((Date.now() - t) / 1000); } };
await Promise.race([Promise.all([1, 2, 3].map(trabaja)), new Promise((r) => setTimeout(r, LIMITE - (Date.now() - t0)))]);
tareas.forEach((f, i) => { if (!R[i]) { mal(`SIN TERMINAR: ${f.name || String(f).slice(6)}`); R[i] = {}; } });
R.forEach((x, i) => { if (x.status === "rejected") mal(`${tareas[i].name || String(tareas[i]).slice(6)} interrumpida: ${String(x.reason.message).slice(0, 400)}`); });
await nav.close(); srv.close();
// agrupa los avisos iguales de distintos anchos
const m = new Map(); for (const f of new Set(fallos)) { const [, w, k] = f.match(/^(\d+)?\s*(.*)$/s), t = k.replace(/^[^:]+: /, ""); const e = m.get(t) ?? { n: 0, w: new Set(), ej: k.split(": ")[0] }; e.n++; if (w) e.w.add(w); m.set(t, e); }
console.log(`[grupo ${g ?? "todos"}] vistas: ${R.reduce((a, x) => a + (x.value ?? 0), 0)} · ${((Date.now() - t0) / 1000).toFixed(0)} s · ${m.size} problemas`); console.log("tiempos: " + tareas.map((f, i) => `${f.name || String(f).slice(6).split("(")[0]} ${R[i].s ?? "—"}`).join(" · ")); console.log(notas.join("\n"));
for (const [t, e] of [...m].slice(0, 40)) console.log(`✗ ${t}  [${e.n}× ${[...e.w].join(",")} · ${e.ej}]`);
process.exit(m.size ? 1 : 0);
