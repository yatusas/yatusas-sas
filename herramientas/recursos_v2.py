# Prepara los recursos de la versión 2: fuentes recortadas, fotos livianas con su crédito y logo sin margen vacío.
# Uso: python -I -X utf8 herramientas/recursos_v2.py
import html, json, pathlib
from concurrent.futures import ThreadPoolExecutor
from fontTools import subset
from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FOTOS = pathlib.Path(r"D:\PROYECTOS CLAUDE\VIDEOS\recursos")
DEST = RAIZ / "v2" / "recursos"
for d in ("fonts", "img", "marca"):
    (DEST / d).mkdir(parents=True, exist_ok=True)

# ---- fuentes (Source Serif 4 y Source Sans 3, licencia SIL OFL)
usados = set()
for patron in ("contenido/**/*.md", "quiz/*.json", "flashcards/*.json", "datos/*.json", "diagramas/*.svg", "v2/**/*.json", "v2/**/*.js", "v2/*.mjs"):
    for p in RAIZ.glob(patron):
        usados.update(p.read_text(encoding="utf-8", errors="ignore"))
usados |= {chr(c) for c in range(0x20, 0x7F)} | {chr(c) for c in range(0xA0, 0x100)}
usados |= set("‐‑–—‘’“”…•→←↑↓↔−×÷≈≤≥°µ₀₁₂₃₄₅₆₇₈₉⁰¹²³⁺⁻")
texto = "".join(sorted(c for c in usados if c.isprintable()))

def fuente(n):
    o = subset.Options(); o.flavor = "woff"; o.layout_features = ["kern", "liga", "locl", "mark", "mkmk", "ccmp", "sups", "subs"]
    f = subset.load_font(str(RAIZ / "recursos/fonts/originales_v2" / f"{n}.ttf"), o)
    s = subset.Subsetter(o); s.populate(text=texto); s.subset(f)
    out = DEST / "fonts" / f"{n}.woff"; subset.save_font(f, str(out), o)
    return f"{n}: {out.stat().st_size // 1024} KB"

# ---- fotos: clave -> (carpeta de tema, nombre, texto alternativo)
SEL = {
    "tema-1": ("1-2", "tierra", "La Tierra completa vista desde el espacio"),
    "tema-2": ("2-1", "manglar", "Mangle con sus raíces aéreas dentro del agua"),
    "tema-3": ("3-1", "colibri", "Colibrí cola de espátula posado en una rama"),
    "tema-4": ("4-1", "lago", "Lago de altura con montañas nevadas detrás"),
    "tema-5": ("5-1", "andenes", "Andenes de cultivo de Tipón, en el Cusco"),
    "tema-6": ("6-1", "limbo", "Capa de la atmósfera sobre las nubes, vista desde el espacio"),
    "tema-7": ("7-1", "litio", "Laguna en el salar de Atacama al atardecer"),
    "tema-8": ("8-2", "lima", "Edificios de la ciudad de Lima vistos desde lo alto"),
}
for n, alt in {
    "bosque": "Bosque lluvioso con troncos cubiertos de musgo", "arbol": "Roble solitario junto a un campo de cebada",
    "hojarasca": "Suelo de un bosque cubierto de hojas secas y pequeños hongos", "biosfera2": "Gran invernadero de vidrio de Biosfera 2, en Arizona",
    "bromelia": "Bromelias con flores moradas", "margaritas": "Margaritas blancas vistas desde abajo",
    "dosel": "Dosel de un bosque nuboso con montañas al fondo", "hielo_artico": "Científicos toman muestras sobre el hielo del Ártico junto a un barco",
    "eutrofizacion": "Lago con parte de su superficie cubierta de algas", "lobos": "Lobo de pelaje oscuro mirando de frente",
    "lago": "Lago Titicaca cerca de Capachica, en el Perú", "pradera": "Pradera de pastos altos con flores amarillas",
}.items():
    SEL[f"1.2-{n}"] = ("1-2", n, alt)

