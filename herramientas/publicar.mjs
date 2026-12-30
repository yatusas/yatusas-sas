// Prepara la versión pública: copia sitio_v2 a una carpeta, añade la política de seguridad a cada página, redirige los enlaces de la versión anterior y revisa todo.
// Uso: node herramientas/publicar.mjs <carpeta de destino>   (la carpeta debe estar vacía o no existir)
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const RAIZ = path.dirname(path.dirname(fileURLToPath(import.meta.url))), ORIGEN = path.join(RAIZ, "sitio_v2"), DEST = path.resolve(process.argv[2] ?? "");
if (!process.argv[2]) throw new Error("Falta la carpeta de destino"); if (fs.existsSync(DEST) && fs.readdirSync(DEST).length) throw new Error("La carpeta de destino no está vacía");
const BASE = "https://yatusas.github.io/yatusas-sas/", fallos = [];
// GitHub Pages no deja configurar cabeceras: la política va en cada página. frame-ancestors, nosniff y Permissions-Policy solo existen como cabecera (ver SEGURIDAD.md)
const CSP = (extra = "") => `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; ${extra}base-uri 'none'; form-action 'none'; upgrade-insecure-requests">`;
const SITIO = CSP("script-src 'self'; style-src 'self'; img-src 'self'; media-src 'self'; font-src 'self'; connect-src 'none'; frame-src https://www.youtube-nocookie.com; ");
const REF = `<meta name="referrer" content="strict-origin-when-cross-origin">`; // YouTube exige saber de qué sitio viene el video

