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

### 1.1 Perspectivas

- **Separata:** `separatas/txt/SEPARATA_1.1_PERSPECTIVAS.txt`
- **Objetivos NM de la guía:** 10 (1.1.1–1.1.10): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Guiones:** sin reel NM; videos 2026-11-12-perspectivas-1-1, 2026-11-13-valores-1-1-3, 2026-11-14-cosmovisiones-1-1-6, 2026-11-15-sva-1-1-7, 2026-11-16-perspectivas-categorias-1-1-8, 2026-11-16-perspectivas-categorias-cambios-1-1-8-1-1-9, 2026-11-17-movimiento-ambiental-1-1-10, 2026-11-18-tema-1-1-completo
- **NS:** la guía no tiene objetivos «Solo NS» en este subtema.

### 1.2 Sistemas

- **Separata:** `separatas/txt/SEPARATA_1.2_SISTEMAS.txt`
- **Objetivos NM de la guía:** 18 (1.2.1–1.2.18): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Guiones:** sin reel NM; videos 2026-11-19-1-2-01-sistemas, 2026-11-20-1-2-02-diagramas, 2026-11-21-1-2-03-transferencias, 2026-11-22-1-2-04-abiertos-cerrados, 2026-11-23-1-2-05-tierra-gaia, 2026-11-24-1-2-06-escalas, 2026-11-25-1-2-07-retro-negativa, 2026-11-26-1-2-08-equilibrio, 2026-11-27-1-2-09-retro-positiva, 2026-11-28-1-2-10-puntos-inflexion, 2026-11-29-1-2-11-modelos, 2026-11-30-1-2-12-emergentes, 2026-12-01-1-2-13-resiliencia, 2026-12-02-1-2-14-diversidad, 2026-12-03-1-2-15-humanos-resiliencia, 2026-12-04-tema-1-2-completo
- **NS:** la guía no tiene objetivos «Solo NS» en este subtema.

### 1.3 Sostenibilidad

- **Separata:** `separatas/txt/SEPARATA_1.3_SOSTENIBILIDAD.txt`
- **Objetivos NM de la guía:** 21 (1.3.1–1.3.21): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Guiones:** sin reel NM; videos 2026-12-05-1-3-01-sostenibilidad, 2026-12-06-1-3-02-ambiental, 2026-12-07-1-3-03-social, 2026-12-08-1-3-04-economica, 2026-12-09-1-3-05-desarrollo-sostenible, 2026-12-10-1-3-06-bacalao, 2026-12-11-1-3-07-pib, 2026-12-12-1-3-08-justicia-ambiental, 2026-12-13-1-3-09-desigualdad, 2026-12-14-1-3-10-escalas, 2026-12-15-1-3-11-indicadores, 2026-12-16-1-3-12-huella-ecologica, 2026-12-17-1-3-13-carbono-agua, 2026-12-18-1-3-14-biocapacidad, 2026-12-19-1-3-15-ciencia-ciudadana, 2026-12-20-1-3-16-marcos-modelos, 2026-12-21-1-3-17-ods, 2026-12-22-1-3-18-limites-planetarios, 2026-12-23-1-3-19-donut, 2026-12-24-1-3-20-economia-circular, 2026-12-25-tema-1-3-completo
- **NS:** la guía no tiene objetivos «Solo NS» en este subtema.

### 2.1 Individuos, poblaciones, comunidades y ecosistemas

