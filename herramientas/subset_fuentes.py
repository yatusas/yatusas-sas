# Recorta las fuentes (Nunito y Baloo 2, licencia SIL OFL) a los caracteres que usa el sitio
# y las guarda como WOFF, mucho más livianas. Los TTF originales no se tocan.
# Uso: python -I -X utf8 herramientas/subset_fuentes.py
import pathlib
from fontTools import subset

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FUENTES = RAIZ / "recursos" / "fonts"

# caracteres usados en el contenido, los datos y la interfaz
usados = set()
for patron in ["contenido/**/*.md", "quiz/*.json", "flashcards/*.json", "datos/*.json", "plantilla/*.js", "build.mjs", "diagramas/*.svg"]:
    for p in RAIZ.glob(patron):
        usados.update(p.read_text(encoding="utf-8", errors="ignore"))

# base segura: ASCII imprimible, latín-1 y puntuación tipográfica común
base = set(chr(c) for c in range(0x20, 0x7F)) | set(chr(c) for c in range(0xA0, 0x100))
base |= set("‐‑‒–—―‘’‚“”„†•…‰′″‹›€™−×÷≈≤≥→←↑↓↔·°µμΣ₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻")
texto = "".join(sorted(c for c in (usados | base) if c.isprintable() or c == " "))

for ttf in sorted(FUENTES.glob("*.ttf")):
    opciones = subset.Options()
    opciones.flavor = "woff"
    opciones.layout_features = ["*"]
    opciones.name_IDs = ["*"]
    opciones.name_languages = ["*"]
    opciones.notdef_outline = True
    fuente = subset.load_font(str(ttf), opciones)
    s = subset.Subsetter(opciones)
    s.populate(text=texto)
    s.subset(fuente)
    destino = ttf.with_suffix(".woff")
    subset.save_font(fuente, str(destino), opciones)
    print(f"{ttf.name}: {ttf.stat().st_size // 1024} KB -> {destino.name}: {destino.stat().st_size // 1024} KB")
print(f"caracteres incluidos: {len(texto)}")
