# Genera herramientas/_tabla_cobertura.md a partir de _cobertura.json, _capitulos.json y los reels.
import json, glob, os, re

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
H = os.path.join(RAIZ, "herramientas")
cob = json.load(open(os.path.join(H, "_cobertura.json"), encoding="utf-8"))
caps = json.load(open(os.path.join(H, "_capitulos.json"), encoding="utf-8"))

def reels(carpeta):
    m = {}
    for f in sorted(glob.glob(os.path.join(RAIZ, "reels", carpeta, "*.json"))):
        j = json.load(open(f, encoding="utf-8"))
        rid = os.path.splitext(os.path.basename(f))[0]
        for o in j.get("objetivos_guia", []):
            m.setdefault(o, set()).add(rid)
    return m

RNM, RNS = reels("NM"), reels("NS")
largos = sorted(os.path.basename(f).split("__")[0] for f in glob.glob(os.path.join(RAIZ, "guiones", "videos_largos", "*")))

def cortos(code):
    a, b = code.split(".")
    out = []
    for n in largos:
        tk = n.split("-")[3:]  # sin la fecha
        for i in range(len(tk) - 1):
            prev_num = i > 0 and tk[i - 1].isdigit()
            if tk[i] == a and tk[i + 1] == b and not prev_num:
                out.append(n); break
    return out

L = []
for code, d in cob.items():
    if code.startswith("NS."):
        continue
    nm = [o for o in d["obj"] if o["nivel"] == "NM"]
    ns = [o for o in d["obj"] if o["nivel"] == "NS"]
    nm_ids = [o["id"] for o in nm]
    r_nm = sorted(set().union(*[RNM.get(i, set()) for i in nm_ids]) if nm_ids else set())
    r_ns = sorted(set().union(*[RNS.get(i, set()) for i in [o["id"] for o in ns]]) if ns else set())
    falta_ns = [o for o in ns if o["id"] not in RNS]
    vids = cortos(code)
    L.append(f"### {code} {d['titulo']}\n")
    L.append(f"- **Separata:** `separatas/txt/{d['separata']}`")
    L.append(f"- **Objetivos NM de la guía:** {len(nm_ids)} ({nm_ids[0]}–{nm_ids[-1]}): todos tienen desarrollo en la separata (control automático por palabras clave).")
    if caps.get(code):
        L.append(f"- **Bloques de apuntes (subtítulos de la separata, según tu video largo):** "
                 + " · ".join(f"{a} {b}" for a, b in caps[code]))
    L.append(f"- **Guiones:** " + (f"reels NM {', '.join(r_nm)}; " if r_nm else "sin reel NM; ")
             + (f"videos {', '.join(vids)}" if vids else "sin video"))
    if ns:
        L.append(f"- **NS:** {len(ns)} objetivos. Con guion NS ({', '.join(r_ns) or '—'}): {len(ns) - len(falta_ns)}.")
        if falta_ns:
            L.append("  - **[PENDIENTE] sin material tuyo:** " + "; ".join(
                f"{o['id']} «{o['texto'][:75].rstrip()}…»" for o in falta_ns))
    else:
        L.append("- **NS:** la guía no tiene objetivos «Solo NS» en este subtema.")
    L.append("")

for code in ("NS.a", "NS.b", "NS.c"):
    d = cob[code]
    L.append(f"### Lente {code} {d['titulo']}\n")
    L.append(f"- **[PENDIENTE] todo:** {len(d['obj'])} objetivos en la guía; no hay separata, guion ni reel tuyo sobre esta lente.\n")

open(os.path.join(H, "_tabla_cobertura.md"), "w", encoding="utf-8").write("\n".join(L))
print("ok", len(L))