- **Separata:** `separatas/txt/SEPARATA_2.1__INDIVIDUOS,_POBLACIONES,_COMUNIDADES_y_ECOSISTEMAS.txt`
- **Objetivos NM de la guía:** 25 (2.1.1–2.1.25): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 2.1.1 La biosfera · 2.1.2 Especie · 2.1.3–2.1.4 Clasificación de organismos · 2.1.5 Poblaciones · 2.1.6–2.1.7 Factores bióticos y abióticos · 2.1.8 Nicho · 2.1.9 Interacción de poblaciones · 2.1.10 Capacidad de carga · 2.1.11 Regulación de la población · 2.1.12 Crecimiento poblacional · 2.1.13–2.1.14 Límites de la población humana · 2.1.15–2.1.17 Estimación de la abundancia · 2.1.18 Comunidad · 2.1.19 Hábitat · 2.1.20 Ecosistemas · 2.1.21 Sostenibilidad de los ecosistemas · 2.1.22 Puntos de inflexión · 2.1.23 Especies clave · 2.1.24–2.1.25 Integridad de la biosfera
- **Guiones:** reels NM R01, R02, R03, R04, R05; videos 2026-12-26-tema-2-1-completo
- **NS:** 5 objetivos. Con guion NS (NS1): 4.
  - **[PENDIENTE] sin material tuyo:** 2.1.30 «El conocimiento sobre las clasificaciones de las especies, los requisitos d…»

### 2.2 Energía y biomasa en los ecosistemas

- **Separata:** `separatas/txt/SEPARATA_2._2._ENERGÍA_Y_BIOMASA_EN_ECOSISTEMAS.txt`
- **Objetivos NM de la guía:** 21 (2.2.1–2.2.21): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 2.2.1 Energía y materia sostienen los ecosistemas · 2.2.2 Primera ley de la termodinámica · 2.2.3–2.2.7 Fotosíntesis y respiración celular · 2.2.8–2.2.9 Segunda ley y consumidores · 2.2.10–2.2.11 Cadenas alimenticias · 2.2.12 Pérdidas en la cadena · 2.2.13 Productividad bruta y neta · 2.2.14 Niveles tróficos limitados · 2.2.15 Redes alimentarias · 2.2.16 Medición de biomasa · 2.2.17 Pirámides ecológicas · 2.2.18 Bioacumulación y biomagnificación · 2.2.19 Microplásticos · 2.2.20 Impacto de las actividades humanas
- **Guiones:** reels NM R06, R07, R08; videos 2026-12-27-tema-2-2-completo
- **NS:** 8 objetivos. Con guion NS (NS2): 6.
  - **[PENDIENTE] sin material tuyo:** 2.2.22 «Los fotoautótrofos emplean la luz como fuente de energía externa en la foto…»; 2.2.29 «La segunda ley de la termodinámica muestra cómo aumenta la entropía de un s…»

### 2.3 Ciclos biogeoquímicos

- **Separata:** `separatas/txt/SEPARATA_2.3_CICLOS_BIOGEOQUÍMICOS.txt`
- **Objetivos NM de la guía:** 11 (2.3.1–2.3.11): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 2.3.1–2.3.2 Ciclos biogeoquímicos · 2.3.3–2.3.4 El ciclo del carbono · 2.3.5 Secuestro de carbono · 2.3.6–2.3.8 Reservas, sumideros y fuentes · 2.3.9–2.3.10 Acidificación del océano · 2.3.11 Mitigar el impacto humano
- **Guiones:** reels NM R09, R10; videos 2026-12-28-tema-2-3-completo
- **NS:** 14 objetivos. Con guion NS (NS2): 6.
  - **[PENDIENTE] sin material tuyo:** 2.3.12 «La litosfera contiene reservas de carbono en combustibles fósiles y en roca…»; 2.3.13 «Los corales formadores de arrecifes y los moluscos tienen partes duras que…»; 2.3.14 «En las eras geológicas del pasado, la materia orgánica de plantas parcialme…»; 2.3.15 «Las bacterias metanogénicas producen metano a partir de materia orgánica mu…»; 2.3.16 «El metano tiene un tiempo de residencia de unos 10 años en la atmósfera y f…»; 2.3.21 «Los flujos en el ciclo del nitrógeno incluyen la absorción de minerales por…»; 2.3.22 «Las actividades humanas tales como la deforestación, la agricultura, la acu…»; 2.3.25 «La colaboración global es necesaria para abordar el uso incontrolado del ni…»

### 2.4 Clima y biomas

