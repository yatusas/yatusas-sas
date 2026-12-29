# Baja la miniatura oficial de cada video de videos.csv (canal @yatusas) y la guarda en v2/recursos/img/v/<id>.webp
# Uso: python -I -X utf8 herramientas/miniaturas.py   (solo baja las que faltan; al agregar videos nuevos, correrlo otra vez)
import csv, io, json, re, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parent.parent
SAL = R / "v2" / "recursos" / "img" / "v"; SAL.mkdir(parents=True, exist_ok=True)

def baja(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=15) as r:
            im = Image.open(io.BytesIO(r.read())); im.load(); return im.convert("RGB")
    except Exception:
        return None

def uno(f):
    vid = re.search(r"([\w-]{11})(?:\?.*)?$", f["enlace"].strip()).group(1); corto = f["tipo"] == "corto"; d = SAL / f"{vid}.webp"
    if d.exists(): return vid, "ya estaba", Image.open(d).size
    for n in (["oardefault", "oar2", "maxresdefault", "hqdefault"] if corto else ["maxresdefault", "sddefault", "hqdefault"]):
        im = baja(f"https://i.ytimg.com/vi/{vid}/{n}.jpg")
        if im is None or im.width <= 120: continue
        if not corto and im.width * 3 == im.height * 4:  # las de 4:3 traen franjas negras arriba y abajo
            h = im.width * 9 // 16; im = im.crop((0, (im.height - h) // 2, im.width, (im.height + h) // 2))
        im.thumbnail((360, 640) if corto and im.height > im.width else (960, 540), Image.LANCZOS); im.save(d, "WEBP", quality=80, method=6); return vid, n, im.size
    return vid, "SIN MINIATURA", None

L = list(csv.DictReader(open(R / "videos.csv", encoding="utf-8-sig")))
with ThreadPoolExecutor(8) as ex: res = list(ex.map(uno, L))
c = {}
for f, (v, n, t) in zip(L, res): c.setdefault((f["tipo"], n, t), []).append(v)
for k, v in c.items(): print(*k, len(v))
print("peso total:", sum(x.stat().st_size for x in SAL.glob("*.webp")) // 1024, "KB")
