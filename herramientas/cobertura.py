# Fase 0 · Inventario: cruza cada objetivo de la guía SAS con las separatas, reels y videos largos.
# Uso: python herramientas/cobertura.py  ->  herramientas/_cobertura.json
import json, re, unicodedata, glob, os

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GUIA = os.path.join(RAIZ, "guia", "guia_SAS_2026.txt")

def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    return "".join(c for c in s if unicodedata.category(c) != "Mn")

STOP = set(norm(w) for w in """porque pueden puede tienen tiene sobre entre desde hasta donde cuando como para
contra durante mediante través ejemplo ejemplos incluyen incluye incluir pueden diferentes distintos
importante importantes general generales también además otros otras mismo misma ellos ellas cuales
deberían debería deben debe estos estas aquellos manera forma través respecto acerca algunos algunas
alumnos alumnado sistemas ambientales sociedades""".split())

SUB = re.compile(r"^(\d)\.(\d) ([A-ZÁÉÍÓÚ].{3,})$")
OBJ = re.compile(r"^(\d\.\d\.\d+|NS\.[abc]\.\d+)\.? (.*)$")
LEN = re.compile(r"^NS\.([abc]) ([A-ZÁÉÍÓÚ].*)$")

def parse_guia():
    lineas = open(GUIA, encoding="utf-8").read().splitlines()
    subs, cur, ns, obj = {}, None, False, None
    for i, l in enumerate(lineas):
        if i < 1480:
            continue
        l = l.strip()
        m = SUB.match(l)
        if m and len(l) < 70:
            cur = f"{m.group(1)}.{m.group(2)}"; ns = False; obj = None
            subs.setdefault(cur, {"titulo": m.group(3), "obj": []})
            continue
        m = LEN.match(l)
        if m and len(l) < 40:
            cur = "NS." + m.group(1); ns = True; obj = None
            subs.setdefault(cur, {"titulo": m.group(2), "obj": []})
            continue
        if cur is None:
            continue
        if l == "Solo NS":  # «Solo NS: …» dentro de un objetivo NM es solo una nota
            ns = True; continue
        m = OBJ.match(l)
        if m and (m.group(1).startswith(cur + ".") or m.group(1).startswith(cur)):
            obj = {"id": m.group(1), "nivel": "NS" if ns else "NM", "texto": m.group(2)}
            subs[cur]["obj"].append(obj); continue
        if obj and l and len(obj["texto"]) < 260 and not l.startswith(("•", "Preguntas", "Pregunta")):
            obj["texto"] += " " + l
    return subs

def separatas():
    out = {}
    for f in glob.glob(os.path.join(RAIZ, "separatas", "txt", "*.txt")):
        n = os.path.basename(f).replace("_", " ")
        m = re.search(r"(\d)\.\s?(\d)", n)
        if m:
            code = f"{m.group(1)}.{m.group(2)}"
            out[code] = {"archivo": os.path.basename(f), "texto": norm(open(f, encoding="utf-8").read())}
    return out

def palabras(t):
    return [w for w in re.findall(r"[a-zñ]{6,}", norm(t)) if w not in STOP]

def score(obj, txt):
    ws = list(dict.fromkeys(palabras(obj)))[:14]
    if not ws:
        return 0.0, []
    hits = [w for w in ws if w[:-1] in txt]  # raíz tolerante a plural
    return len(hits) / len(ws), [w for w in ws if w not in hits]

def videos():
    cov = {}  # objetivo -> lista de recursos
    for f in glob.glob(os.path.join(RAIZ, "reels", "*", "*.json")):
        j = json.load(open(f, encoding="utf-8"))
        rid = os.path.splitext(os.path.basename(f))[0]
        for o in j.get("objetivos_guia", []):
            cov.setdefault(o, []).append(f"reel {rid}")
    for f in glob.glob(os.path.join(RAIZ, "guiones", "videos_largos", "*")):
        nombre = os.path.basename(f).split("__")[0]
        t = open(f, encoding="utf-8").read()
        for o in set(re.findall(r"\b([1-8]\.\d\.\d{1,2})\b", t)):
            cov.setdefault(o, []).append(f"video {nombre}")
    return cov

def main():
    g, s, v = parse_guia(), separatas(), videos()
    res = {}
    for code, d in g.items():
        sep = s.get(code)
        filas = []
        for o in d["obj"]:
            sc, falta = score(o["texto"], sep["texto"]) if sep else (0.0, [])
            filas.append({**o, "texto": o["texto"][:220], "score": round(sc, 2), "falta": falta[:6],
                          "videos": sorted(set(v.get(o["id"], [])))})
        res[code] = {"titulo": d["titulo"], "separata": sep["archivo"] if sep else None, "obj": filas}
    json.dump(res, open(os.path.join(RAIZ, "herramientas", "_cobertura.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    for code, d in res.items():
        nm = [o for o in d["obj"] if o["nivel"] == "NM"]; ns = [o for o in d["obj"] if o["nivel"] == "NS"]
        ok = lambda L, t: sum(1 for o in L if o["score"] >= t)
        print(f"{code:5} {d['titulo'][:45]:45} sep={'sí' if d['separata'] else 'NO'} "
              f"NM {ok(nm,.5)}/{len(nm)} (bajo:{[o['id'] for o in nm if o['score']<.5]}) "
              f"NS {ok(ns,.5)}/{len(ns)} vidNS={sum(1 for o in ns if o['videos'])}")

main()