- **Separata:** `separatas/txt/SEPARATA_2.4_CLIMAS_Y_BIOMAS.txt`
- **Objetivos NM de la guía:** 7 (2.4.1–2.4.7): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 2.4.1 Clima · 2.4.2–2.4.4 Biomas · 2.4.5 Modelo tricelular · 2.4.6 Corrientes oceánicas · 2.4.7 El calentamiento global mueve los biomas
- **Guiones:** reels NM R11, R12; videos 2026-12-29-tema-2-4-completo
- **NS:** 6 objetivos. Con guion NS (NS10): 4.
  - **[PENDIENTE] sin material tuyo:** 2.4.8 «Hay tres patrones generales de los tipos de climas que están conectados con…»; 2.4.9 «Puede que el bioma predicho por un patrón determinado de temperaturas y pre…»

### 2.5 Zonación, sucesión y cambio en los ecosistemas

- **Separata:** `separatas/txt/SEPARATA_2.5_ZONACIÓN,_SUCESIÓN_Y_CAMBIOS_EN_EL_ECOSISTEMA.txt`
- **Objetivos NM de la guía:** 8 (2.5.1–2.5.8): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 2.5.1 Zonación · 2.5.2 Transectos · 2.5.3–2.5.4 Sucesión · 2.5.5 Sucesión primaria · 2.5.6 Sucesión secundaria · 2.5.7 Cambios durante la sucesión · 2.5.8 Disturbios, diversidad y resiliencia
- **Guiones:** reels NM R13; videos 2026-12-30-tema-2-5-completo
- **NS:** 5 objetivos. Con guion NS (NS3): 5.

### 3.1 Biodiversidad y evolución

- **Separata:** `separatas/txt/SEPARATA_3.1_BIODIVERSIDAD_Y_CONSERVACIÓN.txt`
- **Objetivos NM de la guía:** 9 (3.1.1–3.1.9): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 3.1.1 Biodiversidad · 3.1.2 Diversidad y resiliencia · 3.1.3 La biodiversidad surge de la evolución · 3.1.4 Selección natural · 3.1.5 Variación, sobreproducción y competencia · 3.1.6 Especiación · 3.1.7 Riqueza y uniformidad · 3.1.8 Índice recíproco de Simpson · 3.1.9 Estrategias para conservar
- **Guiones:** reels NM R14, R15, R16; videos 2026-12-31-tema-3-1-completo
- **NS:** 10 objetivos. Con guion NS (NS4): 7.
  - **[PENDIENTE] sin material tuyo:** 3.1.10 «Las mutaciones y la reproducción sexual incrementan la diversidad genética.…»; 3.1.11 «El aislamiento reproductivo se puede alcanzar por una separación geográfica…»; 3.1.12 «La biodiversidad está distribuida de forma desigual por todo el planeta, y…»

### 3.2 Impacto humano sobre la biodiversidad

- **Separata:** `separatas/txt/SEPARATA_3.2_IMPACTO_HUMANO_SOBRE_LA_BIODIVERSIDAD.txt`
- **Objetivos NM de la guía:** 7 (3.2.1–3.2.7): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 3.2.1 Amenazas directas e indirectas · 3.2.2 Impactos múltiples · 3.2.3 Especies invasoras · 3.2.4 La Lista Roja de la UICN · 3.2.5 Estado de conservación global · 3.2.6 Extinta, amenazada y recuperada · 3.2.7 La tragedia de los comunes
- **Guiones:** reels NM R17, R18; videos 2027-01-01-tema-3-2-completo
- **NS:** 6 objetivos. Con guion NS (NS5): 5.
  - **[PENDIENTE] sin material tuyo:** 3.2.13 «El límite planetario de la “pérdida de integridad de la biosfera” indica qu…»

### 3.3 Conservación y regeneración

