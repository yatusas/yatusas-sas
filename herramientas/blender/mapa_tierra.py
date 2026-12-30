# Prepara las texturas de la Tierra (tema 1): continentes reales de Natural Earth (dominio público) + colores y nubes propios.
# Uso: python mapa_tierra.py <ne_50m_admin_0_countries.geojson> <salida.npz>
import sys, json, numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates, gaussian_filter
W, H = 3072, 1536; rng = np.random.default_rng(1); G = [rng.normal(size=(32, 32, 32)) for _ in range(3)]
lo, la = np.meshgrid((np.arange(W) + .5) / W * 360 - 180, 90 - (np.arange(H) + .5) / H * 180); a, b = np.radians(lo), np.radians(la); P = np.stack([np.cos(b) * np.cos(a), np.cos(b) * np.sin(a), np.sin(b)])
def ruido(Q, f, o, s=0, rug=.55): return sum(map_coordinates(G[s], [c * f * 2**k + 11 * k + 3 * s for c in Q], order=1 if k > 3 else 3, mode="grid-wrap") * rug**k for k in range(o)) / 1.5
ss = lambda v, x, y: (lambda t: t * t * (3 - 2 * t))(np.clip((v - x) / (y - x), 0, 1)); mez = lambda t, x, y: np.asarray(x, float) * (1 - t[..., None]) + np.asarray(y, float) * t[..., None]
def pinta(sel):
    im = Image.new("L", (W * 2, H * 2)); d = ImageDraw.Draw(im); pt = lambda r: [((x + 180) / 360 * W * 2, (90 - y) / 180 * H * 2) for x, y in r]
    for f in json.load(open(sys.argv[1], encoding="utf8"))["features"]:
        g = f["geometry"]; n = f["properties"].get("ADMIN") or f["properties"].get("admin") or f["properties"].get("NAME") or ""
        if not sel(n): continue
        for pol in ([g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]):
            d.polygon(pt(pol[0]), fill=255, outline=255)
            for hueco in pol[1:]: d.polygon(pt(hueco), fill=0) if len(hueco) > 12 and n not in ("South Africa", "Italy") else None
    return np.asarray(im.resize((W, H), Image.LANCZOS), float) / 255
tierra = pinta(lambda n: True); hielo = pinta(lambda n: n in ("Antarctica", "Greenland")); print("tierra %.1f %% de la imagen" % (tierra.mean() * 100))
r1, r2 = ruido(P, 5, 6), ruido(P, 14, 5, 1); des = np.zeros_like(la)
for x, y, sx, sy, k in [(8, 23, 30, 9, 1.3), (46, 23, 12, 10, 1.2), (62, 31, 13, 6, .9), (84, 40, 14, 5, 1), (105, 43, 11, 4, .9), (19, -24, 7, 8, 1), (47, 6, 5, 6, .9), (130, -25, 16, 8, 1.2), (-71, -20, 3, 11, 1), (-68, -44, 4, 8, .8), (-111, 33, 9, 8, .9), (62, 44, 15, 5, .8), (25, 16, 22, 4, .6)]: des = np.maximum(des, k * np.exp(-((lo - x) / sx) ** 2 - ((la - y) / sy) ** 2))
sel = ss(np.exp(-(la / 11) ** 2) + r1 * .16, .35, .8); c = mez(ss(r1 + r2 * .4, -.5, .6), (.105, .15, .045), (.24, .22, .085)); c = mez(sel, c, (.030, .10, .022)); c = mez(ss(np.abs(la) + r1 * 5, 50, 62) * .8, c, (.085, .115, .055)); c = mez(ss(des + r1 * .18 + r2 * .06, .28, .62), c, mez(ss(r1 + r2 * .5, -.5, .6), (.52, .27, .13), (.74, .47, .26))); c = mez(ss(np.abs(la) + r1 * 4, 66, 74) * .8, c, (.55, .55, .53))
c = mez(np.clip(hielo + 0, 0, 1), c, mez(ss(r1, -.4, .5), (.80, .88, .96), (.97, .98, 1)))
costa = gaussian_filter(tierra, 6, mode=("nearest", "wrap")); mar = mez(ss(costa + r1 * .05, .04, .55) * .55, (.006, .035, .115), (.03, .20, .28)); mar = mez(ss(la + r1 * 5, 74, 82), mar, (.80, .88, .95)); mar = mez(ss(-la + r1 * 4, 66, 71), mar, (.72, .82, .90)); sup = mez(tierra, mar, c)
# nubes: ruido deformado (vetas y remolinos) con más cobertura en el ecuador y en los mares del sur y del norte
Q = P * np.array([1, 1, 1.6])[:, None, None]; w = np.stack([ruido(Q, 2.4, 4, s) for s in range(3)]); Q2 = Q + .20 * w; w2 = np.stack([ruido(Q2, 5.5, 4, s) for s in range(3)]); n = ruido(Q2 + .085 * w2, 4.2, 8, 0, .60)
cob = .10 + .34 * np.exp(-((la - 3) / 9) ** 2) + .44 * np.exp(-((la + 52) / 15) ** 2) + .36 * np.exp(-((la - 54) / 14) ** 2) - .42 * ss(des, .25, .8) - .10 * np.exp(-((np.abs(la) - 24) / 8) ** 2)
nub = ss(n + cob * 1.15, .28, 1.25) ** .85; nub = np.clip(nub * (1 + .55 * ruido(Q2, 34, 5, 1, .68)) - .05 * ruido(Q2, 60, 4, 2, .7) * ss(nub, .03, .3), 0, 1); relieve = r1 * .5 + r2 * .5
np.savez_compressed(sys.argv[2], sup=sup[::-1].astype(np.float32), mar=(1 - tierra)[::-1].astype(np.float32), nub=nub[::-1].astype(np.float32))
v = mez(nub, sup, (1, 1, 1)); Image.fromarray((np.clip(v, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)).resize((1536, 768)).save(sys.argv[2].replace(".npz", ".jpg"))
