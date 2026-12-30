# Tema 3: colibrí cola de espátula (macho) posado en una rama: respira, gira la cabeza y balancea sus dos espátulas.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *
mate = mat_color("mate", .75, .25); iri, K = material("iridiscente"); K.sale(K.principled(Base_Color=K.n("ShaderNodeVertexColor", layer_name="Col").outputs[0], Metallic=.72, Roughness=.30, Specular_IOR_Level=.6).outputs[0]); negro = mat_color("negro", .22, .7); un = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)
TUR, TUR2, VIO, VIO2, VER, NEG, BLA, GRI = [(.0, .62, .60), (.02, .80, .36), (.22, .03, .86), (.55, .08, .95), (.10, .26, .07), (.012, .012, .016), (.86, .83, .77), (.42, .38, .34)]
vac = lambda n, p=None: (lambda o: (S.collection.objects.link(o), setattr(o, "parent", p), o)[2])(bpy.data.objects.new(n, None)); todo = vac("todo"); ave = vac("ave", todo); cab = vac("cabeza", ave)
# pluma corta redondeada, algo curva
pv = [(0, -.16, 0), (0, .16, 0), (.45, .34, .05), (.45, 0, .09), (.45, -.34, .05), (.82, .25, .03), (.82, 0, .07), (.82, -.25, .03), (1.02, 0, .01)]; pq = [(0, 3, 4), (0, 1, 3), (1, 2, 3), (4, 3, 7), (3, 6, 7), (3, 2, 5), (3, 5, 6), (7, 6, 8), (6, 5, 8)]
def plumas(nombre, P, Nn, baja, esc, col, irid, padre, alza=.16):
    U = un(baja - (baja * Nn).sum(-1, keepdims=True) * Nn) + alza * Nn + rng.normal(0, .045, P.shape)
    for s, mt, k in [(irid, iri, "i"), (~irid, mate, "m")]:
        if s.any(): v, q, c = dispersa(pv, pq, P[s], U[s], Nn[s], np.broadcast_to(esc, len(P))[s], np.clip(col[s] * rng.uniform(.90, 1.08, (s.sum(), 1)), 0, 1)); malla(nombre + k, v, q, c, mt, True, padre)
# ---- cuerpo
ZP = [-.66, -.52, -.38, -.2, 0, .15, .28, .40, .50]; RP = [.045, .115, .185, .25, .285, .275, .235, .185, .165]; rad = lambda z: np.interp(z, ZP, RP)
def cuerpo(z, th): r = rad(z); return np.stack([r * np.sin(th), -r * np.cos(th) * .96 - .03 * np.exp(-((z - .05) / .2) ** 2), z], -1), un(np.stack([np.sin(th), -np.cos(th), -np.gradient(RP, ZP)[np.clip(np.searchsorted(ZP, z), 0, 8)] * .8], -1))
def tono(z, th):
    a = np.abs(np.angle(np.exp(1j * th))); j = rng.normal(0, .05, z.shape); c = mezN(ss(a + j, 1.45, 1.85), mezN(ss(rng.random(z.shape), .25, .95), BLA, GRI), VER); vien = ss(.33 + .10 * ss(z, -.1, .2) - a + j, -.02, .06) * ss(z, -.50, -.40); c = mezN(vien, c, NEG); gor = ss(z + j * .5 - .13 - .20 * (a / 1.15) ** 2, -.02, .03) * (a < 1.25); c = mezN(gor, c, mezN(ss(z + j, .12, .34), TUR2, TUR)); return c, (gor > .5) | (a > 1.7)