- **Separata:** `separatas/txt/SEPARATA_3.3_CONSERVACIÓN_Y_REGENERACIÓN.txt`
- **Objetivos NM de la guía:** 9 (3.3.1–3.3.9): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 3.3.1 Argumentos para preservar · 3.3.2 Conservación basada en especies · 3.3.3 Enfoque mixto · 3.3.4 Convenio sobre la Diversidad Biológica · 3.3.5–3.3.6 Conservación de hábitats · 3.3.7 Resilvestración · 3.3.8 Medidas de conservación y regeneración · 3.3.9 Perspectivas y estrategias
- **Guiones:** reels NM R19; videos 2027-01-02-tema-3-3-completo
- **NS:** 5 objetivos. Con guion NS (NS5): 3.
  - **[PENDIENTE] sin material tuyo:** 3.3.10 «El éxito en la conservación y restauración de la biodiversidad a cargo de o…»; 3.3.11 «Los bucles de retroalimentación positiva que aumentan la biodiversidad y pr…»

### 4.1 Sistemas acuáticos

- **Separata:** `separatas/txt/SEPARATA_4.1_SISTEMAS_ACUÁTICOS.txt`
- **Objetivos NM de la guía:** 6 (4.1.1–4.1.6): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 4.1.1 Movimientos del agua en la hidrosfera · 4.1.2 El ciclo hidrológico global · 4.1.3 Almacenamientos · 4.1.4 Flujos · 4.1.5 Actividades humanas · 4.1.6 Estado estable de los cuerpos de agua
- **Guiones:** reels NM R20; videos 2027-01-03-tema-4-1-completo
- **NS:** 8 objetivos. Con guion NS (NS6): 7.
  - **[PENDIENTE] sin material tuyo:** 4.1.9 «El carbono capturado en los océanos a corto plazo en forma de dióxido de ca…»

### 4.2 Acceso al agua, uso del agua y seguridad hídrica

- **Separata:** `separatas/txt/SEPARATA_4.2_ACCESO_AL_AGUA,_USO_DEL_AGUA_Y_SEGURIDAD_HÍDRICA.txt`
- **Objetivos NM de la guía:** 8 (4.2.1–4.2.8): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 4.2.1 Seguridad hídrica · 4.2.2 Disponibilidad y acceso al agua dulce · 4.2.3 Uso humano del agua · 4.2.4 Mejoras en el suministro · 4.2.5 Escasez de agua · 4.2.6 Conservación doméstica · 4.2.7 Conservación industrial · 4.2.8 Mitigación de la escasez
- **Guiones:** reels NM R21; videos 2027-01-04-tema-4-2-completo
- **NS:** 11 objetivos. Con guion NS (NS7): 10.
  - **[PENDIENTE] sin material tuyo:** 4.2.12 «La ciencia ciudadana desempeña un papel cada vez más importante en la super…»

### 4.3 Sistemas de producción de alimentos acuáticos

- **Separata:** `separatas/txt/SEPARATA_4.3__SISTEMAS_DE_PRODUCCIÓN_DE_ALIMENTOS_ACUÁTICOS.txt`
- **Objetivos NM de la guía:** 10 (4.3.1–4.3.10): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 4.3.1 Fitoplancton y macrófitas · 4.3.2 Consumo de organismos acuáticos · 4.3.3 Aumento de la demanda · 4.3.4 Cosecha insostenible · 4.3.5 Sobreexplotación y colapso · 4.3.6 Rendimiento máximo sostenible · 4.3.7 Cambio climático y acidificación · 4.3.8 Mitigar la explotación insostenible · 4.3.9 Áreas marinas protegidas · 4.3.10 Acuicultura
- **Guiones:** reels NM R22; videos 2027-01-05-tema-4-3-completo
- **NS:** 6 objetivos. Con guion NS (—): 0.
  - **[PENDIENTE] sin material tuyo:** 4.3.11 «La productividad, la estratificación térmica, la mezcla de nutrientes y la…»; 4.3.12 «Se requiere una evaluación precisa de las poblaciones de peces y una superv…»; 4.3.13 «La captura de peces con la tasa del rendimiento máximo sostenible (RMS) con…»; 4.3.14 «Las especies que han sufrido sobreexplotación pueden recuperarse mediante l…»; 4.3.15 «De acuerdo con la Convención de las Naciones Unidas sobre el Derecho del Ma…»; 4.3.16 «Las capturas de focas, ballenas y delfines suscitan cuestiones éticas relac…»

