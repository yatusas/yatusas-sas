# Cobertura · Sitio de estudio «YATUSAS · SAS»

**FASE 0 · Inventario** · 17-12-2026 · carpeta del proyecto: `D:\PROYECTOS CLAUDE\VIDEO IB\yatusas-sas\`

⛔ Espero **«APROBADO COBERTURA»** antes de empezar el piloto.

## 1. Resumen en 30 segundos

| | Qué hay | Estado |
|---|---|---|
| **NM: 25 subtemas (1.1–8.3)** | Separata de cada uno + guion de video (largo o cortos) + reel NM en 2.1–8.3 | ✅ **Completo:** todos los objetivos NM de la guía tienen desarrollo en tu separata |
| **NS dentro de los subtemas** | 157 objetivos «Solo NS». Tus separatas son de NM: no traen NS. Solo tus 13 guiones de reels EXTRA NS (NS1–NS13) los tratan | ⚠️ **107 cubiertos por tus guiones NS · 50 [PENDIENTE]** |
| **Lentes NS** (Derecho, Economía y Ética ambiental) | 41 objetivos en la guía; no tienes separata, guion ni reel | ❌ **[PENDIENTE] completas** |
| **Logo** | `logos/yatusas.png` y `.svg` (logo planeta «YA TU SAS», el mismo de los reels) | ✅ |
| **videos.csv** | No existe. No encontré enlaces publicados de YouTube en tus carpetas | ⚠️ El bloque «Video» de cada página quedará listo, pero vacío, hasta que me pases los enlaces |
| **Exámenes y trabajos** | Guiones de tus videos de la Prueba 1, la Prueba 2, el TI y la monografía | ✅ Solo usaré los consejos generales (ver §4) |

## 2. Dónde estaban tus materiales y qué copié

No había carpetas `separatas/`, `guiones/`, `reels/` ni `logos/` en el proyecto. Encontré todo repartido en el disco D y lo **copié** (no moví ni borré nada) a la carpeta del sitio:

| Carpeta del sitio | Contenido | Origen |
|---|---|---|
| `separatas/txt/` (28) | Texto de las separatas 0.0 y 1.1–8.3 | `VIDEOS\scripts\libro-sas\…\fuentes_txt` y `VIDEOS\fuentes_usuario\temas_5_8\txt` |
| `separatas/originales/` (27) | Las separatas en Word (1.1–8.3) | `VIDEOS\fuentes_usuario\…`, `_desde_C\Descargas_usadas_con_Claude`, `VIDEO IB\clase-1-1-perspectivas\guia` |
| `guiones/reels_md/` (38) y `guiones/plan_reels.md` | Guiones de los reels R01–R38 y su plan | `VIDEOS\guiones`, `VIDEOS\plan_reels.md` |
| `guiones/videos_largos/` (69) | Guiones de los videos de 1.1–8.3 (cortos del tema 1 y largos «tema completo») | `VIDEOS\videos\*\guion.py / guion.json` |
| `guiones/examenes_y_trabajos/` (4) | Guiones de Prueba 1, Prueba 2, TI y monografía | `VIDEOS\PRUEBA1_SAS`, `PRUEBA2_SAS`, `TI_SAS`, `MONOGRAFIA_SAS` |
| `reels/NM/` (38) y `reels/NS/` (13) | `guion.json` de cada reel: términos, error frecuente, quiz y fuentes | `VIDEOS\reels`, `VIDEOS\reels_NS_excluidos` |
| `guia/` | Guía SAS (PDF en español y su texto) | `_desde_C\…\GUIA SAS ESPAÑOL .pdf`, `VIDEOS\guia\guia_SAS_2026.txt` |
| `logos/` | Logo planeta (perfil, horizontal y símbolo, PNG + SVG) | `VIDEOS\marca` |

Herramientas: Node portátil en `VIDEOS\tools\node\node.exe` (para el script de construcción) y Python del proyecto. Los scripts de este inventario están en `herramientas/` (copia en `VIDEO IB\scripts\yatusas-sas`).

## 3. Cómo se midió

- **Lector de la guía** (`herramientas/cobertura.py`): separa cada subtema en objetivos NM y «Solo NS».
- **NM:** compara las palabras clave de cada objetivo con el texto de tu separata. Todos los objetivos NM pasan. Además, tus videos largos ya están organizados «un capítulo por subtítulo de la separata»: esos capítulos serán los bloques de los apuntes.
- **NS:** tus separatas no tienen contenido NS. Lo comprobé buscando términos propios del NS, como *nicho fundamental*, *estratega r/K*, *plagioclímax*, *termoclina*, *ímpetu demográfico* o *niebla fotoquímica*: no aparecen. Por eso cuento como cubierto solo lo que trata un guion tuyo NS1–NS13 (su campo `objetivos_guia`).
- **Detalle de la guía:** el texto de la guía salta de NS.c.8 a NS.c.10 (no existe NS.c.9). No es un error del inventario.

## 4. Avisos antes de escribir

1. **Nombres de los subtemas.** Tu temario y la guía difieren en algunos títulos. Propongo usar los de la guía:

   | Tu temario | Guía |
   |---|---|
   | 2.2 Energía y biomasa | Energía y biomasa en los ecosistemas |
   | 2.5 Zonación, sucesión y cambio | Zonación, sucesión y cambio en los ecosistemas |
   | 3.2 Impacto humano en la biodiversidad | Impacto humano sobre la biodiversidad |
   | 4.1 Sistemas hídricos | Sistemas acuáticos |
   | 4.3 Producción acuática de alimentos | Sistemas de producción de alimentos acuáticos |
   | 5.2 Agricultura y alimentación | Agricultura y alimentos |
   | 6.2 Cambio climático: causas e impactos | Cambio climático: causas y efectos |
   | 7.1 Usos y gestión | Recursos naturales: usos y gestión |
   | 7.2 Fuentes de energía | Fuentes de energía: usos y gestión |

2. **Figuras de las separatas.** Varias vienen de Garrett-Nagle (2024), que tiene derechos de autor. No las copio: redibujo cada diagrama como SVG propio, igual que en el libro.
3. **Prueba 1, Prueba 2, TI y monografía.** Algunos de esos guiones comentan ejemplos de trabajos de estudiantes o análisis de exámenes. Por tu regla, de ahí solo tomo los **consejos generales** y los **términos de instrucción**. No uso preguntas de exámenes reales ni trabajos de estudiantes.
4. **Casos de estudio.** Cada video largo abre con un caso que ya verificaste, por ejemplo la carpa en el Titicaca (3.2), los glaciares del Perú según el INAIGEM (2.4) o el glaciar Pastoruri (6.2). Uso ese caso, con la fuente que trae tu guion. Casos de fuera de América Latina: 2.2 DDT y águila calva, 3.3 lobos de Yellowstone, 4.1 mar de Aral, 4.2 Ciudad del Cabo, 4.3 bacalao de Terranova, 4.4 lago Erie, 6.1 Almería, 6.3 Tuvalu, 6.4 agujero de ozono, 7.2 Texas, 7.3 Agbogbloshie, 8.1 Japón y 8.3 Londres 1952. Si quieres un caso peruano en alguno, dime cuál y busco uno en tu separata.
5. **Tema 1 sin reel.** 1.1–1.3 no tienen reel `guion.json`. Tienen tus videos cortos (7 de 1.1, 15 de 1.2 y 20 de 1.3) y un video largo por subtema. Las tarjetas, el error frecuente y el quiz del tema 1 saldrán de esos guiones y de la separata.

## 5. Detalle por subtema

