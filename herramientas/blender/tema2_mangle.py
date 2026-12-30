# Tema 2: mangle rojo con raíces zancudas sobre el agua; las copas se mecen y el agua las refleja.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *
mc = mat_color("madera", .9, .15); mh, K = material("hoja"); c = K.n("ShaderNodeVertexColor", layer_name="Col").outputs[0]; b = K.principled(Base_Color=c, Roughness=.42, Specular_IOR_Level=.45); tr = K.n("ShaderNodeBsdfTranslucent"); K.une(K.mez(.35, c, (.55, .75, .05)), tr.inputs[0]); mx = K.n("ShaderNodeMixShader"); mx.inputs[0].default_value = .32; K.une(b.outputs[0], mx.inputs[1]); K.une(tr.outputs[0], mx.inputs[2]); K.sale(mx.outputs[0])
mo = mat_color("oscuro", 1.0, 0.0)
# hoja ovalada, doblada por el nervio
hv = [(0, 0, 0), (.32, .21, .05), (.72, .20, .05), (1, 0, -.03), (.72, -.20, .05), (.32, -.21, .05), (.5, 0, -.01)]; hq = [(0, 6, 2, 1), (6, 3, 2, 2), (0, 5, 4, 6), (6, 4, 3, 3)]; hq = [(0, 6, 1), (6, 2, 1), (6, 3, 2), (0, 5, 6), (6, 5, 4), (6, 4, 3)]
def raiz(p0, az, alc, r, gen):  # arco que sale del tronco, se abre y entra al agua
    t = np.linspace(0, 1, 15); d = np.array([np.cos(az), np.sin(az)]); s = alc * (t ** .85); z = p0[2] * (1 - t ** gen.uniform(1.9, 2.7)) - .55 * t; w = np.stack([p0[0] + d[0] * s - d[1] * .10 * np.sin(t * pi * gen.uniform(.6, 1.8)) * alc, p0[1] + d[1] * s + d[0] * .10 * np.sin(t * pi * gen.uniform(.6, 1.8)) * alc, z], -1)
    v, q = tubo(w, r * (1.05 - .35 * t) * (1 + .10 * np.sin(t * 40 + az)), 7); tono = mezN(gen.uniform(0, 1), (.25, .17, .115), (.47, .37, .28)); col = np.repeat(mezN(ss(z, .12, .42), np.array(tono) * .30, tono), 7, 0); return w, (v, q, col)
def arbol(semilla, ancho, alto, base, nr, nb, hojas):
    gen = np.random.default_rng(semilla); L = []; cen = []
    for i in range(nr):
        rr = gen.uniform(0, 1) ** .6; a0 = gen.uniform(0, 2 * pi); p0 = np.array([np.cos(a0) * rr * ancho * .52, np.sin(a0) * rr * ancho * .38, gen.uniform(.9, base + .55)]); az = a0 + gen.normal(0, .5); w, t = raiz(p0, az, gen.uniform(.5, 1.75) * (.6 + .5 * p0[2]), gen.uniform(.026, .062), gen); L.append(t)
        if gen.random() < .55: k = gen.integers(4, 9); L.append(raiz(w[k], az + gen.choice([-1, 1]) * gen.uniform(.5, 1.0), gen.uniform(.3, .8), gen.uniform(.022, .038), gen)[1])
    for i in range(int(nr * .32)):  # troncos y ramas que suben a la copa
        a0 = gen.uniform(0, 2 * pi); rr = gen.uniform(0, 1); p = np.array([np.cos(a0) * rr * ancho * .5, np.sin(a0) * rr * ancho * .35, gen.uniform(.35, .9)]); t = np.linspace(0, 1, 12)[:, None]; fin = np.array([p[0] * 1.7 + gen.normal(0, .3), p[1] * 1.6, base + alto * gen.uniform(.35, .8)]); w = p + (fin - p) * t + np.sin(t * pi) * np.array([gen.normal(0, .25), gen.normal(0, .2), 0]); v, q = tubo(w, .075 * (1.1 - .7 * t[:, 0]), 7); L.append((v, q, mezN(gen.random(), (.20, .14, .10), (.40, .31, .24))))
    v, q, c = junta(L); R = (v, q, c); B = []
    for i in range(nb):  # masas de hojas repartidas en una cúpula
        a0 = i * 2.39996; h = (i + .5) / nb; rr = math.sqrt(1 - h ** 1.7) * gen.uniform(.72, 1.0); ce = np.array([np.cos(a0) * rr * ancho, np.sin(a0) * rr * ancho * .72, base + .12 + h * alto * .82]); ra = ancho * .30 * gen.uniform(.8, 1.15); nro = hojas // nb // 8
        n = gen.normal(size=(nro, 3)); n[:, 2] = n[:, 2] * .85 + .20; n /= np.linalg.norm(n, axis=1, keepdims=True); pt = n * ra * np.array([1, 1, .78]) * gen.uniform(.72, 1.06, (nro, 1)); dirr = n + np.array([0, 0, .55]) + gen.normal(0, .25, (nro, 3)); dirr /= np.linalg.norm(dirr, axis=1, keepdims=True)
        P, U, N_, C = [], [], [], []; e1 = np.cross(dirr, [0.31, .2, .93]); e1 /= np.linalg.norm(e1, axis=1, keepdims=True); e2 = np.cross(dirr, e1); tono = gen.random(nro); viejo = gen.random((nro, 8)) < .013
        for k in range(8): g = k * 2 * pi / 8 * 2.6 + gen.uniform(0, 6.28, nro); ab = gen.uniform(.55, 1.25, nro)[:, None]; u = dirr + ab * (np.cos(g)[:, None] * e1 + np.sin(g)[:, None] * e2); P.append(pt); U.append(u); N_.append(dirr + .15 * gen.normal(size=(nro, 3))); cc = mezN(np.clip(tono + gen.normal(0, .18, nro), 0, 1), (.060, .175, .012), (.30, .46, .035)); cc = mezN(viejo[:, k], cc, (.80, .46, .03)); C.append(cc * (.55 + .45 * ss(pt[:, 2], -ra * .8, ra * .5))[:, None])
        P, U, N_, C = map(np.concatenate, (P, U, N_, C)); v, q, c = dispersa(hv, hq, P, U, N_, gen.uniform(.135, .215, len(P)), C); la, lo = np.meshgrid(np.linspace(-pi / 2, pi / 2, 10), np.linspace(0, 2 * pi, 16, endpoint=False), indexing="ij"); B.append((ce, (v, q, c), np.stack([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la) * .75], -1) * ra * .70))
    return R, B