### 4.4 Contaminación del agua

- **Separata:** `separatas/txt/SEPARATA_4.4_CONTAMINACIÓN_DEL_AGUA.txt`
- **Objetivos NM de la guía:** 8 (4.4.1–4.4.8): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 4.4.1 Contaminación del agua · 4.4.2 Plásticos en los océanos · 4.4.3 Monitoreo de la calidad del agua · 4.4.4 Demanda bioquímica de oxígeno · 4.4.5 Eutrofización · 4.4.6 Impactos de la eutrofización · 4.4.7 Eutrofización y servicios ecosistémicos · 4.4.8 Gestión de la eutrofización
- **Guiones:** reels NM R23, R24; videos 2027-01-06-tema-4-4-completo
- **NS:** 9 objetivos. Con guion NS (NS11): 6.
  - **[PENDIENTE] sin material tuyo:** 4.4.11 «La frecuencia de aguas anóxicas e hipóxicas probablemente aumente debido a…»; 4.4.16 «La Organización Mundial de la Salud (OMS) ha fijado las directrices de cali…»; 4.4.17 «Las acciones de individuos o grupos de ciudadanos pueden ayudar a reducir l…»

### 5.1 Suelo

- **Separata:** `separatas/txt/SEPARATA 5.1 SUELO.txt`
- **Objetivos NM de la guía:** 14 (5.1.1–5.1.14): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 5.1.1 Sistema de suelo · 5.1.2 Composición del suelo · 5.1.3 Perfiles de suelo · 5.1.4 Entradas del sistema edáfico · 5.1.5 Salidas del sistema edáfico · 5.1.6 Transferencias a través de horizontes · 5.1.7 Transformaciones dentro de los suelos · 5.1.8 Diagramas de flujo de sistemas · 5.1.9 Medio para el crecimiento vegetal · 5.1.10 Hábitats y nichos: biodiversidad · 5.1.11 Suelos y reciclaje · 5.1.12 Textura del suelo · 5.1.13 Textura y productividad primaria · 5.1.14 Sumideros, almacenes o fuentes de carbono
- **Guiones:** reels NM R25; videos 2027-01-07-tema-5-1-completo
- **NS:** 7 objetivos. Con guion NS (NS8): 5.
  - **[PENDIENTE] sin material tuyo:** 5.1.15 «La clasificación y el cartografiado de los suelos se efectúa en base a la a…»; 5.1.21 «Los suelos liberan carbono en forma de metano o de dióxido de carbono. Los…»

### 5.2 Agricultura y alimentos

- **Separata:** `separatas/txt/SEPARATA 5.2 AGRICULTURA Y ALIMENTOS.txt`
- **Objetivos NM de la guía:** 12 (5.2.1–5.2.12): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 5.2.1 La tierra es un recurso finito · 5.2.2 Los grupos marginados son más vulnerables · 5.2.3 Agricultura mundial, distribución y desperdicio · 5.2.4 Sistemas agrícolas en todo el mundo · 5.2.5 Los sistemas agrícolas son variados · 5.2.6 Pastoralismo nómada y tala y quema · 5.2.7 La Revolución Verde · 5.2.8 Fertilizantes y alternativas · 5.2.9 Conservación del suelo · 5.2.10 Dietas de niveles tróficos más bajos · 5.2.11 Estrategias para un suministro sostenible · 5.2.12 Seguridad alimentaria
- **Guiones:** reels NM R26, R27; videos 2027-01-08-tema-5-2-completo
- **NS:** 8 objetivos. Con guion NS (NS8): 6.
  - **[PENDIENTE] sin material tuyo:** 5.2.13 «Las opciones agrícolas diferentes serán a menudo el resultado de las difere…»; 5.2.20 «Los patrones de distribución de alimentos y las variaciones en la calidad d…»

### 6.1 Introducción a la atmósfera

