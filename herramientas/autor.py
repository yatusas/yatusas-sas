# Ayuda para escribir misiones y desafíos de la versión 2 con menos texto repetido. La fuente de verdad sigue siendo el JSON que genera.
import json, pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent
def nb(x):  # une el número con su unidad
    if isinstance(x, str): return re.sub(r"(\d) (°C|mm\b|%|m\b|km\b|t\b|kg\b|años\b)", "\\1\u00a0\\2", x)
    if isinstance(x, (list, tuple)): return [nb(v) for v in x]
    return {k: nb(v) for k, v in x.items()} if isinstance(x, dict) else x
def _ops(l): return [{"t": a, "ok": 1} if b == 1 else {"t": a, "por": b} for a, b in l]
def I(p, grupos, *items): return {"termino": "indica", "tipo": "clasifica", "pregunta": p, "grupos": grupos, "items": [{"t": t, "g": g, "por": por} for t, g, por in items]}
def M(p, expl, *ops): return {"termino": "indica", "tipo": "marca", "pregunta": p, "opciones": _ops(ops), "explicacion": expl}
def E(p, cadena, trampa, modelo): return {"termino": "explica", "tipo": "cadena", "pregunta": p, "cadena": cadena, "trampas": [{"t": trampa[0], "por": trampa[1]}], "modelo": modelo}
def V(p, favor, contra, bien, mal1, mal2, modelo): return {"termino": "evalua", "tipo": "balance", "pregunta": p, "favor": favor, "contra": contra, "veredictos": [{"t": bien, "ok": 1}, {"t": mal1[0], "por": mal1[1]}, {"t": mal2[0], "por": mal2[1]}], "modelo": modelo}
def IB(term, p, pauta, modelo): return {"termino": term, "pregunta": p, "pauta": [list(x) for x in pauta], "modelo": modelo}
def Q(p, bien, *mal, xp=20): return {"pregunta": p, "opciones": [{"t": bien[0], "ok": 1, "por": bien[1]}] + [{"t": t, "por": por} for t, por in mal], "xp": xp}
def ET(sit, xp, bien, *mal, escena=None, antes=None):
    d = {"situacion": sit, "xp": xp, "opciones": [{"t": bien[0], "ok": 1, "por": bien[1]}] + [{"t": t, "por": por} for t, por in mal]}
    if escena: d["escena"] = escena
    if antes: d["antes"] = antes
    return d
def ES(nombre, medidas, *dibujo, sola=False): return {"nombre": nombre, "medidas": medidas, "dibujo": list(dibujo), **({"sola": 1} if sola else {})}
def RO(titulo, pista, grupos, *items, escala=False): return {"titulo": titulo, "pista": pista, "grupos": grupos, **({"escala": True} if escala else {}), "items": [{"t": t, "g": g, "por": por, "pista": pi} for t, g, por, pi in items]}
def fotos(d, pies={}):  # clave -> (carpeta de tema, nombre, texto alternativo); las lee recursos_v2.py
    p = R / "herramientas/fotos_v2.json"; t = json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}
    for k, v in d.items():
        if v: t[k] = list(v) + ([pies[k]] if k in pies else [])
    p.write_text(json.dumps(t, ensure_ascii=False, indent=0), encoding="utf-8", newline="\n")
def _guarda(p, d): p.write_text(json.dumps(nb(d), ensure_ascii=False, indent=1), encoding="utf-8", newline="\n"); print("escrito", p.relative_to(R))
def mision(cod, lema, portada, caso, fotos, diagramas, retos, juego, ib, insignia):
    f = lambda n: n if re.match(r"\d\.\d-", n) else f"{cod}-{n}"
    _guarda(R / f"v2/misiones/{cod}.json", {"lema": lema, "portada": f(portada), "fotoCaso": [f(c) if c else None for c in caso], "fotos": {f"{cod}.{k}": f(v) for k, v in fotos.items()}, "diagramas": {f"{cod}.{k}": v for k, v in diagramas.items()}, "retos": {f"{cod}.{k}": v for k, v in retos.items()}, "juego": juego, "ib": ib, "insignia": {"nombre": insignia[0], "texto": insignia[1]}})
def desafio(n, titulo, portada, intro, escenas, cierre, insignia):
    assert len(escenas) == 8, len(escenas)
    _guarda(R / f"v2/desafios/{n}.json", {"titulo": titulo, "portada": portada, "intro": intro, "escenas": [{"de": a, "texto": b, "reto": c} for a, b, c in escenas], "cierre": cierre, "insignia": {"nombre": insignia[0], "texto": insignia[1]}})