def planta(nombre, A, copias, mece=.022):
    (v, q, c), B = A; mr = malla(nombre, v, q, c, mc).data; objs = []
    for i, (ce, h, bola) in enumerate(B): objs.append((ce, malla(f"{nombre}h{i}", *h, mh, suave=False).data, malla(f"{nombre}o{i}", bola, caras(10, 16, True), np.tile([(.010, .030, .006)], (160, 1)), mo).data))
    for o in [o for o in bpy.data.objects if o.name.startswith(nombre)]: bpy.data.objects.remove(o)
    for j, (x, y, giro, esc) in enumerate(copias):
        e = bpy.data.objects.new(f"{nombre}_{j}", None); S.collection.objects.link(e); e.location = (x, y, 0); e.rotation_euler[2] = giro; e.scale = (esc,) * 3; pon(f"{nombre}r{j}", mr, None, e)
        for i, (ce, mh_, mo_) in enumerate(objs):
            f = (i * .37 + j * .21) % 1; o = pon(f"{nombre}c{j}_{i}", mh_, None, e); pon(f"{nombre}n{j}_{i}", mo_, None, o); guia(o, "location", f"{ce[0]:.3f}+{mece}*sin(2*pi*(T+{f:.2f}))+{mece * .4:.4f}*sin(2*pi*(3*T+{f:.2f}))", 0); o.location[1] = ce[1]; guia(o, "location", f"{ce[2]:.3f}+{mece * .6:.4f}*sin(2*pi*(2*T+{f:.2f}))", 2); guia(o, "rotation_euler", f"0.030*sin(2*pi*(T+{f:.2f}))", 1); guia(o, "rotation_euler", f"0.022*sin(2*pi*(2*T+{f:.2f}))", 0)
planta("mangle", arbol(5, 2.75, 3.3, 1.35, 92, 34, 62000), [(-.1, 0, 0, 1)]); avisa("mangle")
planta("vecino", arbol(8, 2.6, 3.6, 1.45, 60, 22, 26000), [(5.9, 3.0, .7, 1.12), (-7.6, 7.5, 2.4, 1.0), (3.4, 9.5, 4.0, 1.05), (10.5, 8.0, 1.8, 1.25), (-13, 13, .3, 1.2), (-4.0, 15.5, 5.2, 1.0), (16, 15, 3, 1.3)], .015); avisa("vecinos")
# fondo: playa de piedras claras y franja de manglar lejano
def alt(X, Y): t = ss(Y - 11.5 - 1.2 * fbm(X * .12, Y * .1, 3), 0, 5); return -.6 + t * 1.15 + t * (np.abs(perlin(X * 1.6, Y * 1.6)) * .34 + np.abs(perlin(X * 3.7, Y * 3.7)) * .14) + .02 * Y * t
def col(X, Y, Z): r = .5 + .8 * fbm(X * 1.6, Y * 1.6, 4); return mezN(ss(Z, -.02, .25), (.18, .15, .11), mezN(ss(r, .2, .8), (.44, .40, .34), (.84, .80, .72)))
rejilla("playa", -40, 40, 8, 34, 900, 320, alt, col, mc)
n = 26000; X = rng.uniform(-48, 48, n); h = rng.random(n); al = 4.2 + 2.0 * fbm(X[None] * .11, X[None] * 0, 4)[0]; Yb = 36 + rng.uniform(-1.5, 1.5, n); nn = rng.normal(size=(n, 3)); nn[:, 1] = -np.abs(nn[:, 1]) - .3; nn[:, 2] += .5; nn /= np.linalg.norm(nn, axis=1, keepdims=True); U = rng.normal(size=(n, 3)); v, q, c = dispersa(np.array(hv) * [1, 1.5, 1], hq, np.stack([X, Yb, .4 + h * al], -1), U, nn, rng.uniform(.5, .95, n), mezN(np.clip(h * .7 + rng.random(n) * .4, 0, 1), (.045, .11, .02), (.20, .33, .06))); malla("lejos", v, q, c, mh, suave=False)
im = nubes(1024); plano("agua", -60, 60, -16, 20, 0, mat_agua(im, (.030, .135, .115), (.045, .19, .18), -9, 9, .030, 2.4, .07, .75))
cielo(im, (.74, .87, .97), (.16, .42, .82), cubre=(.48, .72), vel=.05, fuerza=1.05); sol((44, 0, -34), 4.3, (1, .94, .82), .03); camara((-.3, -10.8, 1.75), (.15, 0, 2.15), 34, dx=.75, dz=.12); render(851 / 1280, exposicion=.05, transp=2)