- **Separata:** `separatas/txt/SEPARATA 6.1 INTRODUCCIÓN A LA ATMÓSFERA.txt`
- **Objetivos NM de la guía:** 4 (6.1.1–6.1.4): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 6.1.1 La atmósfera · 6.1.2 Calentamiento diferencial y el modelo tricelular · 6.1.3 Gases de efecto invernadero y aerosoles · 6.1.4 El efecto invernadero
- **Guiones:** reels NM R28; videos 2027-01-09-tema-6-1-completo
- **NS:** 5 objetivos. Con guion NS (NS9): 2.
  - **[PENDIENTE] sin material tuyo:** 6.1.5 «La atmósfera es un sistema dinámico y sus componentes y capas son el result…»; 6.1.6 «Las moléculas de la atmósfera son atraídas hacia la superficie terrestre po…»; 6.1.9 «La evolución de la vida en la Tierra modificó la composición de la atmósfer…»

### 6.2 Cambio climático: causas y efectos

- **Separata:** `separatas/txt/SEPARATA 6.2 CAMBIO CLIMÁTICO_ CAUSAS Y EFECTOS.txt`
- **Objetivos NM de la guía:** 9 (6.2.1–6.2.9): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 6.2.1 El clima · 6.2.2 Emisiones antropogénicas de CO₂ · 6.2.3 Núcleos de hielo, anillos y sedimentos · 6.2.4 El efecto invernadero intensificado · 6.2.5 Impactos en los ecosistemas · 6.2.6 Impactos en las sociedades · 6.2.7 Diagramas de sistemas y retroalimentación · 6.2.8 Límite planetario superado · 6.2.9 Perspectivas sobre el cambio climático
- **Guiones:** reels NM R29; videos 2027-01-10-tema-6-2-completo
- **NS:** 6 objetivos. Con guion NS (NS9): 6.

### 6.3 Cambio climático: mitigación y adaptación

- **Separata:** `separatas/txt/SEPARATA 6.3 CAMBIO CLIMÁTICO_ MITIGACIÓN Y ADAPTACIÓN.txt`
- **Objetivos NM de la guía:** 5 (6.3.1–6.3.5): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 6.3.1 Acción global frente al cambio climático · 6.3.2 Descarbonización · 6.3.3 Estrategias de mitigación · 6.3.4 Estrategias de adaptación · 6.3.5 Programas Nacionales de Adaptación (NAPA)
- **Guiones:** reels NM R30; videos 2027-01-11-tema-6-3-completo
- **NS:** 9 objetivos. Con guion NS (NS9): 3.
  - **[PENDIENTE] sin material tuyo:** 6.3.7 «Las Naciones Unidas han desempeñado un papel clave para la formulación de e…»; 6.3.9 «Se está desarrollando y aplicando tecnología para ayudar a mitigar el cambi…»; 6.3.10 «Existen retos todavía por superar en la aplicación de estrategias de gestió…»; 6.3.12 «Diversos grupos de interés desempeñan un papel importante para cambiar las…»; 6.3.13 «Las perspectivas sobre la necesidad, el sentido práctico y la urgencia de l…»; 6.3.14 «El concepto de la tragedia de los bienes comunes sugiere que el cambio clim…»

### 6.4 Ozono estratosférico

- **Separata:** `separatas/txt/SEPARATA 6.4 OZONO ESTRATOSFÉRICO.txt`
- **Objetivos NM de la guía:** 9 (6.4.1–6.4.9): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 6.4.1 Radiación solar · 6.4.2 Radiación ultravioleta · 6.4.3 Ozono estratosférico · 6.4.4 Impactos de la radiación ultravioleta · 6.4.5 Equilibrio del ozono · 6.4.6 Sustancias agotadoras del ozono · 6.4.7 Impactos del agotamiento del ozono · 6.4.8 El Protocolo de Montreal · 6.4.9 Ozono y límites planetarios
- **Guiones:** reels NM R31; videos 2027-01-12-tema-6-4-completo
- **NS:** 4 objetivos. Con guion NS (—): 0.
  - **[PENDIENTE] sin material tuyo:** 6.4.10 «Las sustancias que reducen la capa de ozono liberan a la estratosfera halóg…»; 6.4.11 «La disminución del ozono estratosférico en los polos se produce en primaver…»; 6.4.12 «Los hidrofluorocarbonos (HFC) se desarrollaron para reemplazar a los clorof…»; 6.4.13 «Las unidades de aire acondicionado son equipos que consumen mucha energía,…»

