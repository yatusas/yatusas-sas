# Extrae los capítulos (= subtítulos de la separata) de cada video largo «tema-X-Y-completo».
import re, glob, os, json

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = {}
for f in sorted(glob.glob(os.path.join(RAIZ, "guiones", "videos_largos", "*tema-*completo__guion.py"))):
    t = open(f, encoding="utf-8").read()
    m = re.search(r'"objetivos":\s*\[(.*?)\n\s*\]', t, re.S)
    caps = re.findall(r'\("([^"]+)",\s*"([^"]+)"', m.group(1)) if m else []
    c = ".".join(re.search(r"tema-(\d)-(\d)", f).groups())
    out[c] = caps
    print(c, len(caps), " | ".join(f"{a} {b}" for a, b in caps)[:300])
json.dump(out, open(os.path.join(RAIZ, "herramientas", "_capitulos.json"), "w", encoding="utf-8"),
          ensure_ascii=False, indent=1)
