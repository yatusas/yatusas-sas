// YATUSAS · SAS — script de construcción del sitio estático.
// Uso:  node build.mjs        (genera la carpeta sitio/)
// No necesita paquetes externos: solo Node (probado con la versión portátil 26).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.dirname(fileURLToPath(import.meta.url));
const SALIDA = path.join(RAIZ, "sitio");
const AVISOS = [];
const aviso = (m) => { AVISOS.push(m); };

// ---------------------------------------------------------------- utilidades
const leer = (p) => fs.readFileSync(p, "utf8").replace(/^\uFEFF/, "");
const existe = (p) => fs.existsSync(p);
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const norm = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const slug = (s) => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const pagSub = (codigo) => `subtema-${codigo.replace(".", "-")}.html`;
const pagTema = (num) => `tema-${num}.html`;
function escribir(rel, txt) {
  const p = path.join(SALIDA, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, txt, "utf8");
}
function copiarDir(origen, destino) {
  if (!existe(origen)) return;
  fs.mkdirSync(destino, { recursive: true });
  for (const f of fs.readdirSync(origen, { withFileTypes: true })) {
    const a = path.join(origen, f.name), b = path.join(destino, f.name);
    if (f.isDirectory()) copiarDir(a, b); else fs.copyFileSync(a, b);
  }
}
const quitarHtml = (s) => s.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();

// versión de esta construcción: se añade a CSS y JS para que el navegador no use copias viejas
const VERSION = Date.now().toString(36);

// ---------------------------------------------------------------- iconos (SVG propios)
const ICONOS = {
  planeta: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c2.5 2.6 2.5 13.4 0 16M12 4c-2.5 2.6-2.5 13.4 0 16"/>',
  hoja: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l8-8"/>',
  flor: '<circle cx="12" cy="9" r="2.4"/><path d="M12 6.6c0-3 3.4-3 2.6-.2M14.3 9.6c2.8 1 1.6 4.2-.8 2.6M9.7 9.6c-2.8 1-1.6 4.2.8 2.6M12 6.6c0-3-3.4-3-2.6-.2"/><path d="M12 12v8M12 17c-2-2-4-2-5-1M12 18c2-2 4-2 5-1"/>',
  gota: '<path d="M12 3s6 6.8 6 11a6 6 0 0 1-12 0c0-4.2 6-11 6-11z"/><path d="M9.5 15a2.6 2.6 0 0 0 2.5 2.4"/>',
  brote: '<path d="M12 20v-7"/><path d="M12 13c0-4 3-6 7-6 0 4-3 6-7 6zM12 15c0-3-2.4-5-6-5 0 3 2.4 5 6 5z"/><path d="M5 20h14"/>',
  nube: '<path d="M7 18h10a4 4 0 0 0 .6-8A5.5 5.5 0 0 0 7 9.5 4.3 4.3 0 0 0 7 18z"/><path d="M9 21l1-2M13 21l1-2"/>',
  rayo: '<path d="M13 3L5 13h6l-1 8 8-10h-6l1-8z"/>',
  ciudad: '<path d="M3 20h18M5 20V9l4-2v13M9 20V5h6v15M15 20v-9h4v9"/><path d="M11 8h2M11 11h2M11 14h2"/>',
  buscar: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
  luna: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  imprimir: '<path d="M7 9V3h10v6M7 17H4v-7a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v7h-3"/><path d="M7 14h10v7H7z"/>',
  check: '<path d="M4 12.5l5 5L20 6.5"/>',
  libro: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
  reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  apuntes: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 11h7M9 14h7M9 17h5"/>',
  glosario: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4z"/><path d="M9 9h6M9 12h4"/>',
  diagrama: '<rect x="3" y="4" width="7" height="5" rx="1"/><rect x="14" y="15" width="7" height="5" rx="1"/><path d="M6.5 9v4.5a2 2 0 0 0 2 2H14"/><path d="M12 13.5l2 2-2 2"/>',
  caso: '<path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
  video: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>',
  alerta: '<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4M12 17.2v.3"/>',
  practica: '<rect x="3.5" y="6" width="12" height="14" rx="2"/><path d="M8.5 6V5a2 2 0 0 1 2-2H18a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-2.5"/>',
  enlace: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  fuente: '<path d="M6 4h12v16l-6-3.5L6 20z"/>',
  idea: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.3 1 2.2h5.2c0-.9.4-1.7 1-2.2A6 6 0 0 0 12 3z"/>',
  flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  atras: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  progreso: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  examen: '<path d="M6 3h12v18H6z"/><path d="M9 8l1.5 1.5L13 7M9 14l1.5 1.5L13 13M15 8h0M15 14h0"/>',
  mano: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10.5V6a1.5 1.5 0 0 1 3 0v7c0 4-2.5 7-6.5 7-2.6 0-4-1.4-5.5-3.6L3.5 13a1.6 1.6 0 0 1 2.6-1.8L8 13.5"/>',
  girar: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>',
  cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
};
const ico = (n, cls = "") => `<svg class="ico ${cls}" aria-hidden="true" focusable="false"><use href="#i-${n}"/></svg>`;
const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(ICONOS)
  .map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${v}</symbol>`).join("")}</defs></svg>`;

// ---------------------------------------------------------------- datos generales
const TEMARIO = JSON.parse(leer(path.join(RAIZ, "datos", "temario.json")));
const TEMAS = TEMARIO.temas;
const temaDe = (codigo) => TEMAS.find((t) => t.subtemas.some((s) => s.codigo === codigo));
const tituloDe = (codigo) => temaDe(codigo)?.subtemas.find((s) => s.codigo === codigo)?.titulo ?? codigo;

// videos.csv (opcional): subtema,titulo,enlace
const VIDEOS = {};
const csvVideos = path.join(RAIZ, "videos.csv");
if (existe(csvVideos)) {
  for (const linea of leer(csvVideos).split(/\r?\n/).slice(1)) {
    const cols = linea.match(/("([^"]|"")*"|[^,]*)(,|$)/g)?.map((c) => c.replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, '"').trim()) ?? [];
    if (cols.length >= 3 && cols[0]) (VIDEOS[cols[0]] ??= []).push({ titulo: cols[1], url: cols[2] });
  }
}

// ---------------------------------------------------------------- encabezado de datos (frontmatter)
function unq(v) {
  v = v.trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) return v.slice(1, -1);
  return v;
}
function frontmatter(txt) {
  const m = txt.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { datos: {}, cuerpo: txt };
  const datos = {};
  let clave = null;
  for (const linea of m[1].split(/\r?\n/)) {
    if (!linea.trim() || linea.trim().startsWith("#")) continue;
    const item = linea.match(/^\s+-\s+(.*)$/);
    if (item && clave) { if (!Array.isArray(datos[clave])) datos[clave] = []; datos[clave].push(unq(item[1])); continue; }
    const kv = linea.match(/^([A-Za-z_][\w]*):\s*(.*)$/);
    if (kv) { clave = kv[1]; datos[clave] = kv[2] === "" ? [] : unq(kv[2]); }
  }
  return { datos, cuerpo: txt.slice(m[0].length) };
}