### 7.1 Recursos naturales: usos y gestión

- **Separata:** `separatas/txt/SEPARATA 7.1_RECURSOS NATURALES_ USOS Y GESTIÓN.txt`
- **Objetivos NM de la guía:** 11 (7.1.1–7.1.11): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 7.1.1 Recursos naturales · 7.1.2 Capital natural · 7.1.3 Capital natural e ingreso natural · 7.1.4 Perspectivas sobre la naturaleza · 7.1.5 Servicios ecosistémicos · 7.1.6 Todos los recursos son finitos · 7.1.7 El valor del capital natural · 7.1.8 El capital natural es dinámico · 7.1.9 El uso del capital natural debe gestionarse · 7.1.10 Seguridad de los recursos · 7.1.11 Decisiones: factores y perspectivas
- **Guiones:** reels NM R32; videos 2027-01-13-tema-7-1-completo
- **NS:** 10 objetivos. Con guion NS (NS12): 9.
  - **[PENDIENTE] sin material tuyo:** 7.1.18 «Los intereses económicos a menudo favorecen las respuestas a corto plazo en…»

### 7.2 Fuentes de energía: usos y gestión

- **Separata:** `separatas/txt/SEPARATA 7.2 FUENTES DE ENERGÍA_ USOS Y GESTIÓN.txt`
- **Objetivos NM de la guía:** 6 (7.2.1–7.2.6): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 7.2.1 Fuentes de energía · 7.2.2 Consumo global de energía · 7.2.3 La sostenibilidad de las fuentes varía · 7.2.4 Factores en las elecciones energéticas · 7.2.5 Energía intermitente y almacenamiento · 7.2.6 Conservación y eficiencia energética
- **Guiones:** reels NM R33; videos 2027-01-14-tema-7-2-completo
- **NS:** 4 objetivos. Con guion NS (NS12): 4.

### 7.3 Residuos sólidos

- **Separata:** `separatas/txt/SEPARATA 7.3 RESIDUOS SÓLIDOS.txt`
- **Objetivos NM de la guía:** 9 (7.3.1–7.3.9): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 7.3.1 El uso de recursos genera residuos · 7.3.2 Residuos domésticos sólidos · 7.3.3 Volumen y composición de los residuos · 7.3.4 Impactos ambientales y sociales · 7.3.5 Ecosistemas y contaminación · 7.3.6 Estrategias preventivas · 7.3.7 Opciones de disposición · 7.3.8 Opciones sostenibles · 7.3.9 La economía circular
- **Guiones:** reels NM R34; videos 2027-01-15-tema-7-3-completo
- **NS:** la guía no tiene objetivos «Solo NS» en este subtema.

### 8.1 Poblaciones humanas

- **Separata:** `separatas/txt/SEPARATA 8.1  POBLACIONES HUMANAS.txt`
- **Objetivos NM de la guía:** 8 (8.1.1–8.1.8): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 8.1.1 Nacimientos e inmigración: entradas · 8.1.2 Defunciones y emigración: salidas · 8.1.3 Cuantificar la dinámica poblacional · 8.1.4 Curva de crecimiento de la población mundial · 8.1.5 Políticas directas · 8.1.6 Gestión indirecta del crecimiento · 8.1.7 Pirámides de edad-sexo · 8.1.8 El modelo de transición demográfica
- **Guiones:** reels NM R35, R36; videos 2027-01-16-tema-8-1-completo
- **NS:** 4 objetivos. Con guion NS (NS13): 2.
  - **[PENDIENTE] sin material tuyo:** 8.1.9 «Un rápido crecimiento de la población humana ha incrementado la presión eje…»; 8.1.11 «Las razones de los patrones y tendencias de la estructura y el crecimiento…»

