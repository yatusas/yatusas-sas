// YATUSAS · SAS, versión 2 (misiones). Uso: node v2/construir.mjs
// Genera ux/prototipo/. Lee el mismo contenido de la versión 1 y no lo modifica.
// Seguridad: las páginas no llevan programas ni estilos escritos dentro del HTML (compatibles con una CSP estricta).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const V2 = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.dirname(V2);
const SALIDA = path.join(RAIZ, "ux", "prototipo");
const leer = (...p) => fs.readFileSync(path.join(...p), "utf8").replace(/^\uFEFF/, "");
const json = (...p) => JSON.parse(leer(...p));
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const norm = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const slug = (s) => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const sinMarcas = (s) => s.replace(/\*\*|==|`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

const TEMAS = json(RAIZ, "datos", "temario.json").temas;
const CRED = json(V2, "recursos", "creditos.json");
const V = Date.now().toString(36);

// ------------------------------------------------------------------ iconos propios
const I = {
  buscar: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
  sig: '<path d="M5 12h14M13 6l6 6-6 6"/>', ant: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
  intro: '<path d="M3 19l6-9 4 5 3-4 5 8z"/><circle cx="16.5" cy="6.5" r="2"/>',
  teoria: '<path d="M12 6c-2-1.6-5-2-8-1.6V18c3-.4 6 0 8 1.6 2-1.6 5-2 8-1.6V4.400C17 4 14 4.400 12 6zM12 6v13.600"/>',
  juego: '<path d="M4 4h6v3a2 2 0 104 0V4h6v6h-3a2 2 0 100 4h3v6h-6v-3a2 2 0 10-4 0v3H4v-6h3a2 2 0 100-4H4z"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 114 2c-1 .7-1.500 1.200-1.500 2.300M12 17v.2"/>',
  premio: '<circle cx="12" cy="9" r="6"/><path d="M8.500 14L7 21l5-2.500L17 21l-1.500-7"/>',
  hoja: '<path d="M5 19C4 10 10 4 20 4c0 10-6 16-15 15zM5 19l8-8"/>',
  mochila: '<path d="M6 9a6 6 0 0112 0v11H6zM9 5a3 3 0 016 0M9 13h6v4H9z"/>',
  check: '<path d="M4 12.500l5 5L20 6.500"/>',
};
const ico = (n, c = "") => `<svg class="ico ${c}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${I[n]}</svg>`;

// ------------------------------------------------------------------ Markdown -> bloques
// Un término en **negrita** se muestra en el color del tema solo si está en el glosario (la primera vez) y se puede tocar.
// Las demás negritas del texto original pasan a peso normal. Los rótulos de lista («Entradas:») van en color.
function lector(glosario) {
  const claves = new Map();
  const raiz = (s) => norm(s).replace(/\(.*?\)/g, "").trim().split(/\s+/).map((p) => p.replace(/(es|s)$/, "")).join(" ");
  glosario.forEach((g, i) => { claves.set(raiz(g.t), i); });
  const vistos = new Set();
  const enLinea = (s) => {
    let t = esc(s);
    t = t.replace(/`([^`]+)`/g, "$1").replace(/==([^=]+)==/g, "$1");
    t = t.replace(/\*\*([^*]+)\*\*/g, (_, x) => {
      if (/:$/.test(x)) return `<span class="rotulo">${x}</span>`;
      const i = claves.get(raiz(x));
      if (i === undefined || vistos.has(i)) return x;
      vistos.add(i);
      return `<button type="button" class="termino" data-termino="${i}">${x}</button>`;
    });
    t = t.replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, "$1<em>$2</em>");
    return t.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>').replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  };
  const pal = (s) => sinMarcas(s).split(/\s+/).filter(Boolean).length;
  function bloques(texto) {
    const L = texto.replace(/\r/g, "").split("\n"), out = [];
    let i = 0, p = [];
    const cierra = () => { if (p.length) { const x = p.join(" "); out.push({ html: `<p>${enLinea(x)}</p>`, n: pal(x), intro: /:$/.test(x) }); p = []; } };
    while (i < L.length) {
      const t = L[i].trim();
      let m;
      if ((m = t.match(/^:::(\w+)\s*(.*)$/))) {
        cierra(); const d = []; i++;
        while (i < L.length && L[i].trim() !== ":::") d.push(L[i++]);
        i++;
        const titulo = m[2] || { clave: "Idea clave", ejemplo: "Ejemplo", ojo: "¡Ojo!", nota: "Nota", examen: "Para el examen" }[m[1]] || m[1];
        const b = bloques(d.join("\n"));
        out.push({ html: `<aside class="recuadro"><h4>${esc(titulo)}</h4>${b.map((x) => x.html).join("")}</aside>`, n: b.reduce((a, x) => a + x.n, 0) + 6, solo: true });
        continue;
      }
      if (/^::(foto|diagrama)/.test(t)) { cierra(); i++; continue; } // las fotos y los diagramas se colocan aparte
      if (t.startsWith("|")) {
        cierra(); const f = [];
        while (i < L.length && L[i].trim().startsWith("|")) f.push(L[i++].trim());
        const c = (r) => r.replace(/^\||\|$/g, "").split("|").map((x) => x.trim());
        const cab = c(f[0]);
        out.push({ n: pal(f.join(" ").replace(/[|-]/g, " ")), solo: true, html: `<table><thead><tr>${cab.map((x) => `<th scope="col">${enLinea(x)}</th>`).join("")}</tr></thead><tbody>${f.slice(2).map((r) => `<tr>${c(r).map((x, k) => (k ? `<td data-l="${esc(sinMarcas(cab[k]))}">${enLinea(x)}</td>` : `<th scope="row">${enLinea(x)}</th>`)).join("")}</tr>`).join("")}</tbody></table>` });
        continue;
      }
      if (/^(-|\d+\.)\s+/.test(t)) {
        cierra(); const ol = /^\d/.test(t), it = [];
        while (i < L.length && /^(-|\d+\.)\s+/.test(L[i].trim())) it.push(L[i++].trim().replace(/^(-|\d+\.)\s+/, ""));
        out.push({ html: `<${ol ? "ol" : "ul"}>${it.map((x) => `<li>${enLinea(x)}</li>`).join("")}</${ol ? "ol" : "ul"}>`, n: pal(it.join(" ")), lista: true });
        continue;
      }
      if (!t) { cierra(); i++; continue; }
      p.push(t); i++;
    }
    cierra();
    return out;
  }
  // reparte los bloques en tarjetas breves (máx. ~105 palabras; tablas y recuadros largos van solos)
  function tarjetas(texto, max = 105) {
    const out = []; let act = [], n = 0;
    const corta = () => { if (act.length) out.push(act.map((x) => x.html).join("\n")); act = []; n = 0; };
    const bs = bloques(texto);
    bs.forEach((b, k) => {
      const previaEsIntro = act.length === 1 && act[0].intro;
      if (act.length && n + b.n > max && !previaEsIntro) {
        const ult = act[act.length - 1]; // un «… depende de:» viaja con su lista
        if (ult.intro) { act.pop(); corta(); act = [ult]; n = ult.n; } else corta();
      }
      act.push(b); n += b.n;
    });
    corta();
    return out;
  }
  return { enLinea, bloques, tarjetas, html: (t) => bloques(t).map((b) => b.html).join("\n") };
}

function partir(texto, nivel) {
  const re = new RegExp(`^${"#".repeat(nivel)}\\s+(.+)$`, "m"), x = texto.split(new RegExp(re.source, "gm")), o = [];
  for (let k = 1; k < x.length; k += 2) o.push({ titulo: x[k].trim(), texto: x[k + 1] ?? "" });
  return o;
}

// ------------------------------------------------------------------ piezas de página
const foto = (k, { clase = "", sizes = "(min-width:900px) 440px, 100vw", pronto = false } = {}) => {
  const c = CRED[k]; if (!c) throw new Error("Sin crédito: " + k);
  return `<figure class="foto ${clase}"><div class="foto-marco"><img src="recursos/img/${k}-1280.webp" srcset="recursos/img/${k}-640.webp 640w, recursos/img/${k}-1280.webp 1280w" sizes="${sizes}" width="${c.w}" height="${c.h}" alt="${esc(c.alt)}"${pronto ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></div><figcaption>${credito(k)}</figcaption></figure>`;
};
const credito = (k) => `Foto: <a href="${esc(CRED[k].url)}" target="_blank" rel="noopener noreferrer">${esc(CRED[k].autor)}</a>, ${esc(CRED[k].licencia)}`;
function diagrama(id) {
  let s = leer(RAIZ, "diagramas", `${id}.svg`).replace(/<\?xml[^>]*>\s*/, "");
  s = s.replace(/\sstyle="--d:\s*([\d.]+)s"/g, ' data-d="$1"').replace(/\sfont-weight="\d+"/g, "").replace("<svg", '<svg role="group"').replace(/data-info="([^"]*)"/g, (_, x) => `data-info="${x.replace(/\*\*/g, "")}"`);
  if (/\sstyle="/.test(s)) throw new Error(`${id}: quedan estilos en línea`);
  const t = (s.match(/<title>([\s\S]*?)<\/title>/) ?? [])[1];
  return `<figure class="diagrama" data-diagrama><div class="diagrama-marco" tabindex="0" role="region" aria-label="${esc(t)}">${s}</div><p class="diagrama-info" aria-live="polite">Toca una parte del diagrama para ver qué hace.</p><figcaption>Diagrama propio de YATUSAS</figcaption></figure>`;
}
const PIE = "© YATUSAS. Recurso de estudio independiente; no está afiliado ni avalado por la Organización del Bachillerato Internacional.";
const numeros = (act) => `<nav class="numeros" aria-label="Temas del 1 al 8"><ol>${TEMAS.map((t) => `<li><a class="num t${t.num}" href="tema-${t.num}.html"${t.num === act ? ' aria-current="true"' : ""} aria-label="Tema ${t.num}: ${esc(t.titulo)}">${t.num}<span class="num-nombre" aria-hidden="true">${esc(t.titulo)}</span></a></li>`).join("")}</ol></nav>`;
function pagina({ titulo, desc, cuerpo, clase, tema = 0, datos }) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="recursos/marca/favicon-64.png">
<link rel="preload" href="recursos/fonts/SourceSerif4-Semibold.woff" as="font" type="font/woff" crossorigin>
<link rel="preload" href="recursos/fonts/SourceSans3-Regular.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="estilos.css?v=${V}">
</head>
<body class="${clase}${tema ? ` t${tema}` : ""}">
<a class="saltar" href="#contenido">Saltar al contenido</a>
<header class="cab"><div class="cab-in">
  <a class="marca" href="index.html"><img src="recursos/marca/logo-160.webp" width="167" height="160" alt=""><span><span class="marca-1">YATUSAS</span><span class="marca-2">Sistemas Ambientales y Sociedades</span></span></a>
  <div class="busca" role="search">
    <button type="button" class="busca-abrir" aria-label="Buscar">${ico("buscar")}</button>
    <div class="busca-caja"><label class="oculto" for="q">Buscar en el sitio</label>${ico("buscar")}<input id="q" type="search" placeholder="Buscar un concepto" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="resultados" aria-autocomplete="list"><kbd aria-hidden="true">/</kbd></div>
    <div class="panel" id="resultados" role="listbox" aria-label="Resultados" hidden></div>
  </div>
  <nav class="menu" aria-label="Principal"><a href="pendiente.html#glosario">Glosario</a><a href="pendiente.html#progreso">Mi progreso</a></nav>
  <p class="xp" data-xp></p>
</div>${numeros(tema)}</header>
${cuerpo}
<footer class="pie"><p>${PIE}</p><p>Nivel Medio. Contenido basado en las separatas y guiones del curso.</p></footer>
${datos ? `<script type="application/json" id="datos">${JSON.stringify(datos).replace(/</g, "\\u003c")}</script>` : ""}
<script src="indice.js?v=${V}" defer></script><script src="almacen.js?v=${V}" defer></script><script src="app.js?v=${V}" defer></script>${datos ? `<script src="mision.js?v=${V}" defer></script>` : ""}
</body>
</html>`;
}

// ------------------------------------------------------------------ misiones
const MISIONES = {};
const INDICE = [];
for (const f of fs.readdirSync(path.join(V2, "misiones")).filter((x) => x.endsWith(".json"))) {
  const cod = f.replace(".json", ""), M = json(V2, "misiones", f), tema = TEMAS.find((t) => t.num === +cod[0]);
  const crudo = leer(RAIZ, "contenido", `T${cod[0]}`, `${cod}.md`).replace(/\r/g, "");
  const fm = Object.fromEntries([...crudo.match(/^---\n([\s\S]*?)\n---/)[1].matchAll(/^(\w+):\s*(.*)$/gm)].map((m) => [m[1], m[2].replace(/^"|"$/g, "")]));
  const sec = Object.fromEntries(partir(crudo, 2).map((s) => [slug(s.titulo), s.texto]));
  const glos = [...sec.glosario.matchAll(/^-\s+\*\*(.+?)\*\*\s*:\s*(.+)$/gm)].map((m) => ({ t: m[1], d: sinMarcas(m[2]) }));
  const R = lector(glos), url = `mision-${cod.replace(".", "-")}.html`;
  MISIONES[cod] = { url, lema: M.lema };
  const pant = []; // pantallas de la misión: {paso, html, id}
  const add = (paso, html, id, cl = "") => pant.push(`<section class="pantalla ${cl}" data-paso="${paso}" id="${id}" tabindex="-1">${html}</section>`);

  // 1 · intro
  const min = [...sec["en-1-minuto"].matchAll(/^-\s+(.+)$/gm)].map((m) => m[1]);
  add(1, `<div class="portada-mision">${foto(M.portada, { clase: "paralaje", sizes: "100vw", pronto: true })}<div class="portada-txt"><p class="ruta">Misión ${cod} · Tema ${tema.num} ${esc(tema.titulo)}</p><h1>${esc(fm.titulo)}</h1><p class="lema">${esc(M.lema)}</p><p class="guia">${esc(fm.pregunta_guia)}</p><button type="button" class="boton" data-ir="sig">Empezar la misión ${ico("sig")}</button></div></div>`, "intro", "ancha");
  add(1, `<h2>La misión en 1 minuto</h2><ol class="minuto">${min.map((x) => `<li>${R.enLinea(x)}</li>`).join("")}</ol>`, "resumen");

  // 2 · teoría en tarjetas breves, con un reto entre ellas
  let nT = 0; const retos = [];
  const prefijo = (t) => (t.match(/^\d\.\d\.\d+/) ?? [""])[0], limpio = (t) => t.replace(/^\d\.\d\.\d+(–\d\.\d\.\d+)?\s*/, "");
  for (const a of partir(sec.apuntes, 3)) {
    const k = prefijo(a.titulo), ts = R.tarjetas(a.texto), id = `t-${slug(a.titulo)}`;
    INDICE.push({ t: limpio(a.titulo), c: `Misión ${cod}`, u: `${url}#${id}`, x: sinMarcas(a.texto).replace(/[|:#>-]+/g, " ").replace(/\s+/g, " ").slice(0, 500) });
    ts.forEach((h, i) => {
      const conFoto = i === 0 && M.fotos[k];
      add(2, `<div class="tarjeta${conFoto ? " con-foto" : ""}"><div class="tarjeta-txt"><p class="ruta">${esc((a.titulo.match(/^[\d.–]+/) ?? [""])[0])}${ts.length > 1 ? ` · ${i + 1} de ${ts.length}` : ""}</p><h2>${esc(limpio(a.titulo))}</h2>${h}</div>${conFoto ? foto(M.fotos[k]) : ""}</div>`, i ? `${id}-${i + 1}` : id); nT++;
    });
    if (M.diagramas[k]) { add(2, `<h2>Míralo en el diagrama</h2>${diagrama(M.diagramas[k])}`, `d-${slug(M.diagramas[k])}`); }
    if (M.retos[k]) { add(2, `<div class="reto" data-reto="${retos.length}"><p class="ruta">Reto</p></div>`, `reto-${retos.length + 1}`); retos.push(M.retos[k]); }
  }
  const caso = partir(sec["caso-de-estudio"], 3)[0], partesCaso = R.tarjetas(caso.texto, 130);
  partesCaso.forEach((h, i) => add(2, `<div class="tarjeta${i ? "" : " con-foto"}"><div class="tarjeta-txt"><p class="ruta">Caso real${partesCaso.length > 1 ? ` · ${i + 1} de ${partesCaso.length}` : ""}</p><h2>${esc(caso.titulo)}</h2>${h}</div>${i ? "" : foto(`${cod}-amazonia`)}</div>`, i ? `caso-${i + 1}` : "caso"));
  add(2, `<div class="reto" data-memoria><p class="ruta">Repaso</p><h2>Tarjetas de memoria</h2></div>`, "tarjetas");
  // 3 · minijuego, 4 · quiz, 5 · recompensa
  add(3, `<div class="juego" data-juego><h2>${esc(M.juego.titulo)}</h2><p class="ayuda">${esc(M.juego.ayuda)}</p></div><div class="juego-fin" hidden><h2>¡Bosque armado!</h2><p>${esc(M.juego.cierre)}</p>${diagrama(M.juego.diagrama)}</div>`, "juego");
  add(4, `<div data-quiz><h2>Quiz: cuida tus 3 hojas</h2></div>`, "quiz");
  const con = [...sec.conexiones.matchAll(/^-\s+\[(\d\.\d)\]\s*(.+)$/gm)];
  add(5, `<div class="premio" data-premio></div><div class="extra"><details><summary>Errores frecuentes</summary>${R.html(sec["errores-frecuentes"])}</details><details><summary>Términos de instrucción</summary>${R.html(sec["terminos-de-instruccion"])}</details><details><summary>Se relaciona con</summary><ul>${con.map((m) => `<li><span class="rotulo">${m[1]}</span> ${R.enLinea(m[2])}</li>`).join("")}</ul></details><details><summary>Fuentes</summary>${R.html(sec.fuentes)}</details></div>`, "recompensa");
  glos.forEach((g, i) => INDICE.push({ t: g.t, c: "Glosario", u: `${url}#glosario-${i}`, x: g.d }));

  // control: cada frase del contenido original debe estar en la misión
  const plano = (s) => norm(s.replace(/<[^>]+>/g, " ").replace(/&(amp|lt|gt|quot);/g, " ")).replace(/[^a-z0-9ñ]+/g, " ").trim();
  const todo = plano(pant.join(" ") + " " + glos.map((g) => `${g.t} ${g.d}`).join(" ")), usadas = ["en-1-minuto", "apuntes", "caso-de-estudio", "glosario", "errores-frecuentes", "conexiones", "terminos-de-instruccion", "fuentes"];
  for (const [k, t] of Object.entries(sec)) {
    if (!usadas.includes(k)) { console.log(`  ${cod}: sección sin usar «${k}» (${t.trim().split(/\s+/).length} palabras)`); continue; }
    for (const l of t.split("\n").map((x) => x.trim()).filter((x) => x && !/^(::|\|[\s|:-]+$|#{3} \d)/.test(x))) for (const c of l.startsWith("|") ? l.split("|") : [l.replace(/^(-|\d+\.|#+|:::\w*)\s*/, "").replace(/^\[(\d\.\d)\]/, "$1")]) { const f = plano(sinMarcas(c)); if (f && !todo.includes(f)) console.log(`  ${cod}: FALTA en ${k}: ${c.slice(0, 110)}`); }
  }

  const PASOS = [["intro", "Intro"], ["teoria", "Teoría"], ["juego", "Juego"], ["quiz", "Quiz"], ["premio", "Recompensa"]];
  fs.mkdirSync(SALIDA, { recursive: true });
  fs.writeFileSync(path.join(SALIDA, url), pagina({
    titulo: `Misión ${cod}: ${fm.titulo} · YATUSAS`, desc: M.lema, clase: "p-mision", tema: tema.num,
    cuerpo: `<div class="pasos"><ol>${PASOS.map(([i, t], k) => `<li><button type="button" data-paso-ir="${k + 1}">${ico(i)}<span>${t}</span></button></li>`).join("")}</ol><div class="avance"><span data-avance></span></div></div>
<main id="contenido" class="mision">${pant.join("\n")}</main>
<div class="mandos"><button type="button" class="boton sec" data-ir="ant">${ico("ant")}<span>Anterior</span></button><button type="button" class="mochila-abrir" data-mochila aria-haspopup="dialog">${ico("mochila")}<span>Glosario</span></button><p class="cuenta" data-cuenta aria-live="polite"></p><button type="button" class="boton" data-ir="sig"><span>Siguiente</span>${ico("sig")}</button></div>
<dialog class="mochila" aria-labelledby="h-moch"><div class="mochila-cab"><h2 id="h-moch">Glosario de la misión</h2><button type="button" class="cerrar" data-cerrar aria-label="Cerrar">${ico("cerrar")}</button></div><dl>${glos.map((g, i) => `<div id="glosario-${i}" tabindex="-1"><dt>${esc(g.t)}</dt><dd>${esc(g.d)}</dd></div>`).join("")}</dl></dialog>
<div class="globo" role="status" hidden></div>`,
    datos: { codigo: cod, titulo: fm.titulo, url, tema: tema.num, retos, juego: M.juego, insignia: M.insignia, glosario: glos, memoria: json(RAIZ, "flashcards", `${cod}.json`).map((c) => ({ f: sinMarcas(c.frente), r: sinMarcas(c.reverso) })), quiz: json(RAIZ, "quiz", `${cod}.json`).map((q) => ({ ...q, pregunta: sinMarcas(q.pregunta), opciones: q.opciones.map(sinMarcas), explicacion: sinMarcas(q.explicacion) })) },
  }));
  console.log(`${cod}: ${pant.length} pantallas, ${nT} tarjetas de teoría, ${retos.length} retos, ${glos.length} términos`);
}

// ------------------------------------------------------------------ inicio, temas y página de aviso
const pagSub = (s) => MISIONES[s.codigo]?.url;
const carrusel = `<section class="carrusel" aria-roledescription="carrusel" aria-labelledby="h-temas"><div class="carrusel-cab"><h2 id="h-temas">Elige tu tema</h2><p data-car-pos aria-live="polite">Tema 1 de 8</p><div class="flechas"><button type="button" data-car="-1" aria-label="Temas anteriores">${ico("ant")}</button><button type="button" data-car="1" aria-label="Temas siguientes">${ico("sig")}</button></div></div>
<ul class="riel" tabindex="0" aria-label="Temas; usa las flechas del teclado para moverte">${TEMAS.map((t) => `<li><a class="carta t${t.num}" href="tema-${t.num}.html" draggable="false"><span class="carta-foto"><img src="recursos/img/tema-${t.num}-640.webp" srcset="recursos/img/tema-${t.num}-640.webp 640w, recursos/img/tema-${t.num}-1280.webp 1280w" sizes="(min-width:700px) 40vw, 82vw" width="640" height="427" alt="" draggable="false"${t.num < 4 ? "" : ' loading="lazy"'}></span><span class="carta-num">${t.num}</span><span class="carta-tit">${esc(t.titulo)}</span><span class="carta-sub">${t.subtemas.length} misiones</span></a></li>`).join("")}</ul>
<div class="riel-pos" aria-hidden="true"><span></span></div></section>`;
fs.writeFileSync(path.join(SALIDA, "index.html"), pagina({
  titulo: "YATUSAS · SAS: aprende jugando", desc: "Misiones, minijuegos y retos de los 8 temas de Sistemas Ambientales y Sociedades (Nivel Medio).", clase: "p-inicio",
  cuerpo: `<main id="contenido"><section class="bienvenida"><img class="logo-grande" src="recursos/marca/logo-800.webp" width="836" height="800" alt="Logo YA TU SAS: un planeta rodeado por los 8 temas de Sistemas Ambientales y Sociedades" fetchpriority="high"><div><h1>El planeta es un sistema. Juega a entenderlo.</h1><p>8 temas y 27 misiones, cada una con su minijuego.</p><a class="boton grande" data-continuar href="mision-1-2.html"><span>Empezar</span>${ico("sig")}</a></div></section>${carrusel}
<details class="creditos"><summary>Créditos de las fotos</summary><ul>${TEMAS.map((t) => `<li>${t.num}. ${esc(CRED[`tema-${t.num}`].alt)}. ${credito(`tema-${t.num}`)}</li>`).join("")}</ul></details></main>`,
}));
for (const t of TEMAS) {
  INDICE.push({ t: `Tema ${t.num}: ${t.titulo}`, c: "Tema", u: `tema-${t.num}.html`, x: t.subtemas.map((s) => s.titulo).join(" ") });
  t.subtemas.forEach((s) => INDICE.push({ t: `${s.codigo} ${s.titulo}`, c: `Tema ${t.num}`, u: pagSub(s) ?? `tema-${t.num}.html`, x: "" }));
  fs.writeFileSync(path.join(SALIDA, `tema-${t.num}.html`), pagina({
    titulo: `Tema ${t.num}: ${t.titulo} · YATUSAS`, desc: `Misiones del tema ${t.num}: ${t.titulo}.`, clase: "p-tema", tema: t.num,
    cuerpo: `<main id="contenido"><section class="tema-cab">${foto(`tema-${t.num}`, { clase: "paralaje", sizes: "100vw", pronto: true })}<div><p class="ruta">Tema ${t.num}</p><h1>${esc(t.titulo)}</h1></div></section>
<ol class="camino">${t.subtemas.map((s) => { const u = pagSub(s), d = `<span class="cam-cod">${s.codigo}</span><span class="cam-tit">${esc(s.titulo)}</span>`; return `<li>${u ? `<a href="${u}" data-sub="${s.codigo}">${d}<span class="cam-est">Jugar</span></a>` : `<div class="cam-off">${d}<span class="cam-est">En la fase 2</span></div>`}</li>`; }).join("")}<li><div class="cam-off cam-final">${ico("premio")}<span class="cam-tit">Desafío final del tema ${t.num}</span><span class="cam-est">En la fase 2</span></div></li></ol></main>`,
  }));
}
fs.writeFileSync(path.join(SALIDA, "pendiente.html"), pagina({
  titulo: "Fuera del prototipo · YATUSAS", desc: "Esta parte se construye en la fase 2.", clase: "p-aviso",
  cuerpo: `<main id="contenido" class="aviso"><h1>Esta parte aún no está en el prototipo</h1><p>El glosario general y el panel «Mi progreso» están dibujados en los bocetos de <a href="../index.html#bocetos">la carpeta ux</a> y se construyen en la fase 2.</p><p>Aquí puedes probar el inicio, las páginas de tema y la misión 1.2.</p><a class="boton" href="mision-1-2.html"><span>Ir a la misión 1.2</span>${ico("sig")}</a></main>`,
}));

fs.writeFileSync(path.join(SALIDA, "indice.js"), `"use strict";\nwindow.YTS_INDICE=${JSON.stringify(INDICE)};\n`);
for (const f of fs.readdirSync(path.join(V2, "plantilla"))) fs.copyFileSync(path.join(V2, "plantilla", f), path.join(SALIDA, f));
fs.cpSync(path.join(V2, "recursos"), path.join(SALIDA, "recursos"), { recursive: true });
fs.copyFileSync(path.join(RAIZ, "recursos", "marca", "favicon-64.png"), path.join(SALIDA, "recursos", "marca", "favicon-64.png"));

// ------------------------------------------------------------------ control: enlaces y código en línea
let mal = 0;
for (const f of fs.readdirSync(SALIDA).filter((x) => x.endsWith(".html"))) {
  const h = leer(SALIDA, f);
  if (/\sstyle="|\son\w+="|<script(?![^>]*\ssrc=)(?![^>]*application\/json)/.test(h)) { console.log("código en línea en", f); mal++; }
  for (const [, u] of h.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|\.\.\/)/.test(u)) continue;
    const [a, id] = u.split("#"), d = a ? path.join(SALIDA, a.split("?")[0]) : path.join(SALIDA, f);
    if (!fs.existsSync(d)) { console.log("roto", f, u); mal++; } else if (id && a !== "pendiente.html" && !leer(d).includes(`id="${id}"`)) { console.log("ancla", f, u); mal++; }
  }
}
console.log(`Prototipo en ${SALIDA} · ${INDICE.length} entradas de búsqueda · ${mal} problemas`);