fs.cpSync(ORIGEN, DEST, { recursive: true }); fs.writeFileSync(path.join(DEST, ".nojekyll"), "");
const html = () => fs.readdirSync(DEST).filter((f) => f.endsWith(".html"));
for (const f of html()) {
  const p = path.join(DEST, f), t = fs.readFileSync(p, "utf8"), a = `<meta charset="utf-8">\n`; if (t.split(a).length !== 2) throw new Error(f + ": sin charset único");
  fs.writeFileSync(p, t.replace(a, `${a}${SITIO}\n${REF}\n`));
}
// enlaces de la versión anterior
const salto = (a, texto) => `<!DOCTYPE html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n${CSP()}\n${REF}\n<meta http-equiv="refresh" content="0; url=${a}">\n<link rel="canonical" href="${BASE}${a}">\n<title>Esta página cambió de lugar · YATUSAS</title>\n</head>\n<body><p><a href="${a}">${texto}</a></p></body>\n</html>`;
for (const f of html().filter((f) => /^mision-/.test(f))) fs.writeFileSync(path.join(DEST, f.replace("mision-", "subtema-")), salto(f, "Ir a la misión"));
for (const f of ["buscar.html", "examenes.html"]) fs.writeFileSync(path.join(DEST, f), salto("index.html", "Ir al inicio"));
// dirección que no existe: la sirve GitHub Pages desde cualquier ruta, por eso usa direcciones completas
fs.writeFileSync(path.join(DEST, "404.html"), fs.readFileSync(path.join(DEST, "glosario.html"), "utf8").replace(/<main[\s\S]*<\/main>/, `<main id="contenido"><section class="bienvenida"><div><h1>Esta página no existe</h1><p>Quizá el enlace está incompleto o la página cambió de lugar.</p><a class="boton grande" href="index.html"><span>Ir al inicio</span></a></div></section></main>`).replace(/<title>.*?<\/title>/, "<title>Página no encontrada · YATUSAS</title>").replace(/<meta name="description"[^>]*>/, `<meta name="robots" content="noindex">`).replace(/<script src="(glosario|buscador)\.js[^>]*><\/script>/g, "").replace(/<body class="p-glosario"/, `<body class="p-inicio"`).replace(/(href|src)="(?!#|https?:)([^"]+)"/g, `$1="${BASE}$2"`));

// ------------------------------------------------------------------ revisión
const existe = (u) => fs.existsSync(path.join(DEST, u)), ids = {}, externos = new Set(); let internos = 0;
for (const f of html()) ids[f] = new Set([...fs.readFileSync(path.join(DEST, f), "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
for (const f of html()) {
  const t = fs.readFileSync(path.join(DEST, f), "utf8");
  if (!t.includes("Content-Security-Policy")) fallos.push(f + ": sin política de seguridad");
  if (/<script(?![^>]*(src=|type="application\/json"))/.test(t) || /\son[a-z]+="/.test(t.replace(/<script[\s\S]*?<\/script>/g, "")) || /<[^>]+\sstyle="/.test(t.replace(/<script[\s\S]*?<\/script>/g, "")) || /<style/.test(t)) fallos.push(f + ": código o estilo en línea");
  for (const m of t.replace(/<script type="application\/json"[\s\S]*?<\/script>/g, "").matchAll(/\s(?:href|src|data-src)="([^"]+)"/g)) {
    const u = m[1].replace(/&amp;/g, "&"); if (/^https?:/.test(u) && !u.startsWith(BASE)) { externos.add(u); if (u.startsWith("http:")) fallos.push(`${f}: enlace sin https ${u}`); continue; }
    const [ruta, ancla] = u.replace(BASE, "").split("#"), r = decodeURIComponent(ruta.split("?")[0]) || f; internos++;
    if (!existe(r)) fallos.push(`${f}: enlace roto ${u}`); else if (ancla && ids[r] && !ids[r].has(decodeURIComponent(ancla))) fallos.push(`${f}: ancla inexistente ${u}`);
  }
  for (const m of t.matchAll(/srcset="([^"]+)"/g)) for (const s of m[1].split(",")) { const u = s.trim().split(" ")[0]; internos++; if (!existe(u)) fallos.push(`${f}: imagen rota ${u}`); }
  for (const m of t.matchAll(/<a\s[^>]*target="_blank"[^>]*>/g)) if (!/rel="[^"]*noopener/.test(m[0])) fallos.push(`${f}: enlace externo sin noopener`);
  if (!/subtema-|buscar|examenes/.test(f) && !t.includes("no está afiliado ni avalado")) fallos.push(f + ": falta el aviso");
}
// el buscador también enlaza páginas
for (const m of fs.readFileSync(path.join(DEST, "buscador.js"), "utf8").matchAll(/"u":"([^"]+)"/g)) { const [r, a] = m[1].split("#"); internos++; if (!existe(r) || (a && !ids[r].has(decodeURIComponent(a)))) fallos.push("buscador: enlace roto " + m[1]); }
for (const f of fs.readdirSync(DEST, { recursive: true }).map(String)) {
  if (/\.mp4$/i.test(f) && !/^recursos[\\/]anim[\\/]tema-[1-8](-640)?\.mp4$/.test(f)) fallos.push("video que no es una portada: " + f);
  if (/\.(env|map|bak|docx?|pdf|csv|md)$/i.test(f)) fallos.push("no debería publicarse: " + f);
  if (!/\.(html|js|css|json)$/.test(f)) continue; const t = fs.readFileSync(path.join(DEST, f), "utf8");
  for (const [n, re] of [["correo", /[\w.+-]+@(?!2x)[\w-]+\.(com|org|net|edu|pe)\b/i], ["ruta local", /[CD]:[\\/]+(Users|PROYECTOS)/i], ["pendiente", /\[PENDIENTE/], ["material privado", /referencia_privada/], ["clave", /(api[_-]?key|service_role|client_?secret|secret_?key|BEGIN [A-Z ]*PRIVATE)/i]]) { const m = t.match(re); if (m) fallos.push(`${f}: ${n} «${m[0]}»`); }
  if (f.endsWith(".js")) for (const re of [/\.innerHTML/, /\.outerHTML/, /insertAdjacentHTML/, /\beval\(/, /new Function/, /document\.write/, /\bfetch\(|XMLHttpRequest|sendBeacon/]) { const m = t.replace(/\/\/.*$/gm, "").match(re); if (m) fallos.push(`${f}: uso de ${m[0]}`); }
}
fs.writeFileSync(path.join(RAIZ, "enlaces_externos.txt"), [...externos].sort().join("\n"));
console.log(`Versión pública en ${DEST}\n${html().length} páginas · ${internos} enlaces internos · ${externos.size} externos · ${fallos.length} problemas`); [...new Set(fallos)].slice(0, 40).forEach((x) => console.log("✗ " + x)); if (fallos.length) process.exitCode = 1;