### 8.2 Sistemas urbanos y planificación urbanística

- **Separata:** `separatas/txt/SEPARATA 8.2  SISTEMAS URBANOS Y PLANIFICACIÓN URBANÍSTICO.txt`
- **Objetivos NM de la guía:** 10 (8.2.1–8.2.10): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 8.2.1 Las zonas urbanas contienen ecosistemas · 8.2.2 Características de una zona urbana · 8.2.3 La zona urbana como sistema · 8.2.4 Urbanización · 8.2.5 Migración rural-urbana · 8.2.6 Suburbanización · 8.2.7 Cambios en el medio ambiente · 8.2.8 Planificación urbana · 8.2.9 Planificación urbana moderna · 8.2.10 Planificación urbana ecológica
- **Guiones:** reels NM R37; videos 2027-01-17-tema-8-2-completo
- **NS:** 3 objetivos. Con guion NS (NS13): 3.

### 8.3 Contaminación del aire urbano

- **Separata:** `separatas/txt/SEPARATA 8.3 CONTAMINACIÓN DEL AIRE URBANO.txt`
- **Objetivos NM de la guía:** 7 (8.3.1–8.3.7): todos tienen desarrollo en la separata (control automático por palabras clave).
- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** 8.3.1 Causas de la contaminación del aire urbano · 8.3.2 Fuentes de contaminantes primarios · 8.3.3 Combustión de combustibles fósiles · 8.3.4 Estrategias para reducir la contaminación · 8.3.5 Lluvia ácida · 8.3.6 Impactos de la lluvia ácida · 8.3.7 Estrategias contra el SO₂ y los NOx
- **Guiones:** reels NM R38; videos 2027-01-18-tema-8-3-completo
- **NS:** 4 objetivos. Con guion NS (NS13): 4.

### Lente NS.a Derecho ambiental

- **[PENDIENTE] todo:** 12 objetivos en la guía; no hay separata, guion ni reel tuyo sobre esta lente.

### Lente NS.b Economía ambiental

- **[PENDIENTE] todo:** 17 objetivos en la guía; no hay separata, guion ni reel tuyo sobre esta lente.

### Lente NS.c Ética ambiental

- **[PENDIENTE] todo:** 12 objetivos en la guía; no hay separata, guion ni reel tuyo sobre esta lente.

## 6. Qué falta y qué necesito de ti

| # | Falta | Qué haré si no dices nada | Alternativa |
|---|---|---|---|
| 1 | **50 objetivos NS** sin material tuyo (lista en §5) | Los recuadros «EXTRA NS» llevan solo lo de tus guiones NS1–NS13. Lo demás queda marcado **[PENDIENTE]** y visible en el sitio y en ESTADO.md | Pásame separatas o guiones NS, o autorízame a redactarlos desde la guía (con mis palabras y verificados) |
| 2 | **Lentes NS** (41 objetivos) | Páginas creadas con su estructura, marcadas **[PENDIENTE]** | Igual que el punto 1 |
| 3 | **videos.csv** (enlaces publicados) | Bloque «Video» con el título de tu reel o video y el aviso «Próximamente» | Me pasas `videos.csv` con las columnas subtema, título y enlace |
| 4 | **Títulos de los subtemas** | Uso los de la guía (§4.1) | Usar los de tu temario |

Nada de esto frena el piloto: el **Tema 1 no tiene NS** en la guía y su contenido está completo.

## 7. Plan de la FASE 1 (piloto) tras tu aprobación

- Inicio, buscador sin internet, glosario A–Z y **1.1, 1.2 y 1.3 completos** con la plantilla de 11 bloques.
- Contenido en `contenido/T1/1.x.md`, `quiz/1.x.json` y `flashcards/1.x.json`.
- `build.mjs` (Node portátil) genera `sitio/`, que abre con doble clic en `sitio/index.html`.