// ---------------------------------------------------------------- Markdown propio (sin dependencias)
function enLinea(s) {
  let t = esc(s);
  t = t.replace(/`([^`]+)`/g, "<code>$1</code>");
  t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  t = t.replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, "$1<em>$2</em>");
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, txt, url) => {
    const ext = /^https?:/.test(url);
    return `<a href="${url}"${ext ? ' target="_blank" rel="noopener"' : ""}>${txt}${ext ? '<span class="sr-only"> (abre en otra pestaña)</span>' : ""}</a>`;
  });
  t = t.replace(/==([^=]+)==/g, "<mark>$1</mark>");
  return t;
}

const TIPOS_BLOQUE = {
  clave: { titulo: "Idea clave", icono: "idea" },
  ejemplo: { titulo: "Ejemplo", icono: "caso" },
  ojo: { titulo: "¡Ojo!", icono: "alerta" },
  nota: { titulo: "Nota", icono: "apuntes" },
  examen: { titulo: "Para el examen", icono: "examen" },
};

function md(texto, ctx = {}) {
  const lineas = texto.replace(/\r/g, "").split("\n");
  const out = [];
  let i = 0;
  let parrafo = [];
  const cerrarP = () => { if (parrafo.length) { out.push(`<p>${enLinea(parrafo.join(" "))}</p>`); parrafo = []; } };
  while (i < lineas.length) {
    const l = lineas[i];
    const t = l.trim();
    // bloque :::tipo título … :::
    let m = t.match(/^:::(\w+)\s*(.*)$/);
    if (m) {
      cerrarP();
      const tipo = m[1], tit = m[2];
      const dentro = [];
      i++;
      while (i < lineas.length && lineas[i].trim() !== ":::") dentro.push(lineas[i++]);
      i++;
      const def = TIPOS_BLOQUE[tipo] ?? { titulo: tipo, icono: "apuntes" };
      out.push(`<aside class="recuadro recuadro-${tipo}"><p class="recuadro-titulo">${ico(def.icono)}${enLinea(tit || def.titulo)}</p>${md(dentro.join("\n"), ctx)}</aside>`);
      continue;
    }
    // ::diagrama id | pie
    m = t.match(/^::diagrama\s+([\w.-]+)\s*(?:\|\s*(.*))?$/);
    if (m) { cerrarP(); out.push(diagrama(m[1], m[2] ?? "", ctx)); i++; continue; }
    // ::foto archivo | texto alternativo | pie | crédito
    m = t.match(/^::foto\s+(.+)$/);
    if (m) {
      cerrarP();
      const [archivo, alt, pie, credito] = m[1].split("|").map((x) => x.trim());
      if (!existe(path.join(RAIZ, "recursos", "img", archivo))) aviso(`Falta la foto recursos/img/${archivo}`);
      out.push(`<figure class="foto"><img src="assets/img/${esc(archivo)}" alt="${esc(alt)}" loading="lazy" decoding="async"><figcaption>${enLinea(pie ?? "")}${credito ? `<span class="credito">${enLinea(credito)}</span>` : ""}</figcaption></figure>`);
      i++; continue;
    }
    // encabezados
    m = t.match(/^(#{3,4})\s+(.*)$/);
    if (m) {
      cerrarP();
      const n = m[1].length, txt = m[2];
      const id = slug(txt);
      if (n === 3 && ctx.toc) ctx.toc.push({ id, txt });
      out.push(`<h${n} id="${id}">${enLinea(txt)}</h${n}>`);
      i++; continue;
    }
    // tabla
    if (t.startsWith("|")) {
      cerrarP();
      const filas = [];
      while (i < lineas.length && lineas[i].trim().startsWith("|")) filas.push(lineas[i++].trim());
      const celdas = (f) => f.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const cab = celdas(filas[0]);
      const cuerpo = filas.slice(filas[1] && /^\|[\s:|-]+\|$/.test(filas[1]) ? 2 : 1);
      out.push(`<div class="tabla-envoltura" tabindex="0" role="region" aria-label="Tabla"><table><thead><tr>${cab.map((c) => `<th scope="col">${enLinea(c)}</th>`).join("")}</tr></thead><tbody>${cuerpo
        .map((f) => `<tr>${celdas(f).map((c, k) => (k === 0 ? `<th scope="row">${enLinea(c)}</th>` : `<td>${enLinea(c)}</td>`)).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    // listas
    if (/^(-|\d+\.)\s+/.test(t)) {
      cerrarP();
      const ordenada = /^\d+\./.test(t);
      const items = [];
      while (i < lineas.length) {
        const x = lineas[i];
        const xt = x.trim();
        if (/^(-|\d+\.)\s+/.test(xt) && !/^\s{2,}/.test(x)) { items.push([xt.replace(/^(-|\d+\.)\s+/, "")]); i++; }
        else if (/^\s{2,}-\s+/.test(x) && items.length) { (items[items.length - 1].sub ??= []).push(xt.replace(/^-\s+/, "")); i++; }
        else if (xt && /^\s{2,}/.test(x) && items.length) { items[items.length - 1][0] += " " + xt; i++; }
        else break;
      }
      const tag = ordenada ? "ol" : "ul";
      out.push(`<${tag}>${items.map((it) => `<li>${enLinea(it[0])}${it.sub ? `<ul>${it.sub.map((s) => `<li>${enLinea(s)}</li>`).join("")}</ul>` : ""}</li>`).join("")}</${tag}>`);
      continue;
    }
    if (!t) { cerrarP(); i++; continue; }
    parrafo.push(t);
    i++;
  }
  cerrarP();
  return out.join("\n");
}

// ---------------------------------------------------------------- diagramas SVG propios
function diagrama(id, pie, ctx) {
  const p = path.join(RAIZ, "diagramas", `${id}.svg`);
  if (!existe(p)) { aviso(`Falta el diagrama diagramas/${id}.svg`); return `<p class="pendiente">[PENDIENTE] Diagrama ${esc(id)}</p>`; }
  let svg = leer(p).replace(/<\?xml[^>]*>\s*/, "");
  const desc = (svg.match(/<desc>([\s\S]*?)<\/desc>/) ?? [])[1] ?? pie;
  const tit = (svg.match(/<title>([\s\S]*?)<\/title>/) ?? [])[1] ?? "Diagrama";
  svg = svg.replace("<svg", `<svg role="group" aria-labelledby="dt-${id}" aria-describedby="dd-${id}"`).replace("<title>", `<title id="dt-${id}">`).replace("<desc>", `<desc id="dd-${id}">`);
  const zonas = [...svg.matchAll(/data-titulo="([^"]+)"/g)].length;
  if (ctx.diagramas) ctx.diagramas.push(id);
  return `<figure class="diagrama" id="dg-${slug(id)}" data-diagrama="${esc(id)}">
<div class="diagrama-lienzo">${svg}</div>
<p class="diagrama-desliza" aria-hidden="true">↔ Desliza el diagrama hacia los lados para verlo completo.</p>
<div class="diagrama-info" aria-live="polite"><p class="diagrama-ayuda">${ico("mano")} Toca una de las ${zonas} zonas del diagrama (o usa Tab y Enter) para ver su explicación.</p></div>
<figcaption><strong>${esc(tit)}.</strong> ${enLinea(pie || "")} <span class="credito">Diagrama propio de YATUSAS.</span></figcaption>
</figure>`;
}

// ---------------------------------------------------------------- secciones del Markdown
function secciones(cuerpo) {
  const partes = cuerpo.split(/^##\s+(.+)$/m);
  const mapa = {};
  for (let k = 1; k < partes.length; k += 2) mapa[slug(partes[k])] = { titulo: partes[k].trim(), texto: partes[k + 1] ?? "" };
  return mapa;
}
// parte un texto Markdown en trozos que empiezan en las líneas de corte (fuera de los recuadros :::).
// El texto anterior al primer corte se une al primer trozo.
function partirPor(texto, esCorte) {
  const trozos = [{ lineas: [], corte: false }];
  let dentro = false;
  for (const l of texto.replace(/\r/g, "").split("\n")) {
    const t = l.trim();
    if (!dentro && /^:::\w/.test(t)) dentro = true;
    else if (dentro && t === ":::") dentro = false;
    else if (!dentro && esCorte(t)) {
      const ult = trozos[trozos.length - 1];
      if (ult.corte) trozos.push({ lineas: [], corte: true }); else ult.corte = true;
    }
    trozos[trozos.length - 1].lineas.push(l);
  }
  return trozos.map((x) => x.lineas.join("\n")).filter((x) => x.trim());
}
function glosarioDe(texto) {
  const lista = [];
  for (const l of texto.split(/\r?\n/)) {
    const m = l.trim().match(/^-\s+\*\*(.+?)\*\*\s*[:：]\s*(.+)$/);
    if (m) lista.push({ termino: m[1].trim(), def: m[2].trim() });
  }
  return lista;
}

// ---------------------------------------------------------------- plantilla común
const PIE = "© YATUSAS. Recurso de estudio independiente; no está afiliado ni avalado por la Organización del Bachillerato Internacional.";
function pagina({ titulo, descripcion, cuerpo, activo = "", estilo = "", clase = "", datos = "", libro = false }) {
  const nav = [
    ["index.html", "Inicio", "inicio"],
    ["index.html#temas", "Temas", "temas"],
    ["glosario.html", "Glosario", "glosario"],
    ["progreso.html", "Mi progreso", "progreso"],
    ["examenes.html", "Exámenes y trabajos", "examenes"],
  ];
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descripcion)}">
<meta name="theme-color" content="#0D3B57">
<link rel="icon" type="image/png" href="assets/marca/favicon-64.png">
<link rel="apple-touch-icon" href="assets/marca/icono-192.png">
<link rel="preload" href="assets/fonts/Nunito-400.woff" as="font" type="font/woff" crossorigin>
<link rel="preload" href="assets/fonts/Nunito-800.woff" as="font" type="font/woff" crossorigin>
<link rel="preload" href="assets/fonts/Baloo2-800.woff" as="font" type="font/woff" crossorigin>
<link rel="preload" href="assets/fonts/Nunito-700.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="assets/estilos.css?v=${VERSION}">
<script>try{var p=JSON.parse(localStorage.getItem("yts:prefs")||"{}");if(p.tema==="lectura")document.documentElement.classList.add("lectura");else if(p.tema==="oscuro"||(p.tema!=="claro"&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("oscuro");if(p.letra)document.documentElement.style.setProperty("--escala",p.letra)}catch(e){}${libro ? 'document.documentElement.classList.add("libro");' : ""}</script>
</head>
<body class="${clase}"${estilo ? ` style="${estilo}"` : ""}>
${SPRITE}
<a class="saltar" href="#contenido">Saltar al contenido</a>
<header class="barra">
  <div class="barra-in">
    <a class="marca" href="index.html" aria-label="YATUSAS · SAS, ir al inicio">
      <img src="assets/marca/simbolo-128.png" width="48" height="48" alt="Logo de YATUSAS">
      <span class="marca-txt"><span class="marca-1">YATUSAS</span><span class="marca-2">Sistemas Ambientales y Sociedades · NM</span></span>
    </a>
    <form class="busca-barra" action="buscar.html" method="get" role="search">
      <label class="sr-only" for="q-barra">Buscar en el sitio</label>
      ${ico("buscar")}
      <input id="q-barra" name="q" type="search" placeholder="Buscar un concepto…" autocomplete="off" data-autocompletar>
      <div class="sugerencias" role="listbox" aria-label="Sugerencias" hidden></div>
    </form>
    <div class="herramientas">
      <button type="button" class="btn-ico" data-letra="-1" aria-label="Letra más pequeña"><span aria-hidden="true">A−</span></button>
      <button type="button" class="btn-ico" data-letra="1" aria-label="Letra más grande"><span aria-hidden="true">A+</span></button>
      <button type="button" class="btn-ico" data-tema-oscuro aria-label="Cambiar el fondo: día, noche o lectura" title="Fondo: día, noche o lectura">${ico("luna", "solo-claro")}${ico("libro", "solo-oscuro")}${ico("sol", "solo-lectura")}</button>
      <button type="button" class="btn-ico btn-menu" aria-expanded="false" aria-controls="menu-principal" aria-label="Abrir menú">${ico("menu")}</button>
    </div>
  </div>
  <nav id="menu-principal" class="menu" aria-label="Principal">
    <ul>${nav.map(([u, t, k]) => `<li><a href="${u}"${k === activo ? ' aria-current="page"' : ""}>${t}</a></li>`).join("")}</ul>
  </nav>
</header>
${cuerpo}
<footer class="pie">
  <div class="pie-in">
    <img src="assets/marca/simbolo-128.png" width="64" height="64" alt="Logo de YATUSAS" loading="lazy">
    <div>
      <p class="pie-legal">${PIE}</p>
      <p class="pie-nota">Contenido de Nivel Medio basado en las separatas y guiones del curso. Diagramas propios. Fotos con licencia libre, con su crédito.</p>
    </div>
  </div>
</footer>
${datos}
<script src="assets/indice.js?v=${VERSION}" defer></script>
<script src="assets/app.js?v=${VERSION}" defer></script>
</body>
</html>`;
}

// ---------------------------------------------------------------- lectura del contenido
const SUBTEMAS = {}; // codigo -> datos
const GLOSARIO = new Map(); // norm(término) -> {termino, def, subtemas:Set}
const INDICE = [];

for (const tema of TEMAS) {
  const dir = path.join(RAIZ, "contenido", tema.id);
  if (!existe(dir)) continue;
  for (const archivo of fs.readdirSync(dir).filter((f) => f.endsWith(".md")).sort()) {
    const { datos, cuerpo } = frontmatter(leer(path.join(dir, archivo)));
    const codigo = datos.codigo;
    if (!codigo) { aviso(`${archivo}: falta «codigo» en el encabezado`); continue; }
    const sec = secciones(cuerpo);
    const quizP = path.join(RAIZ, "quiz", `${codigo}.json`), cartasP = path.join(RAIZ, "flashcards", `${codigo}.json`);
    const quiz = existe(quizP) ? JSON.parse(leer(quizP)) : [];
    const cartas = existe(cartasP) ? JSON.parse(leer(cartasP)) : [];
    // validación
    if (quiz.length !== 5) aviso(`${codigo}: el quiz tiene ${quiz.length} preguntas (se piden 5)`);
    quiz.forEach((q, k) => {
      if (!Array.isArray(q.opciones) || q.opciones.length < 2) aviso(`${codigo}: pregunta ${k + 1} sin opciones`);
      if (!(Number.isInteger(q.correcta) && q.correcta >= 0 && q.correcta < q.opciones.length)) aviso(`${codigo}: pregunta ${k + 1}, «correcta» fuera de rango`);
      if (!q.explicacion) aviso(`${codigo}: pregunta ${k + 1} sin explicación`);
    });
    cartas.forEach((c, k) => { if (!c.frente || !c.reverso) aviso(`${codigo}: tarjeta ${k + 1} incompleta`); });
    if (/\[PENDIENTE\]/.test(cuerpo)) aviso(`${codigo}: contiene [PENDIENTE]`);
    SUBTEMAS[codigo] = { codigo, datos, sec, quiz, cartas, tema, archivo };
  }
}

// ---------------------------------------------------------------- página de cada subtema
const BLOQUES = [
  ["en-1-minuto", "En 1 minuto", "reloj"],
  ["apuntes", "Apuntes", "apuntes"],
  ["glosario", "Glosario del subtema", "glosario"],
  ["diagrama", "Diagrama interactivo", "diagrama"],
  ["caso-de-estudio", "Caso de estudio", "caso"],
  ["video", "Video", "video"],
  ["errores-frecuentes", "Errores frecuentes y términos de instrucción", "alerta"],
  ["practica", "¡Practica!", "practica"],
  ["conexiones", "Se relaciona con…", "enlace"],
  ["fuentes", "Fuentes", "fuente"],
];

const ordenSub = TEMAS.flatMap((t) => t.subtemas.map((s) => s.codigo)).filter((c) => SUBTEMAS[c]);

for (const codigo of ordenSub) {
  const S = SUBTEMAS[codigo];
  const { datos, sec, tema } = S;
  const url = pagSub(codigo);
  const ctx = { toc: [], diagramas: [] };
  const titulo = datos.titulo || tituloDe(codigo);
  const html = {};

  html["en-1-minuto"] = md(sec["en-1-minuto"]?.texto ?? "", ctx);
  const ctxAp = { toc: [], diagramas: [] };
  // los apuntes se parten en páginas: una por cada apartado ### (modo libro)
  const trozosAp = partirPor(sec["apuntes"]?.texto ?? "", (t) => /^###\s+/.test(t)).map((tx) => {
    const h = tx.match(/^###\s+(.+)$/m);
    return { html: md(tx, ctxAp), titulo: h ? quitarHtml(enLinea(h[1])) : "Apuntes", ancla: h ? slug(h[1]) : "apuntes" };
  });
  html["apuntes"] = trozosAp.map((x) => x.html).join("\n");
  // glosario del subtema
  const glos = glosarioDe(sec["glosario"]?.texto ?? "");
  S.glosario = glos;
  for (const g of glos) {
    const k = norm(g.termino);
    if (GLOSARIO.has(k)) {
      GLOSARIO.get(k).subtemas.add(codigo);
      if (GLOSARIO.get(k).def !== g.def) aviso(`Glosario: «${g.termino}» tiene otra definición en ${codigo}; se conserva la primera`);
    } else GLOSARIO.set(k, { termino: g.termino, def: g.def, subtemas: new Set([codigo]) });
  }
  html["glosario"] = glos.length
    ? `<dl class="glosario-sub">${glos.map((g) => `<div class="termino"><dt><a href="glosario.html#${slug(g.termino)}">${esc(g.termino)}</a></dt><dd>${enLinea(g.def)}</dd></div>`).join("")}</dl>`
    : `<p class="pendiente">[PENDIENTE] Glosario</p>`;
  // una página por diagrama
  const trozosDg = partirPor(sec["diagrama"]?.texto ?? "", (t) => /^::diagrama\s/.test(t)).map((tx) => {
    const d = tx.match(/^\s*::diagrama\s+([\w.-]+)/m);
    const h = md(tx, ctx);
    const t = (h.match(/<figcaption><strong>([\s\S]*?)\.<\/strong>/) ?? [])[1];
    return { html: h, titulo: t ? quitarHtml(t) : "Diagrama interactivo", ancla: d ? `dg-${slug(d[1])}` : "diagrama" };
  });
  html["diagrama"] = trozosDg.map((x) => x.html).join("\n");
  html["caso-de-estudio"] = md(sec["caso-de-estudio"]?.texto ?? "", ctx);
  // video
  const vids = VIDEOS[codigo] ?? [];
  const tituloVideo = datos.video_titulo || `Video de ${codigo} ${titulo}`;
  html["video"] = vids.length
    ? vids.map((v) => {
      const id = (v.url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) ?? [])[1];
      return id
        ? `<div class="video-fachada" data-video="${id}"><button type="button" class="video-boton">${ico("video")}<span>Ver: ${esc(v.titulo)}</span><small>Se carga al tocar (YouTube, sin cookies)</small></button></div>`
        : `<p><a href="${esc(v.url)}" target="_blank" rel="noopener">${esc(v.titulo)}</a></p>`;
    }).join("")
    : `<div class="video-pronto">${ico("video")}<div><p class="video-pronto-t">${esc(tituloVideo)}</p><p>Próximamente. El enlace aparecerá aquí cuando el video esté publicado.</p></div></div>`;
  html["errores-frecuentes"] = md((sec["errores-frecuentes"]?.texto ?? "") + "\n", ctx) +
    (sec["terminos-de-instruccion"] ? `<h3 id="terminos-de-instruccion">Términos de instrucción típicos</h3>${md(sec["terminos-de-instruccion"].texto, ctx)}` : "");
  // práctica
  const practicaCartas = `<div class="practica-col">
    <h3 id="tarjetas">Tarjetas de memoria <span class="contador" data-contador-cartas></span></h3>
    <p class="ayuda">Piensa la respuesta, gira la tarjeta y marca si ya la sabes. Las que marques como «Repasar» quedan pendientes en Mi progreso.</p>
    <div class="cartas" data-cartas></div>
  </div>
<noscript><p class="pendiente">La práctica necesita JavaScript activado.</p></noscript>`;
  const practicaQuiz = `<div class="practica-col">
    <h3 id="mini-quiz">Mini-quiz de 5 preguntas</h3>
    <p class="ayuda">Elige una opción: verás al instante si es correcta y por qué.</p>
    <div class="quiz" data-quiz></div>
  </div>`;
  html["practica"] = `<div class="practica">${practicaCartas}${practicaQuiz}</div>`;
  // conexiones
  const conex = (sec["conexiones"]?.texto ?? "").split(/\r?\n/).map((l) => l.trim().match(/^-\s+\[(\d\.\d)\]\s*(.*)$/)).filter(Boolean);
  html["conexiones"] = `<ul class="conexiones">${conex.map(([, c, txt]) => {
    const t = temaDe(c);
    const pub = SUBTEMAS[c];
    const inner = `<span class="conex-cod" style="--c:${t?.color}">${c}</span><span class="conex-txt"><strong>${esc(tituloDe(c))}</strong><span>${enLinea(txt)}</span></span>`;
    return `<li>${pub ? `<a class="conex" href="${pagSub(c)}">${inner}</a>` : `<span class="conex conex-pronto">${inner}<em>en preparación</em></span>`}</li>`;
  }).join("")}</ul>`;
  html["fuentes"] = md(sec["fuentes"]?.texto ?? "", ctx);

  // índice de búsqueda
  INDICE.push({ t: `${codigo} ${titulo}`, u: url, c: `Tema ${tema.num} · Subtema`, x: quitarHtml(html["en-1-minuto"]).slice(0, 400) });
  const partesAp = (sec["apuntes"]?.texto ?? "").split(/^###\s+(.+)$/m);
  for (let k = 1; k < partesAp.length; k += 2) {
    INDICE.push({ t: partesAp[k].trim(), u: `${url}#${slug(partesAp[k])}`, c: `${codigo} ${titulo} · Apuntes`, x: quitarHtml(md(partesAp[k + 1] ?? "")).slice(0, 600) });
  }
  INDICE.push({ t: `Caso de estudio: ${quitarHtml(md((sec["caso-de-estudio"]?.texto ?? "").split("\n").find((l) => l.startsWith("###"))?.replace(/^###\s*/, "") ?? titulo))}`, u: `${url}#caso-de-estudio`, c: `${codigo} ${titulo}`, x: quitarHtml(html["caso-de-estudio"]).slice(0, 400) });
  INDICE.push({ t: `Errores frecuentes en ${codigo}`, u: `${url}#errores-frecuentes`, c: `${codigo} ${titulo}`, x: quitarHtml(html["errores-frecuentes"]).slice(0, 400) });

  // navegación anterior/siguiente
  const pos = ordenSub.indexOf(codigo);
  const ant = ordenSub[pos - 1], sig = ordenSub[pos + 1];

  // ---- modo libro: el subtema se lee por páginas que se pasan hacia los lados
  const B = Object.fromEntries(BLOQUES.map(([id, t, ic], k) => [id, { t, ic, n: k + 2 }]));
  const seccion = (id, contenido, { primera = true, parte = 1, partes = 1 } = {}) => {
    const b = B[id];
    const parteTxt = partes > 1 ? `<p class="hoja-parte">${esc(b.t)} · parte ${parte} de ${partes}</p>` : "";
    return primera
      ? `<section id="${id}" class="bloque bloque-${id}" aria-labelledby="h-${id}">${parteTxt}<h2 id="h-${id}"><span class="bloque-num">${b.n}</span>${ico(b.ic)}${b.t}</h2>\n${contenido}\n</section>`
      : `<section class="bloque bloque-${id} bloque-sigue" aria-label="${esc(b.t)}, parte ${parte} de ${partes}">${parteTxt}\n${contenido}\n</section>`;
  };
  const sinCodigo = (s) => s.replace(/^\d\.\d\.\d+(–\d\.\d\.\d+)?\s*/, "");
  const hojas = [];
  const hoja = (titulo, ancla, cont, grupo = "") => hojas.push({ titulo, ancla, cont, grupo });
  const cabecera = `<header class="sub-cabecera" id="portada">
    <div class="sub-cabecera-txt">
      <p class="sub-etiquetas"><span class="sub-codigo">${codigo}</span><span class="insignia-nm" title="Nivel Medio">NM</span><span class="chip-concepto">${ico("idea")}Concepto clave: ${esc(datos.concepto)}</span></p>
      <h1>${esc(titulo)}</h1>
      <p class="pregunta-guia"><span>Pregunta guía</span>${enLinea(datos.pregunta_guia ?? "")}</p>
      <div class="sub-acciones">
        <button type="button" class="btn btn-estudiado" data-estudiado="${codigo}" aria-pressed="false">${ico("check")}<span>Marcar como estudiado</span></button>
        <button type="button" class="btn btn-sec" data-imprimir>${ico("imprimir")}<span>Imprimir apuntes</span></button>
      </div>
    </div>
    <div class="sub-cabecera-ico" aria-hidden="true">${ico(tema.icono)}</div>
  </header>`;
  hoja("Portada y resumen", "portada", cabecera + seccion("en-1-minuto", html["en-1-minuto"]));
  trozosAp.forEach((x, k) => hoja(sinCodigo(x.titulo), x.ancla, seccion("apuntes", x.html, { primera: k === 0, parte: k + 1, partes: trozosAp.length }), "Apuntes"));
  hoja("Glosario del subtema", "glosario", seccion("glosario", html["glosario"]));
  trozosDg.forEach((x, k) => hoja(x.titulo, x.ancla, seccion("diagrama", x.html, { primera: k === 0, parte: k + 1, partes: trozosDg.length }), "Diagramas"));
  const tituloCaso = (sec["caso-de-estudio"]?.texto ?? "").match(/^###\s+(.+)$/m);
  hoja(tituloCaso ? `Caso: ${quitarHtml(enLinea(tituloCaso[1]))}` : "Caso de estudio", "caso-de-estudio", seccion("caso-de-estudio", html["caso-de-estudio"]));
  hoja("Video", "video", seccion("video", html["video"]));
  hoja("Errores frecuentes y términos de instrucción", "errores-frecuentes", seccion("errores-frecuentes", html["errores-frecuentes"]));
  hoja("Tarjetas de memoria", "practica", seccion("practica", `<div class="practica">${practicaCartas}</div>`, { parte: 1, partes: 2 }), "¡Practica!");
  hoja("Mini-quiz", "mini-quiz", seccion("practica", `<div class="practica">${practicaQuiz}</div>`, { primera: false, parte: 2, partes: 2 }), "¡Practica!");
  hoja("Conexiones, fuentes y cierre", "conexiones", seccion("conexiones", html["conexiones"]) + seccion("fuentes", html["fuentes"]) +
    `<section class="bloque fin-subtema" aria-labelledby="h-fin"><h2 id="h-fin">${ico("check")}Fin de ${codigo}</h2>
  <p>¿Ya dominas este subtema? Márcalo como estudiado para ver tu avance en <a href="progreso.html">Mi progreso</a>.</p>
  <div class="sub-acciones"><button type="button" class="btn btn-estudiado" data-estudiado="${codigo}" aria-pressed="false">${ico("check")}<span>Marcar como estudiado</span></button></div>
</section>
<nav class="anterior-siguiente" aria-label="Subtemas">
  ${ant ? `<a href="${pagSub(ant)}">${ico("atras")}<span><small>Subtema anterior</small>${ant} ${esc(tituloDe(ant))}</span></a>` : "<span></span>"}
  ${sig ? `<a href="${pagSub(sig)}" class="sig"><span><small>Subtema siguiente</small>${sig} ${esc(tituloDe(sig))}</span>${ico("flecha")}</a>` : "<span></span>"}
</nav>`);
  const N = hojas.length;
  const tituloHoja = (h) => (h.grupo && h.grupo !== "Diagramas" ? `${h.grupo} · ${h.titulo}` : h.titulo);
  // índice de páginas
  let tocHtml = "", grupoAbierto = "";
  hojas.forEach((h, i) => {
    if (h.grupo !== grupoAbierto) {
      if (grupoAbierto) tocHtml += "</ol></li>";
      if (h.grupo) tocHtml += `<li><span class="toc-grupo">${esc(h.grupo)}</span><ol class="toc-sub">`;
      grupoAbierto = h.grupo;
    }
    tocHtml += `<li><a href="#${h.ancla}" data-hoja="${i}"${i === 0 ? ' class="activo" aria-current="page"' : ""}><span class="toc-n">${i + 1}</span><span>${esc(h.titulo)}</span></a></li>`;
  });
  if (grupoAbierto) tocHtml += "</ol></li>";
  const txtAnt = ant ? `Subtema ${ant} ${tituloDe(ant)}` : "", txtSig = sig ? `Subtema ${sig} ${tituloDe(sig)}` : "";
  const cuerpoPag = `<main id="contenido" class="subtema" tabindex="-1">
<div class="envoltura">
  <nav class="migas" aria-label="Ruta"><ol><li><a href="index.html">Inicio</a></li><li><a href="${pagTema(tema.num)}">Tema ${tema.num} · ${esc(tema.titulo)}</a></li><li aria-current="page">${codigo}</li></ol></nav>
  <div class="libro" data-libro data-ant="${ant ? pagSub(ant) : ""}" data-sig="${sig ? pagSub(sig) : ""}" data-ant-t="${esc(txtAnt)}" data-sig-t="${esc(txtSig)}">
  <div class="libro-barra">
    <button type="button" class="libro-btn" data-pag="ant" aria-label="Página anterior">${ico("atras")}</button>
    <button type="button" class="libro-estado" data-indice aria-expanded="false" aria-controls="indice-libro" aria-label="Abrir el índice de páginas">
      <span class="libro-num"><span data-pag-actual>1</span> / ${N}</span><span class="libro-tit" data-pag-titulo>${esc(tituloHoja(hojas[0]))}</span>${ico("menu", "libro-ico-indice")}
    </button>
    <button type="button" class="libro-btn" data-pag="sig" aria-label="Página siguiente">${ico("flecha")}</button>
    <span class="libro-progreso" aria-hidden="true"><span style="width:${(100 / N).toFixed(2)}%"></span></span>
  </div>
  <div class="sub-rejilla">
    <nav class="toc" id="indice-libro" aria-label="Índice de páginas de ${codigo}">
      <div class="toc-cab"><p class="toc-t">Páginas de ${codigo}</p><button type="button" class="btn-ico toc-cerrar" data-indice-cerrar aria-label="Cerrar el índice">${ico("cerrar")}</button></div>
      <ol>${tocHtml}</ol>
    </nav>
    <div class="sub-cuerpo">
      <div class="hojas">
${hojas.map((h, i) => `<article class="hoja${i === 0 ? " activa" : ""}" id="hoja-${i + 1}" data-ancla="${h.ancla}" data-titulo="${esc(tituloHoja(h))}" aria-label="Página ${i + 1} de ${N}: ${esc(tituloHoja(h))}">
${h.cont}
</article>`).join("\n")}
      </div>
      <script>(function(){try{var h=location.hash.slice(1);if(!h)return;var hs=document.querySelectorAll(".hoja"),t=h==="fin"?hs[hs.length-1]:document.getElementById(decodeURIComponent(h));t=t&&t.closest?t.closest(".hoja"):null;if(t&&!t.classList.contains("activa")){hs[0].classList.remove("activa");t.classList.add("activa")}}catch(e){}})()</script>
      <nav class="libro-pie" aria-label="Pasar de página">
        <button type="button" class="libro-paso" data-pag="ant">${ico("atras")}<span><small data-paso-ant-t>${ant ? "Subtema anterior" : "Página anterior"}</small><b data-tit-ant>${esc(txtAnt)}</b></span></button>
        <button type="button" class="libro-paso sig" data-pag="sig"><span><small data-paso-sig-t>Página siguiente</small><b data-tit-sig>${esc(tituloHoja(hojas[1]))}</b></span>${ico("flecha")}</button>
      </nav>
    </div>
  </div>
  <div class="libro-velo" data-indice-cerrar hidden></div>
  <p class="sr-only" aria-live="polite" data-libro-voz></p>
  </div>
</div>
</main>`;
  const datosPag = `<script type="application/json" id="datos-pagina">${JSON.stringify({ codigo, titulo, url, quiz: S.quiz, cartas: S.cartas }).replace(/</g, "\\u003c")}</script>`;
  escribir(url, pagina({
    titulo: `${codigo} ${titulo} · YATUSAS SAS`,
    descripcion: `Apuntes, glosario, diagrama interactivo y práctica de SAS ${codigo} ${titulo} (Nivel Medio).`,
    cuerpo: cuerpoPag, activo: "temas", clase: "pag-subtema", libro: true,
    estilo: `--tema:${tema.color};--tema-tinta:${tema.tinta};--tema-claro:${tema.claro}`,
    datos: datosPag,
  }));
}

// ---------------------------------------------------------------- páginas de tema
for (const tema of TEMAS) {
  const lista = tema.subtemas.map((s) => {
    const pub = SUBTEMAS[s.codigo];
    const inner = `<span class="st-cod">${s.codigo}</span><span class="st-t">${esc(s.titulo)}</span>${pub ? `<span class="st-barra" data-barra-sub="${s.codigo}"><span></span></span>` : `<em class="st-pronto">en preparación</em>`}`;
    return `<li>${pub ? `<a class="st aparece" href="${pagSub(s.codigo)}">${inner}${ico("flecha")}</a>` : `<span class="st st-off">${inner}</span>`}</li>`;
  }).join("");
  const cuerpo = `<main id="contenido" tabindex="-1">
<div class="envoltura">
  <nav class="migas" aria-label="Ruta"><ol><li><a href="index.html">Inicio</a></li><li aria-current="page">Tema ${tema.num}</li></ol></nav>
  <header class="tema-cabecera aparece"><div class="tema-cabecera-ico" aria-hidden="true">${ico(tema.icono)}</div><div><p class="sobre">Tema ${tema.num}</p><h1>${esc(tema.titulo)}</h1><p>${tema.subtemas.length} subtemas de Nivel Medio.</p></div></header>
  <ol class="lista-subtemas">${lista}</ol>
</div></main>`;
  escribir(pagTema(tema.num), pagina({ titulo: `Tema ${tema.num} · ${tema.titulo} · YATUSAS SAS`, descripcion: `Subtemas del tema ${tema.num} de SAS: ${tema.titulo}.`, cuerpo, activo: "temas", clase: "pag-tema", estilo: `--tema:${tema.color};--tema-tinta:${tema.tinta};--tema-claro:${tema.claro}` }));
}

// ---------------------------------------------------------------- inicio
{
  const tarjetas = TEMAS.map((t, k) => {
    const pubs = t.subtemas.filter((s) => SUBTEMAS[s.codigo]).length;
    return `<li><a class="tarjeta-tema aparece" href="${pagTema(t.num)}" style="--tema:${t.color};--tema-tinta:${t.tinta};--tema-claro:${t.claro};--retardo:${k * 60}ms">
  <span class="tt-ico" aria-hidden="true">${ico(t.icono)}</span>
  <span class="tt-num">Tema ${t.num}</span>
  <span class="tt-titulo">${esc(t.titulo)}</span>
  <span class="tt-sub">${t.subtemas.map((s) => s.codigo).join(" · ")}</span>
  <span class="tt-estado">${pubs ? `${pubs} de ${t.subtemas.length} subtemas listos` : "En preparación"}</span>
  <span class="tt-barra" data-barra-tema="${t.id}" aria-hidden="true"><span></span></span>
</a></li>`;
  }).join("");
  const cuerpo = `<main id="contenido" tabindex="-1">
<section class="portada">
  <div class="envoltura portada-in">
    <div class="portada-txt aparece">
      <p class="sobre">Sitio de estudio · Nivel Medio</p>
      <h1>Todo SAS en un solo lugar, <span>a tu ritmo</span></h1>
      <p class="portada-lead">Apuntes claros, diagramas que se tocan, glosario, tarjetas de memoria y mini-quizzes de los 8 temas de Sistemas Ambientales y Sociedades.</p>
      <form class="busca-grande" action="buscar.html" method="get" role="search">
        <label for="q-portada" class="sr-only">¿Qué quieres repasar?</label>
        ${ico("buscar")}
        <input id="q-portada" name="q" type="search" placeholder="¿Qué quieres repasar? Ej.: retroalimentación" autocomplete="off" data-autocompletar>
        <button class="btn" type="submit">Buscar</button>
        <div class="sugerencias" role="listbox" aria-label="Sugerencias" hidden></div>
      </form>
      <p class="atajos">Prueba: <a href="buscar.html?q=huella%20ecol%C3%B3gica">huella ecológica</a> · <a href="buscar.html?q=punto%20de%20inflexi%C3%B3n">punto de inflexión</a> · <a href="buscar.html?q=ecoc%C3%A9ntrico">ecocéntrico</a></p>
    </div>
    <div class="portada-logo aparece"><img src="assets/marca/logo-horizontal-720.png" srcset="assets/marca/logo-horizontal-720.png 720w, assets/marca/logo-horizontal-1200.png 1200w" sizes="(min-width: 900px) 520px, 92vw" width="720" height="288" alt="Logo YA TU SAS: un planeta con los 8 temas de Sistemas Ambientales y Sociedades"></div>
  </div>
</section>
<div class="envoltura">
  <section class="continua" data-continua hidden aria-labelledby="h-continua">
    <h2 id="h-continua">${ico("libro")}Continúa donde te quedaste</h2>
    <div class="continua-in"></div>
  </section>
  <section id="temas" class="mapa" aria-labelledby="h-temas">
    <h2 id="h-temas">Mapa de los 8 temas</h2>
    <p class="ayuda">Cada tema tiene su color. La barra muestra cuántos subtemas marcaste como estudiados.</p>
    <ol class="tarjetas-temas">${tarjetas}</ol>
  </section>
  <section class="accesos" aria-label="Accesos rápidos">
    <a class="acceso aparece" href="glosario.html">${ico("glosario")}<span><strong>Glosario A–Z</strong><small>Todos los términos con su definición breve</small></span></a>
    <a class="acceso aparece" href="progreso.html">${ico("progreso")}<span><strong>Mi progreso</strong><small>Subtemas estudiados, puntajes y tarjetas pendientes</small></span></a>
    <a class="acceso aparece" href="examenes.html">${ico("examen")}<span><strong>Exámenes y trabajos</strong><small>Términos de instrucción, Pruebas 1 y 2, TI y monografía</small></span></a>
  </section>
</div>
</main>`;
  escribir("index.html", pagina({ titulo: "YATUSAS · SAS — Estudia Sistemas Ambientales y Sociedades (NM)", descripcion: "Sitio de estudio de SAS Nivel Medio de YATUSAS: apuntes, glosario, diagramas interactivos, tarjetas y mini-quizzes de los temas 1 a 8.", cuerpo, activo: "inicio", clase: "pag-inicio" }));
}

// ---------------------------------------------------------------- glosario A–Z
{
  const terminos = [...GLOSARIO.values()].sort((a, b) => norm(a.termino).localeCompare(norm(b.termino), "es"));
  const letras = [...new Set(terminos.map((t) => norm(t.termino)[0].toUpperCase()))];
  const porLetra = letras.map((L) => `<section class="letra" id="letra-${L}" aria-labelledby="h-letra-${L}"><h2 id="h-letra-${L}">${L}</h2><dl>${terminos.filter((t) => norm(t.termino)[0].toUpperCase() === L).map((t) => {
    const subs = [...t.subtemas].sort();
    const temasT = [...new Set(subs.map((c) => temaDe(c).id))];
    return `<div class="termino" id="${slug(t.termino)}" data-temas="${temasT.join(" ")}" data-texto="${esc(norm(t.termino + " " + t.def))}"><dt>${esc(t.termino)}</dt><dd>${enLinea(t.def)}<span class="termino-subs">${subs.map((c) => `<a href="${pagSub(c)}" style="--c:${temaDe(c).color}">${c}</a>`).join("")}</span></dd></div>`;
  }).join("")}</dl></section>`).join("");
  for (const t of terminos) INDICE.push({ t: t.termino, u: `glosario.html#${slug(t.termino)}`, c: "Glosario", x: t.def });
  const temasCon = TEMAS.filter((t) => terminos.some((x) => [...x.subtemas].some((c) => temaDe(c).id === t.id)));
  const cuerpo = `<main id="contenido" tabindex="-1"><div class="envoltura">
  <nav class="migas" aria-label="Ruta"><ol><li><a href="index.html">Inicio</a></li><li aria-current="page">Glosario</li></ol></nav>
  <header class="pag-cabecera aparece"><h1>${ico("glosario")}Glosario A–Z</h1><p>${terminos.length} términos. Toca el código de un subtema para ir a sus apuntes.</p></header>
  <div class="filtros" role="group" aria-label="Filtrar el glosario">
    <label for="f-glosario" class="sr-only">Filtrar términos</label>
    <input id="f-glosario" type="search" placeholder="Filtrar términos…" data-filtro-glosario>
    <div class="chips" role="group" aria-label="Filtrar por tema">
      <button type="button" class="chip" aria-pressed="true" data-filtro-tema="">Todos</button>
      ${TEMAS.map((t) => `<button type="button" class="chip" aria-pressed="false" data-filtro-tema="${t.id}" style="--c:${t.color}"${temasCon.includes(t) ? "" : " disabled"}>Tema ${t.num}</button>`).join("")}
    </div>
  </div>
  <nav class="abecedario" aria-label="Letras">${letras.map((L) => `<a href="#letra-${L}">${L}</a>`).join("")}</nav>
  <p class="sin-resultados" data-sin-resultados hidden>No hay términos con ese filtro.</p>
  <div class="glosario-az">${porLetra}</div>
</div></main>`;
  escribir("glosario.html", pagina({ titulo: "Glosario A–Z · YATUSAS SAS", descripcion: "Glosario de Sistemas Ambientales y Sociedades (NM) con definiciones breves y filtro por tema.", cuerpo, activo: "glosario", clase: "pag-glosario" }));
}

// ---------------------------------------------------------------- buscar, progreso, exámenes
escribir("buscar.html", pagina({
  titulo: "Buscar · YATUSAS SAS", descripcion: "Buscador del sitio de estudio de SAS. Funciona sin internet.", activo: "", clase: "pag-buscar",
  cuerpo: `<main id="contenido" tabindex="-1"><div class="envoltura">
  <header class="pag-cabecera"><h1>${ico("buscar")}Buscar</h1><p>Busca en los apuntes, los casos y el glosario. Funciona sin internet.</p></header>
  <form class="busca-grande" action="buscar.html" method="get" role="search">
    <label for="q-pagina" class="sr-only">Término de búsqueda</label>${ico("buscar")}
    <input id="q-pagina" name="q" type="search" placeholder="Escribe un concepto…" autocomplete="off">
    <button class="btn" type="submit">Buscar</button>
  </form>
  <p class="resultados-resumen" aria-live="polite" data-resumen></p>
  <ol class="resultados" data-resultados></ol>
</div></main>`,
}));
escribir("progreso.html", pagina({
  titulo: "Mi progreso · YATUSAS SAS", descripcion: "Tu avance: subtemas estudiados, puntajes de los quizzes y tarjetas pendientes.", activo: "progreso", clase: "pag-progreso",
  cuerpo: `<main id="contenido" tabindex="-1"><div class="envoltura">
  <nav class="migas" aria-label="Ruta"><ol><li><a href="index.html">Inicio</a></li><li aria-current="page">Mi progreso</li></ol></nav>
  <header class="pag-cabecera"><h1>${ico("progreso")}Mi progreso</h1><p>Se guarda solo en este navegador. No se envía a ningún sitio ni pide datos personales.</p></header>
  <div class="resumen-progreso" data-resumen-progreso></div>
  <div class="tabla-progreso" data-tabla-progreso></div>
  <p><button type="button" class="btn btn-sec" data-borrar-progreso>${ico("girar")}Borrar mi progreso</button></p>
</div></main>`,
}));
escribir("examenes.html", pagina({
  titulo: "Exámenes y trabajos · YATUSAS SAS", descripcion: "Términos de instrucción, consejos para la Prueba 1 y la Prueba 2, trabajo interno y monografía de SAS.", activo: "examenes", clase: "pag-examenes",
  cuerpo: `<main id="contenido" tabindex="-1"><div class="envoltura">
  <nav class="migas" aria-label="Ruta"><ol><li><a href="index.html">Inicio</a></li><li aria-current="page">Exámenes y trabajos</li></ol></nav>
  <header class="pag-cabecera"><h1>${ico("examen")}Exámenes y trabajos</h1><p>Términos de instrucción, consejos para la Prueba 1 y la Prueba 2, el trabajo interno y la monografía.</p></header>
  <div class="video-pronto">${ico("examen")}<div><p class="video-pronto-t">Sección en preparación</p><p>Llegará en la siguiente fase, con los consejos de tus videos instructivos. Mientras tanto, cada subtema trae sus términos de instrucción típicos.</p></div></div>
</div></main>`,
}));

// ---------------------------------------------------------------- datos para el navegador
const datosNav = {
  temas: TEMAS.map((t) => ({ id: t.id, num: t.num, titulo: t.titulo, color: t.color, url: pagTema(t.num), subtemas: t.subtemas.map((s) => s.codigo) })),
  subtemas: TEMAS.flatMap((t) => t.subtemas.map((s) => ({
    codigo: s.codigo, titulo: s.titulo, tema: t.id, color: t.color, publicado: !!SUBTEMAS[s.codigo],
    url: SUBTEMAS[s.codigo] ? pagSub(s.codigo) : null, cartas: SUBTEMAS[s.codigo]?.cartas.length ?? 0,
    cartasTxt: (SUBTEMAS[s.codigo]?.cartas ?? []).map((c) => c.frente),
  }))),
};
fs.mkdirSync(path.join(SALIDA, "assets"), { recursive: true });
escribir("assets/indice.js", `/* Generado por build.mjs: no editar. */\nwindow.YTS_INDICE=${JSON.stringify(INDICE)};\nwindow.YTS_DATOS=${JSON.stringify(datosNav)};\n`);

// ---------------------------------------------------------------- recursos
copiarDir(path.join(RAIZ, "plantilla"), path.join(SALIDA, "assets"));
copiarDir(path.join(RAIZ, "recursos", "fonts"), path.join(SALIDA, "assets", "fonts"));
copiarDir(path.join(RAIZ, "recursos", "marca"), path.join(SALIDA, "assets", "marca"));
copiarDir(path.join(RAIZ, "recursos", "img"), path.join(SALIDA, "assets", "img"));
escribir(".nojekyll", "");

// ---------------------------------------------------------------- control de enlaces internos
let rotos = 0;
for (const f of fs.readdirSync(SALIDA).filter((x) => x.endsWith(".html"))) {
  const h = leer(path.join(SALIDA, f));
  const ids = new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const [, href] of h.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|data:)/.test(href)) continue;
    const [archivo, ancla] = href.split("#");
    const destino = archivo ? path.join(SALIDA, archivo.split("?")[0]) : path.join(SALIDA, f);
    if (archivo && !existe(destino)) { aviso(`Enlace roto en ${f}: ${href}`); rotos++; continue; }
    if (ancla && !/^letra-/.test(ancla)) {
      const otra = archivo ? leer(destino) : h;
      if (!new RegExp(`id="${ancla.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`).test(otra)) { aviso(`Ancla rota en ${f}: ${href}`); rotos++; }
    }
  }
}

console.log(`Sitio generado en ${SALIDA}`);
console.log(`Subtemas publicados: ${ordenSub.join(", ") || "ninguno"} · términos del glosario: ${GLOSARIO.size} · entradas del buscador: ${INDICE.length} · enlaces rotos: ${rotos}`);
if (AVISOS.length) { console.log(`\nAvisos (${AVISOS.length}):`); for (const a of AVISOS) console.log(" - " + a); }