z = np.linspace(-.66, .5, 60); Z, TH = np.meshgrid(z, np.linspace(-pi, pi, 72, endpoint=False), indexing="ij"); p, _ = cuerpo(Z, TH); c, _ = tono(Z, TH); malla("cuerpo", p * [.95, .95, 1], caras(60, 72, True), c * .7, mate, True, ave)
n = 17000; z = rng.uniform(-.60, .50, n); z = z[rng.random(n) < (.25 + rad(z) / .3)]; n = len(z); th = rng.uniform(-pi, pi, n); p, nn = cuerpo(z, th); c, i = tono(z, th); plumas("pl", p, nn, np.array([[0, 0, -1.0]]), rng.uniform(.044, .062, n) * (.80 + .55 * (z < 0)), c, i, ave)
# plumón blanco de los flancos y muslos
n = 520; th = rng.choice([-1, 1], n) * rng.uniform(.45, 1.2, n); z = rng.uniform(-.56, -.34, n); p, nn = cuerpo(z, th); plumas("plumon", p, nn, np.array([[0, -.1, -1.0]]), rng.uniform(.09, .14, n), np.tile([(.92, .90, .86)], (n, 1)), np.zeros(n, bool), ave, .34)
# ---- cabeza: mira a un lado; pico largo y fino
CE = np.array([0, -.035, .60]); R0 = .190; cab.location = CE; F = un(np.array([.86, -.50, .10])); L_ = un(np.cross([0, 0, 1.0], F)); A_ = np.cross(F, L_)
n = 9000; d = un(rng.normal(size=(n, 3))); f, l, a = d @ F, d @ L_, d @ A_; j = rng.normal(0, .04, n); forma = lambda f, a: R0 * (1 + .16 * np.clip(f, 0, 1) ** 2 + .05 * np.clip(-f, 0, 1)); P = d * forma(f, a)[:, None]
cor = (a + j > .30 - .10 * f) & (f > -.80); gar = (a + j < -.02 + .10 * f) & (f > -.35); c = np.where(cor[:, None], mezN(ss(f + a, .2, 1.3), VIO, VIO2), np.where(gar[:, None], mezN(ss(a, -.9, -.1), TUR2, TUR), np.array(VER))); puente = (f > .80) & ~gar & ~cor; c[puente] = NEG
ojos = [un(F * .56 + L_ * s * .80 + A_ * .13) for s in (1, -1)]; blanco = np.zeros(n, bool)
for s in (1, -1): b = un(F * .16 + L_ * s * .96 + A_ * .12); blanco |= (d @ b) > .985
c[blanco] = (.95, .94, .92); dir_ = -F * .9 + np.where(cor, .35, -.55)[:, None] * A_; libre = np.min([1 - d @ o for o in ojos], 0) > .030
la, lo = np.meshgrid(np.linspace(-pi / 2, pi / 2, 30), np.linspace(0, 2 * pi, 48, endpoint=False), indexing="ij"); D = np.stack([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)], -1); malla("craneo", D * forma(D @ F, 0)[..., None] * .97, caras(30, 48, True), np.where(((D @ A_) > .28)[..., None], np.array(VIO) * .5, np.array([.015, .07, .06])), mate, True, cab)
plumas("cb", P[libre], d[libre], dir_[libre], (np.where(cor, .046, .034) * rng.uniform(.85, 1.15, n))[libre], c[libre], (cor | gar | (~blanco & ~puente))[libre], cab, .13)
k = 420; d2 = un(A_ + rng.normal(0, .42, (k, 3))); d2 = d2[(d2 @ A_) > .62]; plumas("cresta", d2 * R0 * .98, d2, np.tile(-F * .7 + A_ * .75, (len(d2), 1)), rng.uniform(.075, .105, len(d2)), mezN(rng.random(len(d2)), VIO, VIO2), np.ones(len(d2), bool), cab, .45)
for o in ojos: malla("ojo", D * .040 + o * forma(o @ F, 0) * .985, caras(30, 48, True), np.tile([(.010, .007, .006)], (30 * 48, 1)), negro, True, cab)
t = np.linspace(0, 1, 26); w = F * (.16 + .50 * t[:, None]) + A_ * (.012 + .055 * t[:, None] ** 2 - .02 * t[:, None]); v, q = tubo(w, .0235 * (1 - t) ** .55 + .0055, 12); malla("pico", v, q, np.tile([(.018, .016, .016)], (v.shape[0] * 12, 1)), negro, True, cab)
# ---- alas plegadas, cola corta y espátulas
def hoja(w, ancho, lado, comba=.25):  # lámina con nervio que sigue la línea w
    w = np.asarray(w, float); lado = un(np.asarray(lado, float)); tg = un(np.gradient(w, axis=0)); nr = np.cross(tg, lado); return np.stack([w - lado * ancho[:, None] + nr * ancho[:, None] * -comba, w, w + lado * ancho[:, None] - nr * ancho[:, None] * comba], 1), caras(len(w), 3)
for s in (1, -1):
    L = []
    for k in range(10):
        t = np.linspace(0, 1, 20); lar = .60 + .42 * k / 9; a0 = np.array([s * (.292 - .004 * k), -.105 + .030 * k, .27 - .020 * k]); fin = np.array([s * (.155 - .010 * k), .06 + .018 * k, .27 - lar]); w = a0 + (fin - a0) * t[:, None] + np.sin(t * pi)[:, None] * np.array([s * .070, -.012, 0]); an = .052 * np.sin(np.clip(t * .93 + .07, 0, 1) * pi) ** .45; v, q = hoja(w, an, [s * .30, -1, .05]); L.append((v, q, np.tile(np.array([.085, .070, .075]) * rng.uniform(.8, 1.35), (60, 1)) * np.tile([[1.25], [.55], [1.0]], (20, 1))))
    n = 520; u, vv = rng.random(n), rng.random(n); p = np.stack([s * (.300 - .035 * u + .02 * np.sin(vv * 3)), -.115 + .24 * vv, .33 - .30 * u], -1); al = malla(f"ala{s}", *junta(L), mate, True, ave); guia(al, "rotation_euler", f"{s}*0.012*sin(2*pi*(3*T+.2))", 1); plumas(f"cob{s}", p, un(np.stack([np.full(n, s * 1.0), -.7 + 1.0 * vv, .25 - .1 * u], -1)), np.array([[0, 0, -1.0]]), .075, mezN(rng.random(n), (.07, .22, .06), (.16, .30, .08)), np.ones(n, bool), ave, .08)
