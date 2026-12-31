// YATUSAS · SAS, versión 2 (misiones). Uso: node v2/construir.mjs
// Genera sitio_v2/. Lee el mismo contenido de la versión 1 y no lo modifica.
// Seguridad: las páginas no llevan programas ni estilos escritos dentro del HTML (compatibles con una CSP estricta).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { paisajes, cssMapas } from "./mapas.mjs";

const V2 = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.dirname(V2);
const SALIDA = path.join(RAIZ, "sitio_v2");
const leer = (...p) => fs.readFileSync(path.join(...p), "utf8").replace(/^\uFEFF/, "");
const json = (...p) => JSON.parse(leer(...p));
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const norm = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const slug = (s) => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const sinMarcas = (s) => s.replace(/\*\*|==|`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

const TEMAS = json(RAIZ, "datos", "temario.json").temas;
const CRED = json(V2, "recursos", "creditos.json");
const DESAFIOS = Object.fromEntries(fs.readdirSync(path.join(V2, "desafios")).filter((x) => x.endsWith(".json")).map((f) => [f.replace(".json", ""), json(V2, "desafios", f)]));
const V = Date.now().toString(36);

// ------------------------------------------------------------------ iconos propios
const I = {
  buscar: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
  sig: '<path d="M5 12h14M13 6l6 6-6 6"/>', ant: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
  sonido: '<path d="M4 9.500v5h4l5 4v-13l-5 4z"/><path class="so-si" d="M16 9a4.200 4.200 0 010 6M18.500 6.500a8 8 0 010 11"/><path class="so-no" d="M16.500 9.500l5 5M21.500 9.500l-5 5"/>',
  intro: '<path d="M3 19l6-9 4 5 3-4 5 8z"/><circle cx="16.5" cy="6.5" r="2"/>',
  teoria: '<path d="M12 6c-2-1.6-5-2-8-1.6V18c3-.4 6 0 8 1.6 2-1.6 5-2 8-1.6V4.400C17 4 14 4.400 12 6zM12 6v13.600"/>',
  juego: '<path d="M4 4h6v3a2 2 0 104 0V4h6v6h-3a2 2 0 100 4h3v6h-6v-3a2 2 0 10-4 0v3H4v-6h3a2 2 0 100-4H4z"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 114 2c-1 .7-1.500 1.200-1.500 2.300M12 17v.2"/>',
  premio: '<circle cx="12" cy="9" r="6"/><path d="M8.500 14L7 21l5-2.500L17 21l-1.500-7"/>',
  hoja: '<path d="M5 19C4 10 10 4 20 4c0 10-6 16-15 15zM5 19l8-8"/>',
  mochila: '<path d="M6 9a6 6 0 0112 0v11H6zM9 5a3 3 0 016 0M9 13h6v4H9z"/>',
  check: '<path d="M4 12.500l5 5L20 6.500"/>',
  ver: '<path d="M8 5v14l11-7z" fill="currentColor"/>', pausa: '<path d="M8.500 5.500v13M15.500 5.500v13"/>',
};
const ico = (n, c = "") => `<svg class="ico ${c}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${I[n]}</svg>`;

// ------------------------------------------------------------------ videos del canal YATUSAS (videos.csv, editable en Excel)
// Nada se pide a YouTube hasta que el estudiante toca el video. El enlace funciona también sin JavaScript.
const VIDEOS = leer(RAIZ, "videos.csv").split(/\r?\n/).slice(1).filter(Boolean).map((l) => {
  const [sub, titulo, enlace, tipo, apartado, seg] = [...l.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map((m) => (m[1] ?? m[2] ?? "").replace(/""/g, '"'));
  const id = (enlace.match(/(?:v=|shorts\/|youtu\.be\/)([\w-]{11})(?:$|[&?])/) ?? [])[1];
  if (!id || !["clase", "corto", "evaluacion"].includes(tipo) || !(+seg > 0)) throw new Error(`videos.csv: línea incorrecta: ${l}`);
  return { sub, titulo, id, tipo, apartado, seg: +seg };
});
const dura = (s) => (s < 100 ? `${s} s` : `${Math.round(s / 60)} min`);
const enlaceVideo = (v, clase, dentro) => `<a class="${clase}" data-video="${v.id}" data-titulo="${esc(v.titulo)}"${v.tipo === "corto" ? " data-corto" : ""} href="https://www.youtube.com/${v.tipo === "corto" ? "shorts/" : "watch?v="}${v.id}" target="_blank" rel="noopener">${dentro}</a>`;
// miniatura oficial del canal, guardada en el sitio por herramientas/miniaturas.py (YouTube no se entera hasta que se toca)
const mini = (v, alt = "") => { const f = `recursos/img/v/${v.id}.webp`; if (!fs.existsSync(path.join(V2, f))) throw new Error(`falta la miniatura de ${v.titulo}: corre herramientas/miniaturas.py`); return `<img src="${f}" alt="${esc(alt)}" loading="lazy" ${v.tipo === "corto" ? 'width="360" height="640"' : 'width="960" height="540"'}>`; };
const jugar = `<span class="vt-play" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M8.5 5.6v12.8L18.8 12z"/></svg></span>`;
const tarjetaVideo = (v) => { const T = TEMAS.find((t) => t.num === +v.sub[0]), u = MISIONES[v.sub]?.url; return `<li${T ? ` class="t${T.num}" data-tema="${T.num}"` : ""}><a class="vtarj${v.tipo === "corto" ? " alta" : ""}" data-video="${v.id}" data-titulo="${esc(v.titulo)}"${v.tipo === "corto" ? " data-corto" : " data-ventana"}${u ? ` data-mision="${u}" data-cod="${v.sub}"` : ""} href="https://www.youtube.com/${v.tipo === "corto" ? "shorts/" : "watch?v="}${v.id}" target="_blank" rel="noopener"><span class="vt-foto">${mini(v)}${jugar}<span class="vt-dura">${dura(v.seg)}</span></span><span class="vt-tit">${v.tipo === "clase" ? v.sub + " " : ""}${esc(v.titulo)}</span>${T ? `<span class="vt-tema">Tema ${T.num} · ${esc(T.titulo)}</span>` : ""}</a></li>`; };
const videoGrande = (v, clave) => `<figure class="video"><div class="video-marco">${enlaceVideo(v, "video-tapa", `${mini(v, `Ver el video: ${v.titulo}`)}${jugar}<span class="vt-dura">${dura(v.seg)}</span>`)}</div><figcaption>Video de YATUSAS en YouTube. Se carga solo cuando lo tocas. <a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">Abrir en YouTube</a></figcaption></figure>`;
const enRango = (tit, ap) => { const m = tit.match(/^(\d\.\d)\.(\d+)(?:–\d\.\d\.(\d+))?/), [, b, n] = ap.match(/^(\d\.\d)\.(\d+)$/); return m && m[1] === b && +n >= +m[2] && +n <= +(m[3] ?? m[2]); };

// ------------------------------------------------------------------ Markdown -> bloques
// Un término en **negrita** se muestra en el color del tema solo si está en el glosario (la primera vez) y se puede tocar.
// Las demás negritas del texto original pasan a peso normal. Los rótulos de lista («Entradas:») van en color.
// corta un párrafo entre oraciones; no corta tras siglas ni iniciales (EE. UU., E. O. Wilson)
const oraciones = (x) => x.split(/(?<=[a-záéíóúñ0-9)»%*][.!?]\**)\s+(?=[*«¿¡]*[A-ZÁÉÍÓÚÑ])/);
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
  function bloques(texto, suelta) { // suelta: cada elemento de una lista con viñetas puede ir en su propia tarjeta
    const L = texto.replace(/\r/g, "").split("\n"), out = [];
    let i = 0, p = [];
    const cierra = () => { if (p.length) { const x = p.join(" "), g = [[]]; for (const o of suelta && pal(x) > suelta ? oraciones(x) : [x]) { if (g.at(-1).length && pal(g.at(-1).join(" ") + " " + o) > suelta) g.push([]); g.at(-1).push(o); } for (const o of g) { const y = o.join(" "); out.push({ html: `<p>${enLinea(y)}</p>`, n: pal(y), intro: /:$/.test(y) }); } p = []; } };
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
      // las fotos y los diagramas se colocan aparte, pero la leyenda de una foto es contenido y se conserva como párrafo
      if (/^::(foto|diagrama)/.test(t)) { cierra(); const ley = t.startsWith("::foto") && t.split("|")[2]; if (ley) out.push({ html: `<p>${enLinea(ley.trim())}</p>`, n: pal(ley) }); i++; continue; }
      if (t.startsWith("|")) {
        cierra(); const f = [];
        while (i < L.length && L[i].trim().startsWith("|")) f.push(L[i++].trim());
        const c = (r) => r.replace(/^\||\|$/g, "").split("|").map((x) => x.trim());
        const cab = c(f[0]);
        // con un máximo propio, una tabla larga se parte por filas y repite su encabezado
        const cuenta = (r) => pal(r.replace(/[|-]/g, " ")), partes = [[]]; let suma = 0;
        for (const r of f.slice(2)) { const w = cuenta(r); if (suelta && partes.at(-1).length && suma + w > suelta) { partes.push([]); suma = 0; } partes.at(-1).push(r); suma += w; }
        for (const filas of partes) out.push({ n: cuenta(f[0]) + filas.reduce((a, r) => a + cuenta(r), 0), solo: true, html: `<table><thead><tr>${cab.map((x) => `<th scope="col">${enLinea(x)}</th>`).join("")}</tr></thead><tbody>${filas.map((r) => `<tr>${c(r).map((x, k) => (k ? `<td data-l="${esc(sinMarcas(cab[k]))}">${enLinea(x)}</td>` : `<th scope="row">${enLinea(x)}</th>`)).join("")}</tr>`).join("")}</tbody></table>` });
        continue;
      }
      if (/^(-|\d+\.)\s+/.test(t)) {
        cierra(); const ol = /^\d/.test(t), it = [];
        while (i < L.length && /^(-|\d+\.)\s+/.test(L[i].trim())) it.push(L[i++].trim().replace(/^(-|\d+\.)\s+/, ""));
        if (suelta && !ol) { it.forEach((x) => out.push({ html: `<ul><li>${enLinea(x)}</li></ul>`, n: pal(x), lista: true })); continue; }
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
  function tarjetas(texto, max = 105, suelta = false) {
    const out = []; let act = [], n = 0;
    const corta = () => { if (act.length) out.push(act.map((x) => x.html).join("\n")); act = []; n = 0; };
    const bs = bloques(texto, suelta && max);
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
const PROPORCION = new Map(); // ancho/alto de cada portada: reserva su lugar antes de que llegue la foto
const foto = (k, { clase = "", sizes = "(min-width:900px) 440px, 100vw", pronto = false } = {}) => {
  const c = CRED[k]; if (!c) throw new Error("Sin crédito: " + k);
  const pr = pronto ? `r${c.w}x${c.h}` : ""; if (pr) PROPORCION.set(pr, (c.w / c.h).toFixed(4));
  return `<figure class="foto ${clase}${pr}"><div class="foto-marco"><img src="recursos/img/${k}-1280.webp" srcset="recursos/img/${k}-640.webp 640w, recursos/img/${k}-1280.webp 1280w" sizes="${sizes}" width="${c.w}" height="${c.h}" alt="${esc(c.alt)}"${pronto ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></div><figcaption>${credito(k)}</figcaption></figure>`;
};
const credito = (k) => `${CRED[k].pie ? esc(CRED[k].pie) + " " : ""}Foto: <a href="${esc(CRED[k].url)}" target="_blank" rel="noopener noreferrer">${esc(CRED[k].autor)}</a>, ${esc(CRED[k].licencia)}`;
// portada 3D de cada tema (herramientas/blender): imagen fija y, encima, su animación; si aún no está hecha se usa la foto
const ANIM = (n) => ["", "-640"].every((s) => fs.existsSync(path.join(V2, "recursos/anim", `tema-${n}${s}.mp4`))) && ["-640", "-960"].every((s) => fs.existsSync(path.join(V2, "recursos/anim", `tema-${n}${s}.webp`)));
const creditoTema = (n) => { const k = `tema-${n}`; return ANIM(n) ? `Animación 3D de YATUSAS, inspirada en la foto de <a href="${esc(CRED[k].url)}" target="_blank" rel="noopener noreferrer">${esc(CRED[k].autor)}</a> (${esc(CRED[k].licencia)}).${n === 1 ? ' Costas: <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a> (dominio público).' : ""}` : credito(k); };
const altTema = (n) => { const a = CRED[`tema-${n}`].alt; return ANIM(n) ? `Recreación en 3D: ${a[0].toLowerCase()}${a.slice(1)}` : a; };
const imgTema = (n, sizes, alt, resto) => { const k = `tema-${n}`, c = CRED[k], a = ANIM(n), w = a ? 960 : c.w, h = a ? Math.round(960 * c.h / c.w / 2) * 2 : c.h, r = a ? `recursos/anim/${k}` : `recursos/img/${k}`, g = a ? 960 : 1280; return `<img src="${r}-640.webp" srcset="${r}-640.webp 640w, ${r}-${g}.webp ${g}w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}"${resto}>`; };
const vivo = (n, chico) => ANIM(n) ? `<video class="vivo" data-src="recursos/anim/tema-${n}${chico ? "-640" : ""}.mp4" muted loop playsinline disablepictureinpicture preload="none" tabindex="-1" aria-hidden="true"></video>` : "";
const pausa = `<button type="button" class="quieto" data-quieto hidden aria-label="Detener las animaciones">${ico("pausa", "i-pausa")}${ico("ver", "i-ver")}</button>`;
const LEY = {}; // leyenda original de cada diagrama (contenido/*.md)
function diagrama(id) {
  let s = leer(RAIZ, "diagramas", `${id}.svg`).replace(/<\?xml[^>]*>\s*/, "");
  s = s.replace(/--len:\d+;?/g, "").replace(/\sstyle=""/g, "").replace(/\sstyle="--d:\s*([\d.]+)s"/g, ' data-d="$1"').replace(/\sfont-weight="\d+"/g, "").replace("<svg", '<svg role="group"').replace(/data-info="([^"]*)"/g, (_, x) => `data-info="${x.replace(/\*\*/g, "")}"`);
  if (/\sstyle="/.test(s)) throw new Error(`${id}: quedan estilos en línea`);
  const t = (s.match(/<title>([\s\S]*?)<\/title>/) ?? [])[1];
  return `<figure class="diagrama" data-diagrama><div class="diagrama-marco" tabindex="0" role="region" aria-label="${esc(t)}">${s}</div><p class="diagrama-info" aria-live="polite">Toca una parte del diagrama para ver qué hace.<span class="solo-movil"> Desliza para verlo completo.</span></p><figcaption>${LEY[id] ? esc(LEY[id]) + " " : ""}Diagrama propio de YATUSAS.</figcaption></figure>`;
}
const PIE = "© YATUSAS. Recurso de estudio independiente; no está afiliado ni avalado por la Organización del Bachillerato Internacional.";
const numeros = (act, ancla = "") => `<nav class="numeros" aria-label="Temas del 1 al 8"><ol>${TEMAS.map((t) => `<li><a class="num t${t.num}" href="tema-${t.num}.html${ancla}"${t.num === act ? ' aria-current="true"' : ""} aria-label="Tema ${t.num}: ${esc(t.titulo)}">${t.num}<span class="num-nombre" aria-hidden="true">${esc(t.titulo)}</span></a></li>`).join("")}</ol></nav>`;
// nombre del tema o de la misión, siempre a la vista arriba aunque se baje por la página
const fijo = (num, tit, enlace = true) => `<p class="tema-fijo">${enlace ? `<a href="tema-${num}.html">Tema ${num}</a>` : `<span class="tf-num">Tema ${num}</span>`}<span class="tf-tit">${esc(tit)}</span></p>`;
function pagina({ titulo, desc, cuerpo, clase, tema = 0, datos, guiones = [], antes = "", franja = "" }) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#04121A">
<link rel="icon" href="recursos/marca/favicon-64.png">
<link rel="preload" href="recursos/fonts/SourceSerif4-Semibold.woff" as="font" type="font/woff" crossorigin>
<link rel="preload" href="recursos/fonts/SourceSans3-Regular.woff" as="font" type="font/woff" crossorigin>
${antes ? `<script src="${antes}.js?v=${V}"></script>\n` : ""}<link rel="stylesheet" href="estilos.css?v=${V}">
</head>
<body class="${clase}${tema ? ` t${tema}` : ""}"${tema ? ` data-tema="${tema}"` : ""}>
<a class="saltar" href="#contenido">Saltar al contenido</a>
<header class="cab"><div class="cab-in">
  <a class="marca" href="index.html"><img src="recursos/marca/logo-160.webp" width="167" height="160" alt=""><span><span class="marca-1">YATUSAS</span><span class="marca-2">Sistemas Ambientales y Sociedades</span></span></a>
  <nav class="menu" aria-label="Principal"><a href="videos.html">Videos</a><a href="glosario.html">Glosario</a><a href="progreso.html">Mi progreso</a></nav>
  <a class="xp" href="progreso.html" data-xp title="Tu nivel y tus puntos">Pionero I</a>
</div><div class="cab-fija">${numeros(tema, clase === "p-tema" ? "#mapa" : "")}${franja}</div></header>
${cuerpo}
<footer class="pie"><p>${PIE}</p><p>Nivel Medio. Contenido basado en las separatas y guiones del curso.</p></footer>
${datos ? `<script type="application/json" id="datos">${JSON.stringify(datos).replace(/</g, "\\u003c")}</script>` : ""}
<script src="indice.js?v=${V}" defer></script><script src="almacen.js?v=${V}" defer></script><script src="app.js?v=${V}" defer></script>${guiones.map((g) => `<script src="${g}.js?v=${V}" defer></script>`).join("")}
</body>
</html>`;
}

const botonSonido = `<button type="button" class="mochila-abrir" data-sonido aria-pressed="false" hidden>${ico("sonido")}<span>Activar sonido</span></button>`;
// filtro por tema con los nombres, para que no se confunda con los números de arriba, que siempre llevan al tema
const eligeTema = (rotulo, dato) => `<label class="elige"><span>${rotulo}</span><select ${dato}><option value="">Todos los temas</option>${TEMAS.map((t) => `<option value="${t.num}">${esc(t.titulo)}</option>`).join("")}</select></label>`;

// ------------------------------------------------------------------ misiones
// cada reto lleva un término de instrucción y un formato que le corresponde
function revisaReto(d, r) {
  const e = (m) => { throw new Error(`reto ${d}: ${m}`); }, F = { indica: ["marca", "clasifica", "completa"], explica: ["cadena"], evalua: ["balance"] };
  if (!F[r.termino]?.includes(r.tipo)) e("término o tipo"); if (!r.pregunta.includes({ indica: "Indica", explica: "Explica", evalua: "Evalúa" }[r.termino])) e("la pregunta no usa su término");
  if (r.tipo === "marca" && (!r.opciones.some((o) => o.ok) || r.opciones.some((o) => !o.ok && !o.por))) e("opciones");
  if (r.tipo === "completa") { const n = r.nodos.filter((x) => x.r); if (n.length < 2 || n.some((x) => !x.pista) || new Set(n.map((x) => x.r)).size !== n.length || !r.explicacion || (r.trampas ?? []).some((x) => !x.por)) e("completa"); }
  if (r.tipo === "cadena" && (r.cadena.length < 3 || !r.trampas?.length || r.trampas.some((o) => !o.por) || !r.modelo)) e("cadena");
  if (r.tipo === "balance" && (r.favor.length < 2 || r.contra.length < 2 || r.veredictos.filter((v) => v.ok).length !== 1 || r.veredictos.some((v) => !v.ok && !v.por) || !r.modelo)) e("balance");
}
// los minijuegos con datos se revisan antes de publicar: una sola respuesta correcta, explicación en cada opción y planes que se pueden lograr
function revisaJuego(cod, J) {
  const e = (m) => { throw new Error(`juego ${cod}: ${m}`); }, op = (o, d) => { if (o.filter((x) => x.ok).length !== 1 || o.some((x) => !x.por)) e(`opciones de «${d}»`); };
  for (const k of ["plantilla", "titulo", "ayuda", "titulo_fin", "boton_fin", "cierre"]) if (!J[k]) e("falta " + k);
  if (["seleccion", "pesca", "plan"].includes(J.plantilla)) J.preguntas.forEach((q) => op(q.opciones, q.pregunta));
  if (J.plantilla === "etapas") { let x = 0; J.etapas.forEach((t) => { op(t.opciones, t.situacion); x += t.xp; for (const s of [t.escena, t.antes]) if (s && s.medidas.length !== J.medidas.length) e("medidas de " + t.situacion); }); if (x !== 100) e(`XP ${x}`); }
  if (J.plantilla === "clasifica") J.rondas.forEach((r) => r.items.forEach((i) => { if (!(i.g < r.grupos.length) || !i.por || !i.pista) e(i.t); }));
  if (J.plantilla === "decide") J.sectores.forEach((s) => { if (s.opciones.filter((o) => o.s && o.e).length !== 1 || !s.opciones.some((o) => !o.e)) e(s.t); });
  if (J.plantilla === "plan") {
    const n = J.opciones.length, sol = []; for (let m = 0; m < 2 ** n; m++) { const u = J.opciones.filter((_, i) => m >> i & 1); if (u.reduce((s, o) => s + o.costo, 0) > J.monedas) continue; if (J.indicadores.every((x, k) => { const v = Math.max(0, Math.min(100, u.reduce((s, o) => s + o.efecto[k], x.inicio))); return x.sentido === "baja" ? v <= x.meta : v >= x.meta; })) sol.push(u.map((o) => o.t).join(" + ")); }
    if (!sol.length) e("ningún plan llega a las metas"); console.log(`  ${cod}: ${sol.length} planes posibles: ${sol.slice(0, 4).join(" | ")}`);
  }
}
const QUIZ_FOTOS = json(V2, "quiz_fotos.json");
function fotoQuiz(cod, i) { const L = QUIZ_FOTOS[cod] ?? [], c = CRED[L[i]]; if (!c || new Set(L).size !== 5) throw new Error(`quiz_fotos.json: ${cod} pregunta ${i + 1}`); return { k: L[i], w: c.w, h: c.h, alt: c.alt, autor: c.autor, url: c.url, lic: c.licencia }; }
const MISIONES = {};
const INDICE_MISIONES = {}, FRASES_MISION = {};
// todas las frases de una misión, sin marcas, para el buscador del glosario. Las del glosario van al final.
function frasesDe(sec) {
  const o = [], pon = (x) => { const y = sinMarcas(x).replace(/\s+/g, " ").trim(); if (y.length > 2 && !o.includes(y)) o.push(y); };
  for (const k of ["en-1-minuto", "apuntes", "caso-de-estudio", "errores-frecuentes", "glosario"]) for (const l of (sec[k] ?? "").split("\n").map((x) => x.trim())) {
    if (!l || /^(:::$|\|[\s|:-]+$)/.test(l)) continue;
    if (l.startsWith("::") && !l.startsWith(":::")) { pon(l.split("|")[l.startsWith("::foto") ? 2 : 1] ?? ""); continue; }
    if (l.startsWith("|")) { pon(l.replace(/^\||\|$/g, "").split("|").map((x) => x.trim()).filter(Boolean).join(" · ")); continue; }
    const t = l.replace(/^(-|\d+\.|#+|:::\w*)\s*/, ""); if (l.startsWith("#") || k === "glosario") pon(t.replace(/^\d\.\d\.\d+(–\d\.\d\.\d+)?\s*/, "")); else oraciones(t).forEach(pon);
  }
  return o;
}
for (const f of fs.readdirSync(path.join(V2, "misiones")).filter((x) => x.endsWith(".json"))) {
  const cod = f.replace(".json", ""), M = json(V2, "misiones", f), tema = TEMAS.find((t) => t.num === +cod[0]);
  const crudo = leer(RAIZ, "contenido", `T${cod[0]}`, `${cod}.md`).replace(/\r/g, "");
  const fm = Object.fromEntries([...crudo.match(/^---\n([\s\S]*?)\n---/)[1].matchAll(/^(\w+):\s*(.*)$/gm)].map((m) => [m[1], m[2].replace(/^"|"$/g, "")]));
  const sec = Object.fromEntries(partir(crudo, 2).map((s) => [slug(s.titulo), s.texto]));
  const glos = [...sec.glosario.matchAll(/^-\s+\*\*(.+?)\*\*\s*:\s*(.+)$/gm)].map((m) => ({ t: m[1], d: sinMarcas(m[2]) }));
  const R = lector(glos), url = `mision-${cod.replace(".", "-")}.html`;
  MISIONES[cod] = { url, lema: M.lema };
  INDICE_MISIONES[cod] = { t: fm.titulo, u: url, i: M.insignia.nombre, n: Object.keys(M.retos).length + Object.keys(M.retosBloque ?? {}).length, d: M.insignia.icono };
  for (const m of (sec.diagrama ?? "").matchAll(/^::diagrama\s+(\S+)\s*\|\s*(.+)$/gm)) LEY[m[1]] = sinMarcas(m[2]).trim();
  FRASES_MISION[cod] = frasesDe(sec);
  const usadasM = new Set();
  const pant = []; // pantallas de la misión: {paso, html, id}
  const add = (paso, html, id, cl = "", b = -1) => pant.push(`<section class="pantalla ${cl}" data-paso="${paso}"${b < 0 ? "" : ` data-bloque="${b}"`} id="${id}" tabindex="-1">${html}</section>`);

  // 1 · intro
  const min = [...sec["en-1-minuto"].matchAll(/^-\s+(.+)$/gm)].map((m) => m[1]);
  add(1, `<div class="portada-mision">${foto(M.portada, { sizes: "100vw", pronto: true })}<div class="portada-txt"><p class="ruta">Misión ${cod} · Tema ${tema.num} ${esc(tema.titulo)}</p><h1>${esc(fm.titulo)}</h1><p class="lema">${esc(M.lema)}</p><p class="guia">${esc(fm.pregunta_guia)}</p><div class="gana"><span data-gana></span><p>Gana la insignia <span class="rotulo">${esc(M.insignia.nombre)}</span></p></div></div></div>`, "intro", "ancha");
  add(1, `<h2>La misión en 1 minuto</h2><ol class="minuto">${min.map((x) => `<li>${R.enLinea(x)}</li>`).join("")}</ol>`, "resumen");
  const clase = VIDEOS.find((v) => v.sub === cod && v.tipo === "clase"), cortos = VIDEOS.filter((v) => v.sub === cod && v.tipo === "corto"), puestos = new Set();
  if (clase) { add(1, `<h2>La clase en video</h2>${videoGrande(clase, M.portada)}`, "video"); }

  // 2 · teoría en tarjetas breves, con un reto entre ellas
  // con «bloques», la teoría se reparte en tramos de 3 o 4 pantallas que terminan en un reto; sin ellos, va seguida
  let nT = 0; const retos = [], teo = [], tramos = M.bloques, max = M.maximo ?? {};
  const pon = (clave, html, id) => teo.push({ clave, html, id }), ponReto = (k, r) => { const n = retos.length; retos.push({ ...r, parte: "reto" + n }); pon("reto:" + k, `<div class="reto" data-reto="${n}"><p class="ruta">Reto</p></div>`, `reto-${n + 1}`); };
  const prefijo = (t) => (t.match(/^\d\.\d\.\d+/) ?? [""])[0], limpio = (t) => t.replace(/^\d\.\d\.\d+(–\d\.\d\.\d+)?\s*/, "");
  for (const a of partir(sec.apuntes, 3)) {
    const k = prefijo(a.titulo); usadasM.add(k); const ts = R.tarjetas(a.texto, max[k], !!max[k]), id = `t-${slug(a.titulo)}`;
    const vs = cortos.filter((v) => enRango(a.titulo, v.apartado)); vs.forEach((v) => puestos.add(v));
    ts.forEach((h, i) => {
      if (vs.length && i === ts.length - 1) h += `<p class="cortos">${vs.map((v) => enlaceVideo(v, "corto", `<span class="vt-foto">${mini(v)}${jugar}</span><span>${esc(v.titulo)}<small>${dura(v.seg)}</small></span>`)).join("")}</p>`;
      const kf = M.fotos[`${k}:${i + 1}`] ?? (i === 0 && M.fotos[k]), conFoto = kf; if (M.fotos[`${k}:${i + 1}`]) usadasM.add(`${k}:${i + 1}`);
      pon(k, `<div class="tarjeta${conFoto ? " con-foto" : ""}"><div class="tarjeta-txt"><p class="ruta">${esc((a.titulo.match(/^[\d.–]+/) ?? [""])[0])}${ts.length > 1 && !tramos ? ` · ${i + 1} de ${ts.length}` : ""}</p><h2>${esc(limpio(a.titulo))}</h2>${h}</div>${conFoto ? foto(kf) : ""}</div>`, i ? `${id}-${i + 1}` : id); nT++;
    });
    if (M.diagramas[k]) { pon("diagrama:" + k, `<h2>Míralo en el diagrama</h2>${diagrama(M.diagramas[k])}`, `d-${slug(M.diagramas[k])}`); }
    if (M.retos[k]) ponReto(k, M.retos[k]);
  }
  for (const v of cortos) if (!puestos.has(v)) throw new Error(`${cod}: el video corto ${v.apartado} no tiene apartado`);
  for (const g of ["fotos", "diagramas", "retos"]) for (const k of Object.keys(M[g])) if (!usadasM.has(k)) throw new Error(`${cod}: ${g} apunta a ${k}, que no existe`);
  const fotosCaso = [M.fotoCaso].flat();
  partir(sec["caso-de-estudio"], 3).forEach((caso, q) => { const pre = q ? `caso${q + 1}` : "caso", partesCaso = R.tarjetas(caso.texto, max[pre] ?? 130, !!max[pre]), fc = fotosCaso[q];
  partesCaso.forEach((h, i) => pon(pre, `<div class="tarjeta${i || !fc ? "" : " con-foto"}"><div class="tarjeta-txt"><p class="ruta">Caso real${partesCaso.length > 1 && !tramos ? ` · ${i + 1} de ${partesCaso.length}` : ""}</p><h2>${esc(caso.titulo)}</h2>${h}</div>${i || !fc ? "" : foto(fc)}</div>`, i ? `${pre}-${i + 1}` : pre)); });
  for (const [k, r] of Object.entries(M.retosBloque ?? {})) ponReto(k, r); // retos nuevos: van después para no cambiar el número de los que ya tienen XP guardado
  if (process.env.VOLCAR) { fs.mkdirSync(process.env.VOLCAR, { recursive: true }); fs.writeFileSync(path.join(process.env.VOLCAR, cod + ".json"), JSON.stringify(teo.map((x) => ({ c: x.clave, id: x.id, h: x.html })))); } // para armar los bloques: node v2/construir.mjs con VOLCAR=<carpeta>
  // 3 · minijuego, 4 · quiz, 5 · recompensa
  const ponJuego = (b) => add(3, `<div class="juego" data-juego><h2>${esc(M.juego.titulo)}</h2><p class="ayuda">${esc(M.juego.ayuda)}</p></div><div class="juego-fin" hidden><h2>${esc(M.juego.titulo_fin)}</h2><p>${esc(M.juego.cierre)}</p>${M.juego.diagrama ? diagrama(M.juego.diagrama) : `<button type="button" class="boton" data-ir="sig">Siguiente ${ico("sig")}</button>`}</div>`, "juego", "", b);
  const ponMemoria = (paso) => add(paso, `<div class="reto" data-memoria><p class="ruta">Repaso</p><h2>Tarjetas de memoria</h2></div>`, "tarjetas"), ponIB = (paso) => add(paso, `<div class="reto" data-ib><p class="ruta">Pregunta tipo IB</p></div>`, "pregunta-ib");
  let datosBloques;
  if (tramos) {
    const mal = (m) => { if (!process.env.AVISAR) throw new Error(`${cod}: bloques: ${m}`); console.log(`  ${cod}: ${m}`); }, resto = [...teo]; let ult = -1;
    datosBloques = tramos.map((b, n) => {
      if (b.juego) { ponJuego(n); return { juego: 1, t: M.juego.titulo }; }
      const mias = b.pantallas.flatMap((c) => { const [, base, , i] = c.match(/^((?:reto:|diagrama:)?[^:]+)(:(\d+))?$/), todas = teo.filter((x) => x.clave === base), x = i ? [todas[i - 1]] : todas; if (!x[0]) mal(`no existe ${c}`); return x.filter(Boolean); });
      for (const x of mias) { const q = resto.indexOf(x); if (q < 0) mal(`${x.id} está repetida`); resto.splice(q, 1); if (!x.clave.startsWith("reto:")) { const o = teo.indexOf(x); if (o < ult) mal(`${x.id} cambia el orden`); ult = o; } }
      if (mias.length < 3 || mias.length > 4) mal(`«${b.t}» tiene ${mias.length} pantallas`); if (!mias.at(-1).clave.startsWith("reto:")) mal(`«${b.t}» no termina en un reto`);
      for (const x of mias) add(2, x.html, x.id, "", n);
      return { t: b.t, parte: retos[+mias.at(-1).id.slice(5) - 1].parte };
    });
    if (resto.length) mal("faltan " + resto.map((x) => x.id).join(", ")); if (tramos.filter((b) => b.juego).length !== 1) mal("debe haber un minijuego");
    ponMemoria(4); ponIB(4);
  } else { for (const x of teo) add(2, x.html, x.id); ponMemoria(2); ponJuego(-1); ponIB(3); }
  revisaJuego(cod, M.juego); Object.entries({ ...M.retos, ...M.retosBloque }).forEach(([k, r]) => revisaReto(`${cod} ${k}`, r)); if (!M.ib?.modelo || !["indica", "explica", "evalua"].includes(M.ib.termino)) throw new Error(`${cod}: falta la pregunta tipo IB`);
  add(4, `<div data-quiz><h2>Quiz: tienes 3 intentos</h2></div>`, "quiz");
  const con = [...sec.conexiones.matchAll(/^-\s+\[(\d\.\d)\]\s*(.+)$/gm)];
  add(5, `<div class="premio" data-premio></div><div class="extra"><details><summary>Errores frecuentes</summary>${R.html(sec["errores-frecuentes"])}</details><details><summary>Términos de instrucción</summary>${R.html(sec["terminos-de-instruccion"])}</details><details><summary>Se relaciona con</summary><ul>${con.map((m) => `<li><span class="rotulo">${m[1]}</span> ${R.enLinea(m[2])}</li>`).join("")}</ul></details><details><summary>Fuentes</summary>${R.html(sec.fuentes)}</details></div>`, "recompensa");

  // control: cada frase del contenido original debe estar en la misión
  const plano = (s) => norm(s.replace(/<[^>]+>/g, " ").replace(/&(amp|lt|gt|quot);/g, " ")).replace(/[^a-z0-9ñ]+/g, " ").trim();
  const todo = plano(pant.join(" ") + " " + glos.map((g) => `${g.t} ${g.d}`).join(" ")), usadas = ["en-1-minuto", "apuntes", "caso-de-estudio", "glosario", "errores-frecuentes", "conexiones", "terminos-de-instruccion", "fuentes", "diagrama"];
  for (const [k, t] of Object.entries(sec)) {
    if (!usadas.includes(k)) { console.log(`  ${cod}: sección sin usar «${k}» (${t.trim().split(/\s+/).length} palabras)`); continue; }
    for (const l of t.split("\n").map((x) => x.trim()).filter((x) => x && !/^(:::$|\|[\s|:-]+$|#{3} \d)/.test(x))) for (const c of l.startsWith("::") && !l.startsWith(":::") ? [l.split("|")[l.startsWith("::foto") ? 2 : 1] ?? ""] : l.startsWith("|") ? l.split("|") : [l.replace(/^(-|\d+\.|#+|:::\w*)\s*/, "").replace(/^\[(\d\.\d)\]/, "$1")].flatMap((x) => (todo.includes(plano(sinMarcas(x))) ? [] : oraciones(x)))) { const f = plano(sinMarcas(c)); if (f && !todo.includes(f)) console.log(`  ${cod}: FALTA en ${k}: ${c.slice(0, 110)}`); }
  }

  const PASOS = [["intro", "Intro"], ["teoria", "Teoría"], ["juego", "Juego"], ["quiz", "Quiz"], ["premio", "Recompensa"]];
  fs.mkdirSync(SALIDA, { recursive: true });
  fs.writeFileSync(path.join(SALIDA, url), pagina({
    titulo: `Misión ${cod}: ${fm.titulo} · YATUSAS`, desc: M.lema, clase: "p-mision", tema: tema.num, guiones: ["piezas", "fiesta", "demo", `juego-${M.juego.plantilla}`, "mision"],
    cuerpo: `<div class="pasos"><div class="pasos-fila">${fijo(tema.num, `${cod} ${fm.titulo}`)}<ol>${PASOS.map(([i, t], k) => `<li><button type="button" data-paso-ir="${k + 1}">${ico(i)}<span>${t}</span></button></li>`).join("")}</ol></div>${datosBloques ? `<p class="donde" data-donde aria-live="polite"></p><ol class="segmentos${datosBloques.length > 11 ? " largos" : ""}">${(() => { let n = 0; const nb = datosBloques.filter((b) => !b.juego).length; return datosBloques.map((b, k) => { const r = b.juego ? `Minijuego: ${b.t}` : `Bloque ${++n} de ${nb}: ${b.t}`; return `<li${b.juego ? ' class="es-juego"' : ""}><button type="button" data-bloque-ir="${k}" data-rotulo="${esc(r)}" title="${esc(r)}" aria-label="${esc(r)}">${b.juego ? ico("juego") : ""}<span><i></i></span></button></li>`; }).join(""); })()}</ol>` : `<div class="avance"><span data-avance></span></div>`}</div>
<main id="contenido" class="mision">${pant.join("\n")}
<div class="mandos"><button type="button" class="boton sec" data-ir="ant">${ico("ant")}<span>Anterior</span></button><div class="ayudas"><button type="button" class="mochila-abrir" data-mochila aria-haspopup="dialog">${ico("mochila")}<span>Palabras</span></button>${botonSonido}</div>${datosBloques ? "" : `<p class="cuenta" data-cuenta aria-live="polite"></p>`}<button type="button" class="boton" data-ir="sig"><span>Empezar la misión</span>${ico("sig")}</button></div></main>
<dialog class="mochila" aria-labelledby="h-moch"><div class="mochila-cab"><h2 id="h-moch">Palabras de la misión</h2><button type="button" class="cerrar" data-cerrar aria-label="Cerrar">${ico("cerrar")}</button></div><dl>${glos.map((g, i) => `<div id="glosario-${i}" tabindex="-1"><dt>${esc(g.t)}</dt><dd>${esc(g.d)}</dd></div>`).join("")}</dl></dialog>
<div class="globo" role="status" hidden></div>`,
    datos: { codigo: cod, titulo: fm.titulo, url, tema: tema.num, retos, bloques: datosBloques, juego: M.juego, ib: M.ib, insignia: M.insignia, glosario: glos, memoria: json(RAIZ, "flashcards", `${cod}.json`).map((c) => ({ f: sinMarcas(c.frente), r: sinMarcas(c.reverso) })), quiz: json(RAIZ, "quiz", `${cod}.json`).map((q, i) => ({ ...q, foto: fotoQuiz(cod, i), pregunta: sinMarcas(q.pregunta), opciones: q.opciones.map(sinMarcas), explicacion: sinMarcas(q.explicacion) })) },
  }));
  console.log(`${cod}: ${pant.length} pantallas, ${nT} tarjetas de teoría, ${retos.length} retos, ${glos.length} términos`);
}

// ------------------------------------------------------------------ inicio, temas y página de aviso
const pagSub = (s) => MISIONES[s.codigo]?.url;
// pregunta que aparece al pasar por la tarjeta de cada tema; cada dato está en contenido/ (3.2, 4.1, 5.1, 6.1, 7.1, 8.2)
const GANCHOS = ["Una mina: ¿progreso o despojo? Depende de quién mira.","¿Por qué el 90 % de la energía se pierde en cada paso?","El lince ibérico casi desaparece y hoy hay más de 2400. ¿Cómo volvió?","Ríos y lagos: apenas el 0,02 % del agua. ¿Alcanza para todos?","En el siglo XIX, el Perú vivió de vender guano. ¿Por qué valía tanto?","Sin efecto invernadero, la Tierra estaría a −18 °C. ¿Entonces cuál es el problema?","Solo el 9 % de los residuos plásticos se recicla. ¿Y el resto?","Las ciudades ocupan el 3 % de la tierra y emiten el 75 % del carbono. ¿Cómo?"];
const carrusel = `<section class="carrusel" aria-roledescription="carrusel" aria-labelledby="h-temas"><div class="carrusel-cab"><h2 id="h-temas">Elige tu tema</h2><p data-car-pos aria-live="polite">Tema 1 de 8</p><div class="flechas"><button type="button" data-car="-1" aria-label="Temas anteriores">${ico("ant")}</button><button type="button" data-car="1" aria-label="Temas siguientes">${ico("sig")}</button></div>${pausa}</div>
<ul class="riel" tabindex="0" aria-label="Temas; usa las flechas del teclado para moverte">${TEMAS.map((t) => `<li><a class="carta t${t.num}" href="tema-${t.num}.html" draggable="false"><span class="carta-foto">${imgTema(t.num, "(min-width:700px) 40vw, 82vw", "", ` draggable="false"${t.num < 4 ? "" : ' loading="lazy"'}`)}${vivo(t.num, true)}<span class="carta-gancho">${GANCHOS[t.num - 1]}<small class="solo-tacto" aria-hidden="true">Toca otra vez para entrar</small></span></span><span class="carta-num">${t.num}</span><span class="carta-tit">${esc(t.titulo)}</span><span class="carta-sub">${t.subtemas.length} misiones</span></a></li>`).join("")}</ul>
<div class="riel-pos" aria-hidden="true"><span></span></div></section>`;
fs.writeFileSync(path.join(SALIDA, "index.html"), pagina({
  titulo: "YATUSAS · SAS: aprende jugando", desc: "Misiones, minijuegos y retos de los 8 temas de Sistemas Ambientales y Sociedades (Nivel Medio).", clase: "p-inicio", antes: "intro-antes", guiones: ["intro"],
  cuerpo: `<main id="contenido"><section class="bienvenida"><div class="logo-caja"><img class="logo-grande" src="recursos/marca/logo-800.webp" width="836" height="800" alt="Logo YA TU SAS: un planeta rodeado por los 8 temas de Sistemas Ambientales y Sociedades" fetchpriority="high">${TEMAS.map((t) => `<a class="lp${t.num}" href="tema-${t.num}.html" title="${esc(t.titulo)}" tabindex="-1" aria-hidden="true"></a>`).join("")}</div><div><h1>El planeta es un sistema. Juega a entenderlo.</h1><p>8 temas y 27 misiones, cada una con su minijuego.</p><a class="boton grande" data-continuar href="mision-1-1.html"><span>Empezar</span>${ico("sig")}</a></div></section>${carrusel}
<details class="creditos"><summary>Créditos de las portadas</summary><ul>${TEMAS.map((t) => `<li>${t.num}. ${esc(CRED[`tema-${t.num}`].alt)}. ${creditoTema(t.num)}</li>`).join("")}</ul></details></main>`,
}));
for (const t of TEMAS) {
  fs.writeFileSync(path.join(SALIDA, `tema-${t.num}.html`), pagina({
    titulo: `Tema ${t.num}: ${t.titulo} · YATUSAS`, desc: `Misiones del tema ${t.num}: ${t.titulo}.`, clase: "p-tema", tema: t.num, franja: fijo(t.num, t.titulo, false), guiones: ["piezas", "fiesta", "mapa"],
    cuerpo: `<main id="contenido"><section class="tema-cab"><figure class="foto"><div class="foto-marco">${imgTema(t.num, "(min-width:900px) 700px, 100vw", altTema(t.num), ' fetchpriority="high" decoding="async"')}${vivo(t.num)}${pausa}</div><figcaption>${creditoTema(t.num)}</figcaption></figure><div><p class="ruta">Tema ${t.num}</p><h1>${esc(t.titulo)}</h1></div></section>
<section class="mapa-tema" id="mapa" aria-labelledby="h-mapa"><h2 id="h-mapa">Mapa de misiones: ${esc(t.titulo)}</h2><p data-mapa-cuenta>${t.subtemas.length} misiones y un desafío final. Puedes entrar a la que quieras.</p>
<div class="mapa n${t.subtemas.length + 1}">${paisajes(t.num, t.subtemas.length + 1)}<ol class="camino">${[...t.subtemas.map((s) => [pagSub(s), s.codigo, s.codigo, s.titulo]), [`desafio-${t.num}.html`, `D${t.num}`, "", `Desafío final: ${DESAFIOS[t.num].titulo}`]].map(([u, sub, cod, tit]) => `<li><a href="${u}" data-sub="${sub}"${cod ? "" : ' class="cam-final"'}><span class="cam-sello"></span><span class="cam-cartel"><span class="cam-tit">${cod ? `<span class="cam-cod">${cod}</span> ` : ""}${esc(tit)}</span><span class="cam-est">Jugar</span></span></a></li>`).join("")}</ol></div></section></main>`,
  }));
}

// ------------------------------------------------------------------ desafíos finales
for (const [n, D] of Object.entries(DESAFIOS)) {
  D.escenas.forEach((s, i) => revisaReto(`desafío ${n}.${i + 1}`, s.reto));
  const t = TEMAS.find((x) => x.num === +n);
  fs.writeFileSync(path.join(SALIDA, `desafio-${n}.html`), pagina({
    titulo: `Desafío final del tema ${n}: ${D.titulo} · YATUSAS`, desc: D.intro, clase: "p-desafio", tema: t.num, guiones: ["piezas", "fiesta", "demo", "desafio"],
    cuerpo: `<div class="franja-fija">${fijo(t.num, `Desafío final: ${D.titulo}`)}${botonSonido}</div><main id="contenido" class="mision"><div class="portada-mision" data-intro>${foto(D.portada, { sizes: "100vw", pronto: true })}<div class="portada-txt"><p class="ruta">Desafío final · Tema ${n} ${esc(t.titulo)}</p><h1>${esc(D.titulo)}</h1><p class="lema">${esc(D.intro)}</p><p class="guia">${D.escenas.length} escenas y 3 hojas. Cada escena con errores te cuesta una hoja.</p><button type="button" class="boton" data-empezar>Aceptar el desafío ${ico("sig")}</button></div></div><div class="desafio" data-desafio hidden></div></main>`,
    datos: { tema: t.num, escenas: D.escenas, cierre: D.cierre, insignia: D.insignia },
  }));
}

// ------------------------------------------------------------------ glosario general: los términos de los 27 subtemas
// «En contexto»: una frase de la separata que usa el término (no se inventa ninguna; si no hay, la tarjeta va sin ella)
const FRASES = {};
function contexto(cod, nombre) {
  const F = FRASES[cod] ??= leer(RAIZ, "contenido", `T${cod[0]}`, `${cod}.md`).replace(/\r/g, "").split(/^## Glosario\s*$/m)[0].split("\n").filter((l) => !/^\s*(\||#|:::|::|>|\[)|https?:/.test(l)).flatMap((l) => l.replace(/\*\*|`|\*/g, "").replace(/^\s*(-|\d+\.)\s+/, "").split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚ¿«])/)).map((x) => x.trim())
    .filter((x) => /^[A-ZÁÉÍÓÚ«¿]/.test(x) && /[.!?]$/.test(x) && x.length >= 45 && x.length <= 210 && !/^(Defina|Describa|Distinga|Explique|Indique|Enumere|Resuma|Compare|Evalúe|Discuta|Creer|Confundir|Pensar|Decir|Error|Olvidar|Clave:)/.test(x));
  const b = norm(nombre.replace(/\s*\(.*?\)/g, "")).trim(), re = new RegExp("(^|[^a-z])" + b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(s|es)?($|[^a-z])");
  return F.filter((x) => re.test(norm(x)) && !norm(x).startsWith(b + ":")).sort((x, y) => /ejemplo/.test(y) - /ejemplo/.test(x))[0];
}
const TERM = new Map();
for (const t of TEMAS) for (const s of t.subtemas) {
  const g = (leer(RAIZ, "contenido", `T${t.num}`, `${s.codigo}.md`).replace(/\r/g, "").split(/^## Glosario\s*$/m)[1] ?? "").split(/^## /m)[0];
  for (const [, n, d] of g.matchAll(/^-\s+\*\*(.+?)\*\*\s*:\s*(.+)$/gm)) {
    const k = slug(n), def = sinMarcas(d).trim(); if (!TERM.has(k)) TERM.set(k, { n: sinMarcas(n), defs: [] });
    const e = TERM.get(k), igual = e.defs.find((x) => plano2(x.d) === plano2(def)); if (igual) igual.s.push(s.codigo); else e.defs.push({ d: def, s: [s.codigo] });
  }
}
function plano2(s) { return norm(s).replace(/[^a-z0-9]+/g, " ").trim(); }
const terminos = [...TERM.entries()].map(([k, e]) => ({ k, ...e })).sort((a, b) => norm(a.n).localeCompare(norm(b.n), "es"));
const inicial = (t) => (norm(t.n).match(/[a-z]/) ?? ["#"])[0].toUpperCase(), LETRAS = [...new Set(terminos.map(inicial))].sort();
fs.writeFileSync(path.join(SALIDA, "glosario.html"), pagina({
  titulo: "Glosario · YATUSAS", desc: `${terminos.length} términos de los 8 temas de Sistemas Ambientales y Sociedades.`, clase: "p-glosario", guiones: ["buscador", "glosario"],
  datos: Object.fromEntries(terminos.map((t) => [t.k, t.defs.map((d) => d.s.map((c) => contexto(c, t.n)).find(Boolean) ?? "")]).filter(([, v]) => v.some(Boolean))),
  cuerpo: `<main id="contenido" class="glosario"><h1>Glosario</h1><section class="repaso" data-repaso aria-labelledby="h-repaso"><h2 id="h-repaso">Repasa con tarjetas</h2><noscript><p>Activa JavaScript para usar las tarjetas.</p></noscript><div><p>Elige un tema. Las que no sepas volverán antes.</p><ul class="mazos">${TEMAS.map((t) => `<li class="t${t.num}"><button type="button" class="mazo" disabled><span class="mazo-t">${esc(t.titulo)}</span><small>&nbsp;</small><span class="mazo-barra" aria-hidden="true"><span></span></span></button></li>`).join("")}</ul></div></section>
<div class="glo-busca" role="search"><label class="oculto" for="q">Buscar una palabra en los 8 temas</label>${ico("buscar")}<input id="q" type="search" placeholder="Busca una palabra" autocomplete="off" aria-describedby="glo-cuenta"></div><p class="glo-cuenta" id="glo-cuenta" data-glo-cuenta aria-live="polite">Escribe una palabra, por ejemplo «hielo», y verás solo los temas donde aparece.</p><ul class="hallados" data-hallados hidden></ul>
<section class="panel terminos" aria-labelledby="h-terminos"><div class="panel-cab"><h2 id="h-terminos">Todos los términos</h2>${eligeTema("Ver términos de", "data-glo")}<p data-glo-total aria-live="polite">${terminos.length} términos</p></div>
<nav class="letras" aria-label="Letras">${LETRAS.map((l) => `<a href="#letra-${l}">${l}</a>`).join("")}</nav>
${LETRAS.map((l) => `<section class="letra" id="letra-${l}"><h2>${l}</h2><dl>${terminos.filter((t) => inicial(t) === l).map((t) => { const cs = [...new Set(t.defs.flatMap((d) => d.s))]; return `<div id="g-${t.k}" data-temas="${[...new Set(cs.map((c) => c[0]))].join(" ")}"><dt>${esc(t.n)}</dt>${t.defs.map((d) => `<dd>${esc(d.d)} ${d.s.map((c) => `<a class="glo-cod t${c[0]}" href="${MISIONES[c]?.url ?? `tema-${c[0]}.html`}" aria-label="Ir a ${c}">${c}</a>`).join(" ")}</dd>`).join("")}</div>`; }).join("")}</dl></section>`).join("\n")}</section></main>`,
}));
const VTIPOS = [["clase", "Clases", "Clases"], ["corto", "En un minuto", "Una idea en un minuto"], ["evaluacion", "Pruebas", "Prepárate para las pruebas"]].map((x) => [...x, VIDEOS.filter((v) => v.tipo === x[0]).length]);
fs.writeFileSync(path.join(SALIDA, "videos.html"), pagina({
  titulo: "Videos · YATUSAS", desc: "Las 27 clases en video del canal YATUSAS y cómo resolver las pruebas 1 y 2.", clase: "p-videos", guiones: ["videos"],
  cuerpo: `<main id="contenido" class="videos"><div class="vcab"><h1>Videos</h1><div class="vtipos" role="group" aria-label="Tipo de video">${VTIPOS.map(([k, t, , n], i) => `<button type="button" data-vtipo="${k}" aria-pressed="${!i}">${t} <small>${n}</small></button>`).join("")}</div>${eligeTema("Ver videos de", "data-vid")}<p data-vid-cuenta aria-live="polite">${VTIPOS[0][3]} videos</p></div>
${VTIPOS.map(([k, , t]) => `<section data-vgrupo="${k}"><h2>${t}</h2><ul class="vgrupo${k === "corto" ? " altos" : ""}">${VIDEOS.filter((v) => v.tipo === k).map(tarjetaVideo).join("")}</ul></section>`).join("\n")}
<p class="vnada" hidden></p><nav class="paginas" data-paginas aria-label="Páginas de videos"></nav><p class="vcanal"><a class="boton sec" href="https://www.youtube.com/@yatusas" target="_blank" rel="noopener">Ir al canal YATUSAS</a></p></main>`,
}));
fs.writeFileSync(path.join(SALIDA, "progreso.html"), pagina({
  titulo: "Mi progreso · YATUSAS", desc: "Tu nivel, tu racha, tus insignias y lo que te conviene reforzar.", clase: "p-progreso", guiones: ["piezas", "fiesta", "progreso"],
  cuerpo: `<main id="contenido" class="progreso" data-progreso><h1>Mi progreso</h1><noscript><p>Activa JavaScript para ver tu progreso.</p></noscript></main>`,
}));
console.log(`Glosario: ${terminos.length} términos · Desafíos: ${Object.keys(DESAFIOS).join(", ")}`);

fs.writeFileSync(path.join(SALIDA, "indice.js"), `"use strict";\nwindow.YTS_MISIONES=${JSON.stringify(INDICE_MISIONES)};\nwindow.YTS_TEMAS=${JSON.stringify(TEMAS.map((t) => ({ n: t.num, t: t.titulo, c: t.subtemas.map((s) => s.codigo), d: DESAFIOS[t.num]?.insignia.nombre })))};\n`);
fs.writeFileSync(path.join(SALIDA, "buscador.js"), `"use strict";\nwindow.YTS_FRASES=${JSON.stringify(FRASES_MISION)};\n`);
for (const f of fs.readdirSync(path.join(V2, "plantilla"))) fs.copyFileSync(path.join(V2, "plantilla", f), path.join(SALIDA, f));
fs.appendFileSync(path.join(SALIDA, "estilos.css"), "\n/* proporción de cada portada */\n" + [...PROPORCION].map(([k, v]) => `.${k} { --r: ${v}; }`).join(" "));
fs.appendFileSync(path.join(SALIDA, "estilos.css"), "\n/* lugares de los nodos del mapa (mapas.mjs) */\n" + cssMapas([...new Set(TEMAS.map((t) => t.subtemas.length + 1))].sort()));
fs.copyFileSync(path.join(V2, "intro", "intro-antes.js"), path.join(SALIDA, "intro-antes.js"));
{ // la intro lleva dentro el logo separado en piezas
  const logo = leer(V2, "intro", "logo-trazos.svg").replace(/"(suelo|disco)"/g, '"intro-$1"').replace(/url\(#(suelo|disco)\)/g, "url(#intro-$1)").replace(/>\s+</g, "><"), js = leer(V2, "intro", "intro.js"); if (js.split('"%LOGO%"').length !== 2) throw new Error("intro.js: falta el lugar del logo");
  fs.writeFileSync(path.join(SALIDA, "intro.js"), js.replace('"%LOGO%"', () => JSON.stringify(logo)));
}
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
    if (!fs.existsSync(d)) { console.log("roto", f, u); mal++; } else if (id && !leer(d).includes(`id="${id}"`)) { console.log("ancla", f, u); mal++; }
  }
}
console.log(`Sitio v2 en ${SALIDA} · ${Object.values(FRASES_MISION).flat().length} frases de búsqueda · ${mal} problemas`);
