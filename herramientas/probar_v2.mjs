// Prueba automática del prototipo v2. Uso: node herramientas/probar_v2.mjs
// Sirve el sitio con una CSP estricta y lo recorre con el Chrome instalado, sin ventana.
import http from "node:http"; import fs from "node:fs"; import path from "node:path";
import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
const { chromium } = createRequire("D:/PROYECTOS CLAUDE/_herramientas/playwright/package.json")("playwright-core");
const RAIZ = path.dirname(path.dirname(fileURLToPath(import.meta.url))), SITIO = path.join(RAIZ, "ux", "prototipo"), CAP = path.join(RAIZ, "ux", "capturas");
fs.mkdirSync(CAP, { recursive: true });
const TIPOS = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".webp": "image/webp", ".png": "image/png", ".woff": "font/woff" };
const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; frame-src https://www.youtube-nocookie.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
const srv = http.createServer((q, r) => {
  const f = path.join(SITIO, decodeURIComponent(q.url.split("?")[0]));
  if (!f.startsWith(SITIO) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "Content-Type": TIPOS[path.extname(f)] ?? "application/octet-stream", "Content-Security-Policy": CSP, "X-Content-Type-Options": "nosniff" }); fs.createReadStream(f).pipe(r);
}).listen(0, "127.0.0.1");
await new Promise((r) => srv.on("listening", r));
const B = `http://127.0.0.1:${srv.address().port}/`, t0 = Date.now(), fallos = [], notas = [];
const mal = (m) => fallos.push(m), dice = (ok, m) => (ok ? notas.push("✓ " + m) : mal(m));
const nav = await chromium.launch({ channel: "chrome", headless: true, args: ["--no-proxy-server"] });
async function abrir(w, h, extra = {}) {
  const c = await nav.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", ...extra }), p = await c.newPage();
  p.setDefaultTimeout(8000);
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
  for (const e of document.querySelectorAll("body *")) {
    const s = getComputedStyle(e), txt = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
    if (!txt || !vis(e) || e.closest(".oculto,svg,.saltar,script")) continue;
    const r = e.getBoundingClientRect(), id = `${e.tagName}.${e.className} «${e.textContent.trim().slice(0, 30)}»`;
    if (!r.width || s.clipPath !== "none") continue;
    const enScroll = e.closest(".riel,.diagrama-marco,.panel,.mochila");
    if (!enScroll && (r.right > W + 1 || r.left < -1)) o.push("fuera de pantalla " + id);
    if (/^H\d$/.test(e.tagName) || /-tit|carta-/.test(e.className)) if (e.scrollWidth > e.clientWidth + 1 || s.textOverflow === "ellipsis") o.push("título cortado " + id);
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
const cap = async (p, n, op = {}) => (await listas(p), p.screenshot({ path: path.join(CAP, n + ".jpg"), type: "jpeg", quality: 78, ...op }));

// 1 · todas las páginas y todas las pantallas de la misión en los 5 anchos
async function anchos(w, h) {
  const p = await abrir(w, h); let n = 0;
  for (const u of ["index.html", ...[1, 2, 3, 4, 5, 6, 7, 8].map((k) => `tema-${k}.html`), "pendiente.html"]) { await p.goto(B + u); await p.evaluate(() => document.fonts.ready); await revisa(p, `${w} ${u}`); n++; if (u === "index.html") await cap(p, `inicio-${w}`); if (u === "tema-1.html" && (w === 390 || w === 1440)) await cap(p, `tema-${w}`); }
  await p.goto(B + "mision-1-2.html"); const ids = await p.$$eval(".pantalla", (x) => x.map((e) => e.id));
  for (const id of ids) { await p.evaluate((i) => { location.hash = i; }, id); await p.waitForFunction((i) => !document.getElementById(i).hidden, id); await p.evaluate(() => new Promise((s) => requestAnimationFrame(() => requestAnimationFrame(s)))); if (await p.evaluate(() => scrollY)) mal(`${w} #${id}: no empieza arriba`); await revisa(p, `${w} #${id}`); n++; if (["intro", "t-1-2-3-diagramas-de-sistemas", "t-1-2-5-sistemas-abiertos-y-cerrados", "reto-2", "juego", "quiz"].includes(id) && (w === 390 || w === 1440)) await cap(p, `m-${id.slice(0, 9)}-${w}`); }
  await p.context().close(); return n;
}
// 2 · recorrido completo: jugar arrastrando, tocar, teclado, quiz, recompensa
const LUGAR = "biomasa hojarasca nutrientes fotosintesis respiracion lluvia caida descomposicion absorcion lixiviacion".split(" ");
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
    dice((await p.locator(".quiz-fin h3").textContent()).includes("cayeron"), "con 3 errores se acaban las hojas y se puede reintentar"); await revisa(p, "quiz perdido"); await p.getByRole("button", { name: "Intentar otra vez" }).click();
  }
  for (const q of quiz) { await p.locator("[data-quiz] .opcion").nth(q.correcta).click(); await p.locator("[data-quiz] .boton").last().click(); }
  await p.getByRole("button", { name: "Ver mi recompensa" }).click(); dice((await p.locator("[data-premio] h2").textContent()).includes("Arquitecto de sistemas"), `quiz e insignia a ${w} px`); await p.waitForTimeout(100); await revisa(p, `${w} recompensa`); await cap(p, `recompensa-${w}`);
  const xp1 = await p.locator("[data-xp]").textContent(); await p.locator('[data-paso-ir="4"]').click(); await p.getByRole("button", { name: "Repetir el quiz" }).click(); for (const q of quiz) { await p.locator("[data-quiz] .opcion").nth(q.correcta).click(); await p.locator("[data-quiz] .boton").last().click(); }
  dice(xp1 === (await p.locator("[data-xp]").textContent()), "repetir el quiz no infla el XP");
  await p.goto(B + "index.html"); dice((await p.locator("[data-continuar]").textContent()).includes("Continuar"), "el inicio ofrece continuar"); await p.context().close();
}
// 3 · retos, búsqueda, carrusel, teclado
async function resto() {
  const p = await abrir(1440, 900), M = JSON.parse(fs.readFileSync(path.join(RAIZ, "v2/misiones/1.2.json"), "utf8")); await p.goto(B + "index.html");
  const cartas = await p.$$eval(".riel li", (l) => { const r = document.querySelector(".riel").getBoundingClientRect(), x0 = l[0].getBoundingClientRect().left, fin = x0 + 1200; return l.map((e) => { const b = e.getBoundingClientRect(); return Math.max(0, Math.min(b.right, fin) - Math.max(b.left, x0)) / b.width; }); });
  dice(cartas[0] === 1 && cartas[1] === 1 && Math.abs(cartas[2] - 0.5) < 0.03, `carrusel a 1440: ${cartas.slice(0, 4).map((x) => x.toFixed(2)).join(" / ")} tarjetas visibles`);
  await p.locator('[data-car="1"]').click(); dice((await p.locator("[data-car-pos]").textContent()) === "Tema 2 de 8", "flecha del carrusel");
  const r = await p.locator(".riel").boundingBox(); await p.mouse.move(900, r.y + 100); await p.mouse.down(); await p.mouse.move(300, r.y + 100, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(400); dice(p.url().endsWith("index.html") && (await p.$eval(".riel", (e) => e.scrollLeft)) > 700, "arrastrar el carrusel lo mueve y no abre la tarjeta");
  await p.locator(".riel a").nth(3).focus(); await p.keyboard.press("ArrowRight"); dice((await p.evaluate(() => document.activeElement.getAttribute("href"))) === "tema-5.html", "carrusel con teclado");
  await p.locator(".num").nth(5).hover(); await p.waitForTimeout(50); await cap(p, "hover-numero"); await p.locator(".num").nth(5).click(); dice(p.url().endsWith("tema-6.html"), "el número 6 lleva al tema 6");
  await p.goto(B + "index.html"); await p.locator(".riel a").first().hover(); await p.waitForTimeout(50); await cap(p, "hover-tarjeta");
  await p.keyboard.press("/"); await p.keyboard.type("inflexion"); await cap(p, "busqueda"); dice((await p.locator(".panel a").count()) > 0, "«/» abre la búsqueda y encuentra sin tildes"); await revisa(p, "búsqueda"); await p.keyboard.press("Enter"); await p.waitForURL(/mision-1-2/); notas.push("✓ Enter abre " + p.url().split("/").pop());
  await p.goto(B + "index.html"); await p.keyboard.press("/"); await p.keyboard.type("<img src=x onerror=alert(1)>"); dice((await p.locator(".panel img").count()) === 0, "la búsqueda no inserta código escrito por el usuario");
  dice((await p.locator('input[type="search"]').count()) === 1, "una sola barra de búsqueda");
  let i = 0; for (const [k, R] of Object.entries(M.retos)) { i++; await p.goto(`${B}mision-1-2.html#reto-${i}`); const c = p.locator(`#reto-${i}`);
    if (R.tipo === "elige") await c.getByRole("button", { name: R.opciones[R.correcta], exact: true }).click(); else if (R.tipo === "ordena") for (const x of R.pasos) await c.getByRole("button", { name: x, exact: true }).click(); else for (const it of R.items) await c.getByRole("group", { name: it.t, exact: true }).getByRole("button", { name: R.grupos[it.g], exact: true }).click();
    if (!(await c.locator(".resultado.bien").count())) mal(`reto ${k} no se completó`); await revisa(p, `reto ${i} resuelto`); }
  dice((await p.locator("[data-xp]").textContent()).includes(`${i * 10} XP`), `${i} retos resueltos: ${await p.locator("[data-xp]").textContent()}`);
  const memo = JSON.parse(fs.readFileSync(path.join(RAIZ, "flashcards", "1.2.json"), "utf8").replace(/^\uFEFF/, "")); await p.goto(B + "mision-1-2.html#tarjetas"); for (let k = 0; k <= memo.length; k++) { await p.locator(".naipe").click(); if (!k) { await revisa(p, "tarjeta girada"); await cap(p, "memoria"); } await p.locator("#tarjetas").getByRole("button", { name: k ? "La sabía" : "Repasar después" }).click(); }
  dice((await p.locator("#tarjetas .resultado").textContent()).includes("12 tarjetas"), "tarjetas de memoria: 12 vistas y una repetida"); await revisa(p, "fin de tarjetas");
  await p.goto(B + "mision-1-2.html#resumen"); await p.locator("#resumen .termino").first().click(); dice(await p.locator(".globo").isVisible(), "tocar un término muestra su definición"); await revisa(p, "globo"); await cap(p, "termino"); await p.keyboard.press("Escape"); await p.keyboard.press("ArrowRight"); dice(await p.locator("#t-1-2-1-1-2-2-sistemas-y-enfoque-sistemico").isVisible(), "la flecha del teclado pasa de tarjeta");
  await p.locator("[data-mochila]").click(); await revisa(p, "glosario"); await p.keyboard.press("Escape"); dice(!(await p.locator(".mochila").isVisible()), "el glosario se cierra con Escape");
  // tabulador: el foco siempre se ve y no queda tapado
  await p.goto(B + "index.html"); let tapados = 0; for (let k = 0; k < 40; k++) { await p.keyboard.press("Tab"); if (await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return false; const s = getComputedStyle(e); return s.outlineStyle === "none" && s.boxShadow === "none"; })) tapados++; } dice(!tapados, "el foco del teclado siempre se ve (40 tabulaciones)");
  // WCAG 2.4.11: el elemento con foco no queda tapado por las barras fijas
  let ocultos = []; for (const [w, h] of [[1440, 900], [390, 844]]) { await p.setViewportSize({ width: w, height: h }); for (const id of ["t-1-2-3-diagramas-de-sistemas", "reto-2", "juego", "quiz", "recompensa"]) { await p.goto(`${B}mision-1-2.html#${id}`); await p.reload(); await p.evaluate(() => scrollTo(0, 0)); for (let k = 0; k < 34; k++) { await p.keyboard.press("Tab"); const t = await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const r = e.getBoundingClientRect(); for (const [a, b] of [[.5, .5], [.1, .5], [.9, .5], [.5, .15], [.5, .85]]) { const x = document.elementFromPoint(r.left + r.width * a, r.top + r.height * b); if (x && (e.contains(x) || x.contains(e) && x !== document.body && !x.matches("html,main"))) return null; } return e.tagName + "." + e.className + " " + e.textContent.trim().slice(0, 20); }); if (t) ocultos.push(`${w} ${id}: ${t}`); } } }
  dice(!ocultos.length, "el foco no queda tapado en la misión" + (ocultos.length ? " → " + [...new Set(ocultos)].slice(0, 6).join(" | ") : ""));
  await p.context().close();
}
// grupos independientes: se lanzan a la vez en procesos distintos (ver probar_v2.ps1)
const GRUPOS = {
  a: [() => anchos(360, 780), () => anchos(390, 844)], b: [() => anchos(768, 1024), () => anchos(1024, 768)], c: [() => anchos(1440, 900), resto],
  d: [() => jugar(1440, 900, "arrastre"), () => jugar(390, 844, "tactil"), () => jugar(1024, 768, "teclado"), () => jugar(360, 780, "tactil")],
};
const g = process.argv[2], tareas = g ? GRUPOS[g] : Object.values(GRUPOS).flat(), R = await Promise.allSettled(tareas.map((f) => f()));
R.forEach((x, i) => { if (x.status === "rejected") mal(`tarea ${i} interrumpida: ${String(x.reason.message).slice(0, 400)}`); });
await nav.close(); srv.close();
// agrupa los avisos iguales de distintos anchos
const m = new Map(); for (const f of new Set(fallos)) { const [, w, k] = f.match(/^(\d+)?\s*(.*)$/s), t = k.replace(/^[^:]+: /, ""); const e = m.get(t) ?? { n: 0, w: new Set(), ej: k.split(": ")[0] }; e.n++; if (w) e.w.add(w); m.set(t, e); }
console.log(`[grupo ${g ?? "todos"}] vistas: ${R.reduce((a, x) => a + (x.value ?? 0), 0)} · ${((Date.now() - t0) / 1000).toFixed(0)} s · ${m.size} problemas`); console.log(notas.join("\n"));
for (const [t, e] of [...m].slice(0, 40)) console.log(`✗ ${t}  [${e.n}× ${[...e.w].join(",")} · ${e.ej}]`);