t = np.linspace(0, 1, 40)
for s in (1, -1):  # dos plumas rectas al centro
    w = np.stack([s * (.018 + .035 * t), .05 + 0 * t, -.55 - (1.02 if s > 0 else .93) * t], -1); v, q = hoja(w, .020 * np.sin(np.clip(t * .9 + .1, 0, 1) * pi) ** .4, [1, 0, 0]); c = malla(f"recta{s}", v, q, np.tile([(.10, .075, .06), (.05, .04, .04), (.14, .11, .09)], (40, 1)), mate, True, ave); guia(c, "rotation_euler", f"0.016*sin(2*pi*(T+{.1 if s > 0 else .35}))", 1)
B = lambda a, b, c, d, t: ((1 - t) ** 3)[:, None] * a + (3 * t * (1 - t) ** 2)[:, None] * b + (3 * t * t * (1 - t))[:, None] * c + (t ** 3)[:, None] * d
for s, fin, baj in [(1, (1.04, -.10, -1.02), 1.62), (-1, (-1.12, -.06, -.80), 1.52)]:
    P0 = np.array([0, .04, -.52]); piv = vac(f"giro{s}", ave); piv.location = P0; w = B(np.zeros(3), np.array([s * .02, 0, -.50]), np.array([s * .62, -.03, -baj + .35]), np.array(fin) - P0, t); v, q = tubo(w, .0085 - .0035 * t, 6); malla(f"hilo{s}", v, q, np.tile([(.05, .035, .05)], (240, 1)), mate, True, piv)
    tg = un(w[-1] - w[-3]); ld = un(np.cross(tg, [0, 1.0, 0])); r_, an = np.meshgrid(np.linspace(0, 1, 14), np.linspace(0, 2 * pi, 56, endpoint=False), indexing="ij"); borde = 1 + .035 * np.sin(an * 9) + .02 * np.sin(an * 23); ce = w[-1] + tg * .125; esp = vac(f"esp{s}", piv); esp.location = w[-1]
    q3 = tg * .125 + (r_ * borde * np.cos(an) * .150)[..., None] * tg + (r_ * borde * np.sin(an) * .128)[..., None] * ld + (.030 * r_ ** 2 * np.sin(2 * an) - .03 * r_ ** 2)[..., None] * np.array([0, 1.0, 0]); estr = .5 + .5 * np.sin(np.abs(np.sin(an)) * r_ * 60); malla(f"disco{s}", q3, caras(14, 56, True), mezN(ss(r_, .2, 1), (.045, .02, .10), (.16, .07, .36)) * (.75 + .5 * estr)[..., None], iri, True, esp)
    guia(piv, "rotation_euler", f"{s}*(0.055*sin(2*pi*(T+{.0 if s > 0 else .18}))+0.018*sin(2*pi*(3*T)))", 1); guia(piv, "rotation_euler", f"0.05*sin(2*pi*(2*T+{.3 if s > 0 else .6}))", 0); guia(esp, "rotation_euler", f"0.30*sin(2*pi*(2*T+{.1 if s > 0 else .4}))", 1); guia(esp, "rotation_euler", f"0.42*sin(2*pi*(3*T+{.2 if s > 0 else .5}))", 2)