for n, (t, orig, alt) in {
    "1.1-atolon": ("1-1", "atolon", "Atolones y arrecifes de las Maldivas vistos desde el aire"), "1.1-male": ("1-1", "male", "La isla de Malé, capital de las Maldivas, rodeada de mar"),
    "1.1-mina": ("1-1", "mina", "Máquina gigante en la mina de carbón Black Thunder, en Wyoming"), "1.1-marcha": ("1-1", "marcha", "Marcha de estudiantes por el clima en una plaza"),
    "1.1-ballena": ("1-1", "ballena", "Ballena jorobada saltando fuera del agua"), "1.1-censo": ("8-1", "censo", "Encuestador con una tableta en una comunidad de Bangladés"),
    "1.1-uluru": ("7-1", "uluru", "Uluru, la gran roca roja del centro de Australia"), "1.1-desalinizadora": ("4-2", "desalinizadora", "Tuberías de una planta desalinizadora en Almería"),
    "1.1-earthrise": ("1-2", "earthrise", "La Tierra asomando sobre el horizonte de la Luna"), "d1-laguna": ("4-4", "lago_limpio", "Lago de agua clara entre montañas"),
    "1.3-eolico": ("1-3", "eolico", "Turbinas eólicas sobre una montaña"), "1.3-troncos": ("1-3", "troncos", "Troncos apilados junto a un camino forestal"),
    "1.3-bisontes": ("1-3", "bisontes", "Bisontes europeos en fila sobre la nieve"), "1.3-niyamgiri": ("1-3", "niyamgiri", "Campos verdes al pie de la montaña Niyamgiri, en la India"),
    "1.3-mercado": ("1-3", "mercado", "Mercado de pescados lleno de compradores"), "1.3-brundtland": ("1-3", "brundtland", "Gro Harlem Brundtland, que dirigió el Informe Brundtland"),
    "1.3-terranova_pesca": ("1-3", "terranova_pesca", "Botes de pesca en un puerto de Terranova"), "1.3-tala_rasa": ("1-3", "tala_rasa", "Ladera cubierta de restos de árboles talados"),
    "1.3-bhopal": ("1-3", "bhopal", "Fábrica de pesticidas de Bhopal en 1985"), "1.3-bicicleta": ("1-3", "bicicleta", "Ciclovía con plantas en una ciudad"),
    "1.3-muestreo_rio": ("1-3", "muestreo_rio", "Dos personas buscan invertebrados en una muestra de río"), "1.3-vacas": ("1-3", "vacas", "Ganado en un corral de engorde"),
    "1.3-voluntarios": ("1-3", "voluntarios", "Voluntarios de ciencia ciudadana junto a una laguna"), "1.3-asamblea_onu": ("1-3", "asamblea_onu", "Sala de la Asamblea General de la ONU"),
    "1.3-luces_noche": ("1-3", "luces_noche", "América de noche vista desde el espacio"), "1.3-amsterdam": ("1-3", "amsterdam", "Casas junto a un canal de Ámsterdam"),
    "1.3-reparacion": ("1-3", "reparacion", "Un hombre trabaja en un taller de reparación"), "1.3-bacalao": ("1-3", "bacalao", "Bacalao del Atlántico nadando"),
}.items():
    SEL[n] = (t, orig, alt)

T2 = {
    "2.1": ("2-1", {"elefantes": "Tres elefantes, uno de ellos cría, en la sabana", "mula": "Una mula mira a la cámara desde su corral", "museo_insectos": "Caja de museo con escarabajos ordenados por especie",
        "disco_secchi": "Una científica mide el agua desde un bote", "reinita": "Reinita de Kirtland, de pecho amarillo, posada en una rama", "coral": "Pólipos de coral que brillan de color verde", "langostas": "Langostas del desierto vuelan sobre una carretera",
        "multitud": "Calle del centro de Lima llena de gente", "cuadrante": "Dos personas con traje de buceo muestrean dentro del agua", "serengeti": "Cebras y ñus en una pradera africana", "pisaster": "Estrella de mar ocre sobre rocas con algas",
        "aguti": "Un agutí come sentado en el suelo del bosque", "renos": "Un grupo de renos corre por una pradera"}),
    "2.2": ("2-2", {"hongos": "Hongos anaranjados que crecen sobre un tronco caído", "hoja_luz": "Luz que atraviesa una hoja verde", "termografia": "Imagen térmica de un animal: las zonas calientes brillan más",
        "lombriz": "Lombriz de tierra sobre el suelo", "oveja": "Rebaño de ovejas en una ladera verde", "arenques": "Muchos arenques recién pescados", "balanza": "Balanza de laboratorio con una muestra", "microplasticos": "Fragmentos de microplástico de muchos colores",
        "central": "Central eléctrica con una columna de humo al atardecer", "aguila_calva": "Águila calva de perfil"}),
    "2.3": ("2-3", {"bosque_maduro": "Bosque maduro de árboles muy altos", "hojarasca": "Hojas secas en el suelo de un bosque", "carbon_mina": "Mina de carbón a cielo abierto", "oceano": "Olas del mar en una orilla", "bosque_quemado": "Bosque con el suelo cubierto de ceniza tras un incendio",
        "cultivo_cobertura": "Campo cubierto de plantas bajas que protegen el suelo", "arrecife": "Arrecife de coral con peces pequeños", "plantar": "Una bióloga planta un árbol en el bosque", "amazonia_humo": "Humo de incendios sobre la Amazonía visto desde el espacio"}),
    "2.4": ("2-4", {"tundra": "Tundra cubierta de algodón ártico", "tormenta": "Nube de tormenta que crece detrás de unas colinas", "saguaro": "Cactus saguaro con la punta en forma de abanico", "itcz": "América y sus nubes vistas desde el espacio",
        "humboldt": "Pelícanos peruanos y un pingüino de Humboldt sobre las rocas", "linea_arboles": "Bosque que termina a media ladera en los Alpes", "nevado": "Nevado Huascarán, en la Cordillera Blanca"}),
    "2.5": ("2-5", {"musgo": "Rocas cubiertas de musgo dentro de un bosque", "costa_rocosa": "Costa rocosa con vegetación en la parte alta", "transecto_costa": "Dos científicas registran datos junto a una cinta sobre las rocas", "liquen": "Líquenes de colores sobre una roca",
        "morrena": "Glaciares y montañas nevadas vistos desde el aire", "roble": "Bosque en otoño con el suelo cubierto de hojas", "sabana_fuego": "Fuego en un pastizal con arbustos", "volcan": "El volcán Anak Krakatau echa humo sobre el mar", "campo_abandonado": "Campo abandonado con piedras en fila junto al mar"}),
}
for sub, (t, d) in T2.items():
    for n, alt in d.items():
        SEL[f"{sub}-{n}"] = (t, n, alt)
