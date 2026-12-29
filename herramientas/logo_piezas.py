# Contorno exacto de cada letra del logo (Segoe UI negrita y negra), en su posición. Lo llama logo_piezas.mjs
import json, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.misc.transform import Transform
import math
F = {700: TTFont(r"C:\Windows\Fonts\segoeuib.ttf"), 900: TTFont(r"C:\Windows\Fonts\seguibl.ttf")}
out = []
for t in json.load(open(sys.argv[1], encoding="utf-8")):
    f = F[t["peso"]]; gs = f.getGlyphSet(); cm = f.getBestCmap(); e = t["cuerpo"] / f["head"].unitsPerEm; ds = []
    for ch, x, y, rot in t["letras"]:
        if not ch.strip(): continue
        pen = SVGPathPen(gs, ntos=lambda v: ("%.2f" % v).rstrip("0").rstrip("."))
        gs[cm[ord(ch)]].draw(TransformPen(pen, Transform().translate(x, y).rotate(math.radians(rot)).scale(e, -e)))
        ds.append(pen.getCommands())
    out.append({"d": ds, "color": t["color"], "texto": t["texto"]})
print(json.dumps(out))