# ---- rama con nudos y corteza, y las patas
nr, nl = 900, 40; x = np.linspace(-3.4, 3.4, nr); ej = np.stack([x, -.175 + .05 * np.sin(x * 1.3), -.435 - .15 * x - .035 * x * x * (x > 0) + .035 * np.sin(x * 2.7) + .018 * np.sin(x * 7)], -1); ej[:, 2] += .435 + np.interp(0, x, ej[:, 2]) * -1 - .435 + (-.435 - 0) * 1; rr = .058 * (1 + .10 * np.sin(x * 5)) + .020 * np.exp(-((x - 1.45) / .06) ** 2) + .018 * np.exp(-((x + 1.1) / .07) ** 2) + .016 * np.exp(-((x + 2.2) / .06) ** 2) + .006 * x * (x > 0); v, q = tubo(ej, rr, nl); an = np.linspace(0, 2 * pi, nl, endpoint=False); X, AN = np.meshgrid(x, an, indexing="ij"); co = fbm(X * 3.2, np.cos(AN) * 2.6 + 9, 5) * .5 + fbm(X * 3.2 + 40, np.sin(AN) * 2.6, 5) * .5; v = ej[:, None] + (v - ej[:, None]) * (1 + .26 * co - .10 * ss(np.abs(fbm(X * 1.4, AN * 3.2, 3)), .12, 0))[..., None]; malla("rama", v, q, mezN(ss(co, -.35, .4), (.050, .032, .026), (.34, .245, .19)), mate, True, todo)
yr = float(np.interp(0, x, ej[:, 1])); zr = float(np.interp(0, x, ej[:, 2])); L = []
for s in (1, -1):
    for k in (-1, 0, 1): g = np.linspace(-.5, 2.5, 12); w = np.stack([np.full(12, s * .085 + k * .026) + .006 * g, yr - np.sin(g) * .070, zr + np.cos(g) * .074 - .002], -1); a_, b_ = tubo(w, .0125 * (1 - .35 * np.linspace(0, 1, 12)), 7); L.append((a_, b_, (.10, .075, .07)))
malla("patas", *junta(L), mate, True, todo)
# ---- fondo desenfocado: tronco y claros de bosque
W_, H_ = 900, 600; X, Y = np.meshgrid(np.linspace(-6, 6, W_), np.linspace(-4, 4, H_)); f1, f2 = .5 + .8 * fbm(X * .28 + 3, Y * .28, 2), .5 + .8 * fbm(X * .22 + 30, Y * .30 + 9, 2); c = mezN(ss(f1, .2, .8), (.88, .84, .74), (.60, .70, .42)); c = mezN(ss(f2, .5, .95) * .7, c, (.80, .62, .55)); bt = X - 1.75 + .10 * Y - .1 * np.sin(Y * .8); c = mezN(ss(1.15 - np.abs(bt), -.45, .55) * .92, c, mezN(ss(.5 + .7 * fbm(X * .9, Y * .35, 2), .2, .8), (.135, .085, .070), (.34, .235, .19)))
for _ in range(46): a, b, r = rng.uniform(-6, 6), rng.uniform(-4, 4), rng.uniform(.14, .42); g = ss(r - np.hypot(X - a, Y - b), -.05, .06) * rng.uniform(.05, .20) * (np.abs(a - 1.75) > 1.1); c = mezN(g, c, (1.0, .98, .86))
fo, K = material("fondo"); x_, y_, z_ = K.xyz(K.n("ShaderNodeTexCoord").outputs["Object"]); e = K.n("ShaderNodeEmission"); K.une(K.imagen(textura("bosque", c), K.m("ADD", K.m("DIVIDE", x_, 12), .5), K.m("ADD", K.m("DIVIDE", z_, 8), .5), "EXTEND"), e.inputs[0]); e.inputs[1].default_value = .92; K.sale(e.outputs[0]); o = malla("fondo", [(-6, 0, -4), (6, 0, -4), (6, 0, 4), (-6, 0, 4)], [(0, 1, 2, 3)], None, fo); o.location = (0, 5, -.3); o.visible_shadow = False
W = bpy.data.worlds.new("luz"); S.world = W; W.use_nodes = True; W.cycles.sampling_method = "NONE"; K = Nodos(W.node_tree); z = K.xyz(K.n("ShaderNodeTexCoord").outputs["Generated"])[2]; b = K.n("ShaderNodeBackground"); K.une(K.mez(K.rango(z, -.5, .8), (.36, .38, .22), (1.0, .98, .92)), b.inputs[0]); b.inputs[1].default_value = .85; K.une(b.outputs[0], K.n("ShaderNodeOutputWorld").inputs[0])
# ---- movimiento: respira, gira la cabeza y la rama se mece
guia(ave, "scale", "1+0.010*sin(2*pi*4*T)", 0); guia(ave, "scale", "1+0.016*sin(2*pi*4*T)", 1); guia(cab, "rotation_euler", "0.30*sin(2*pi*T)+0.10*sin(2*pi*3*T)", 2); guia(cab, "rotation_euler", "0.07*sin(2*pi*(2*T+.2))", 1); guia(todo, "rotation_euler", "0.012*sin(2*pi*(T+.3))", 1); guia(todo, "location", "0.012*sin(2*pi*(2*T))", 2)
sol((48, 0, -36), 2.7, (1, .95, .86), .12); camara((.0, -7.0, -.10), (.0, 0, -.31), 64, dx=.42, dz=.05); render(853 / 1280, exposicion=-.02)