SEL["2.2-sol_bosque"] = ("2-4", "templado", "La luz del sol entra entre las copas de un bosque")
SEL["2.4-selva"] = ("2-1", "selva", "Selva amazónica cerca de Puerto Maldonado")
SEL["2.2-mineria"] = ("7-1", "mineria", "Imagen satelital de la minería de oro ilegal junto a un río de Madre de Dios")
SEL["d2-humedal"] = ("2-5", "pantanos", "Carrizos secos alrededor de un humedal")
# pie visible cuando la foto no es del lugar del que habla el texto
PIE = {"2.1-renos": "Renos en Islandia.", "2.1-cuadrante": "Muestreo de arrecifes de ostras en Alabama.", "2.5-campo_abandonado": "Campo abandonado en Irlanda.", "2.2-mineria": "Madre de Dios desde el espacio.", "2.5-volcan": "Anak Krakatau.", "2.4-nevado": "Huascarán."}

# temas 3 a 8: fotos_v2.json, que escribe herramientas/autor.py
for k, v in json.loads((RAIZ / "herramientas/fotos_v2.json").read_text(encoding="utf-8")).items():
    SEL[k] = tuple(v[:3])
    if len(v) > 3: PIE[k] = v[3]

VIEJOS = json.loads((DEST / "creditos.json").read_text(encoding="utf8")) if (DEST / "creditos.json").exists() else {}
def foto(kv):
    k, (t, n, alt) = kv
    base = FOTOS / f"tema-{t}"
    c = json.loads((base / "creditos.json").read_text(encoding="utf8"))[n]
    if not c.get("autor") or not c.get("licencia"):
        raise SystemExit(f"{k}: crédito incompleto")
    orig, salidas = next((base / "fotos").glob(n + ".*")), [DEST / "img" / f"{k}-{w}.webp" for w in (1280, 640)]
    if all(s.exists() and s.stat().st_mtime > orig.stat().st_mtime for s in salidas) and VIEJOS.get(k, {}).get("url") == c["url_pagina"]:
        tam = Image.open(salidas[0]).size  # ya estaba convertida
    else:
        im = Image.open(orig).convert("RGB")
        for w, s in zip((1280, 640), salidas):
            a = im.copy(); a.thumbnail((w, w)); a.save(s, quality=74, method=5)
            if w == 1280: tam = a.size
    return k, {"alt": alt, "autor": html.unescape(c["autor"]).split("\n")[0].strip(), "licencia": c["licencia"].replace("Public domain", "dominio público"), "url": c["url_pagina"], "w": tam[0], "h": tam[1], **({"pie": PIE[k]} if k in PIE else {})}

with ThreadPoolExecutor(6) as p:
    print("\n".join(p.map(fuente, ("SourceSerif4-Semibold", "SourceSans3-Regular", "SourceSans3-It"))))
    creditos = dict(p.map(foto, SEL.items()))
# la foto de la Amazonía ya estaba en la versión 1, con su crédito
im = Image.open(RAIZ / "recursos/img/amazonia.jpg").convert("RGB")
for w in (1280, 640):
    a = im.copy(); a.thumbnail((w, w)); a.save(DEST / "img" / f"1.2-amazonia-{w}.webp", quality=74, method=5)
creditos["1.2-amazonia"] = {"alt": "Vista aérea de la selva amazónica atravesada por un río", "autor": "lubasi", "licencia": "CC BY-SA 2.0", "url": "https://commons.wikimedia.org/wiki/File:Aerial_view_of_the_Amazon_Rainforest.jpg", "w": min(1280, im.size[0]), "h": im.size[1]}
(DEST / "creditos.json").write_text(json.dumps(creditos, ensure_ascii=False, indent=1), encoding="utf8")

# ---- logo: el mismo PNG, solo sin el margen transparente
logo = Image.open(RAIZ / "logos/logo_planeta_simbolo.png").convert("RGBA")
logo = logo.crop(logo.getbbox()); print("logo sin margen:", logo.size)
for alto in (160, 800):
    a = logo.resize((round(logo.width * alto / logo.height), alto), Image.LANCZOS); a.save(DEST / "marca" / f"logo-{alto}.webp", quality=90, method=5); print(a.size)
tot = sum(f.stat().st_size for f in (DEST / "img").glob("*")) // 1024
print(f"{len(creditos)} fotos, {tot} KB en total")
