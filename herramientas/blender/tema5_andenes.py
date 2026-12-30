# Tema 5: andenes de Tipón con muros de piedra, pasto, canal de agua que baja y cerros verdes; pasan sombras de nubes.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *
H, NM = 1.25, 7; Y0 = [-12.5, -5.5, 2.5, 10, 17, 23.5, 29.5]; XC = 5.2  # alto y número de muros; dónde baja el canal
def linea(n, x): return Y0[n] - .16 * x + 1.5 * np.sin(x * .075 + n * .9) + .8 * ss(x, 6, 7.2) * (1 if n % 2 else -.6)
def alt(X, Y):
    h = sum(H * ss(Y - linea(n, X) - .16, 0, .12) for n in range(NM)) - H * 1.0; plano = .05 * fbm(X * .5, Y * .5, 3) + .025 * fbm(X * 3, Y * 3, 3)
    t = ss(Y - linea(NM - 1, X), 3, 26); cerro = 20 * ss(Y, 32, 90) * (.62 + .30 * fbm(X * .018 + 3, Y * .02, 5)) + 21 * np.exp(-((X + 12) / 34) ** 2 - ((Y - 92) / 26) ** 2) + 13 * np.exp(-((X - 52) / 30) ** 2 - ((Y - 84) / 30) ** 2) + 15 * np.exp(-((X + 70) / 32) ** 2 - ((Y - 74) / 30) ** 2)
    q = np.abs(fbm(X * .05, Y * .05, 6)) * 7 + cresta(X * .07, Y * .07, 5) * 1.6; return h + plano + t * (cerro * .80 + q * ss(Y, 38, 66) + .4 * fbm(X * .3, Y * .3, 4)) - .28 * np.exp(-((X - XC) / .34) ** 4) * (1 - t)
def col(X, Y, Z):
    r = .5 + .7 * fbm(X * .45, Y * .45, 5); r2 = .5 + .7 * fbm(X * 4, Y * 4, 3); r3 = .5 + .75 * fbm(X * .06 + 8, Y * .06, 5); c = mezN(ss(.55 * r + .45 * r2, .25, .75), (.055, .17, .018), (.24, .42, .055)); cerro = ss(Y, 34, 48); nz = pendiente(X, Y, Z)
    monte = mezN(ss(r3, .35, .7), (.060, .115, .028), (.26, .235, .085)); monte = mezN(ss(.55 * r2 + .45 * r, .62, .85) * .6, monte, (.030, .060, .016)); monte = mezN(ss(.66 - nz + r3 * .12, .06, .34) * .8, monte, (.23, .15, .10)); c = mezN(cerro, c, monte); return mezN(np.exp(-((X - XC) / .62) ** 6) * (1 - cerro) * .9, c, mezN(r2, (.16, .13, .11), (.40, .34, .29)))
im = nubes(1024); m, K = material("suelo"); P = K.n("ShaderNodeNewGeometry").outputs["Position"]; x, y, z = K.xyz(P); f = K.tiempo("T"); so = lambda d: K.lee(im, K.m("ADD", K.m("MULTIPLY", x, .0052), K.tiempo(f"0.10*(T-{d})")), K.m("MULTIPLY", y, .0065)); s1 = K.m("ADD", K.m("MULTIPLY", so(0), K.m("SUBTRACT", 1.0, f)), K.m("MULTIPLY", so(1), f)); luz = K.rango(s1, .66, .50, .42, 1.0)
c = K.mez(1.0, K.n("ShaderNodeVertexColor", layer_name="Col").outputs[0], K.vec(luz, luz, luz), "MULTIPLY"); b = K.principled(Base_Color=c, Roughness=.95, Specular_IOR_Level=.10); K.sale(con_bruma(K, b.outputs[0], (.62, .76, .90), 60, 210, .34))
rejilla("andenes", -54, 54, -24, 46, 1700, 1200, alt, col, m); rejilla("cerros", -130, 130, 46, 135, 1200, 560, alt, col, m); avisa("relieve")
# muros: hiladas de piedras de ancho irregular, abultadas, con juntas oscuras
xs = np.linspace(-54, 54, 2300); nz = 46
for n in range(NM):
    base = H * (n - 1) - .25; zz = np.linspace(0, H + .33, nz); X, D = np.meshgrid(xs, zz); hil = .235 + .05 * np.sin(n); u = X / .43 + .35 * fbm(X * .6, D * 0 + n, 3) * 2; fila = D / hil + .22 * fbm(X * .9, D * .9 + n * 5, 3); k = np.floor(fila); u = u + k * .37 + G[(k.astype(int) * 7 + n) % 256, 3] * .5; j = np.floor(u); fx, fy = u - j, fila - k
    az = G[(j.astype(int) * 13 + n) % 256, (k.astype(int) * 29) % 256] / (2 * pi); az2 = G[(j.astype(int) * 5) % 256, (k.astype(int) * 11 + n) % 256] / (2 * pi); junta_ = ss(np.minimum(np.minimum(fx, 1 - fx) * 1.8, np.minimum(fy, 1 - fy)), .02, .20); bulto = junta_ * (.10 + .08 * az) + .02 * fbm(X * 6, D * 6, 3)
    Yw = linea(n, X) - bulto + .06 * D; C = mezN(az, (.17, .125, .10), (.46, .37, .30)); C = mezN(ss(az2, .72, .9) * .7, C, (.42, .24, .17)); C = mezN(ss(.5 + .8 * fbm(X * 2.2, D * 2.2 + n, 4), .62, .85) * .45, C, (.20, .25, .09)); C = C * (.24 + .76 * junta_)[..., None]
    malla(f"muro{n}", np.stack([X, Yw, base + D], -1), caras(nz, len(xs))[:, ::-1], C, m)
avisa("muros")
# agua del canal: tramos planos y pequeñas caídas; la textura baja un mosaico entero por bucle
ma, K = material("canal"); x, y, z = K.xyz(K.n("ShaderNodeNewGeometry").outputs["Position"]); e = K.lee(im, K.m("MULTIPLY", x, .9), K.m("ADD", K.m("ADD", K.m("MULTIPLY", z, .10), K.m("MULTIPLY", y, .06)), K.tiempo("T"))); K.sale(K.principled(Base_Color=K.mez(K.rango(e, .40, .68), (.10, .30, .38), (.95, .98, 1.0)), Roughness=.12, Specular_IOR_Level=.8).outputs[0])
for n in range(NM):
    y1, a = float(linea(n, np.array(XC))), H * (n - 1); y2 = float(linea(n + 1, np.array(XC))) if n < NM - 1 else y1 + 5; zt = a + H - .13
    v = [(XC - .30, y1 - .34, a - .05), (XC + .30, y1 - .34, a - .05), (XC + .27, y1 - .28, zt - .22), (XC - .27, y1 - .28, zt - .22), (XC + .27, y1 - .10, zt), (XC - .27, y1 - .10, zt), (XC + .29, y2 - .2, zt + .01), (XC - .29, y2 - .2, zt + .01)]; malla(f"agua{n}", v, [(0, 1, 2, 3), (3, 2, 4, 5), (5, 4, 6, 7)], None, ma)
# matas de ichu que se mecen y pasto corto en los bordes
hoja = [(0, -.5, 0), (0, .5, 0), (.55, .32, .10), (.55, -.32, .10), (1, 0, .34)]; hq = [(0, 1, 2, 3), (3, 2, 4, 4)]; mh = mat_color("hojas", .8, .2)
nb = 34000; X = rng.uniform(-30, 30, nb); Y = np.empty(nb); n_ = rng.integers(0, NM, nb)
for n in range(NM): s = n_ == n; Y[s] = linea(n, X[s]) + .16 + np.abs(rng.normal(0, .38, s.sum())) + .05
near = rng.random(nb) < .35; Y[near] = rng.uniform(-19, -6, near.sum()); an = rng.uniform(0, 2 * pi, nb); U = np.stack([np.cos(an) * .55, np.sin(an) * .55, np.ones(nb)], -1); P3 = np.stack([X, Y, alt(X[None], Y[None])[0] - .02], -1); bv = np.array(hoja) * [1, .16, 1]; v, q, c = dispersa(bv, [(0, 1, 2, 3)], P3, U, np.stack([np.sin(an), -np.cos(an), 0 * an], -1), rng.uniform(.12, .30, nb), mezN(rng.random(nb), (.07, .20, .02), (.34, .46, .09))); malla("pasto", v, q, c, mh)
for i in range(46):
    k = 150; an = rng.uniform(0, 2 * pi, k); ab = rng.uniform(.1, .75, k); U = np.stack([np.cos(an) * ab, np.sin(an) * ab, np.ones(k)], -1); v, q, c = dispersa(np.array(hoja)[:, :] * [1, .045, 1], [(0, 1, 2, 3)], np.stack([np.cos(an) * .06, np.sin(an) * .06, 0 * an], -1), U, np.stack([np.sin(an), -np.cos(an), 0 * an], -1), rng.uniform(.5, .95, k), mezN(rng.random(k), (.30, .24, .07), (.66, .56, .24)))
    n = rng.integers(0, 4); xx = rng.uniform(-17, 17); xx += 1.6 if abs(xx - XC) < 1 else 0; yy = float(linea(n, np.array(xx))) + rng.uniform(.4, 1.3); o = malla(f"ichu{i}", v, q, c, mh); o.location = (xx, yy, float(alt(np.array([[xx]]), np.array([[yy]]))[0, 0]) - .03); o.scale = (rng.uniform(.7, 1.25),) * 3; f = rng.random(); guia(o, "rotation_euler", f"0.09*sin(2*pi*(2*T+{f:.2f}))", 1); guia(o, "rotation_euler", f"0.05*sin(2*pi*(T+{f:.2f}))", 0)
cielo(im, (.66, .82, .95), (.10, .32, .74), cubre=(.47, .72), vel=.06); sol((52, 0, 48), 3.9, (1, .93, .80)); camara((-4, -31, 9.6), (2, 20, 4.9), 34, dx=2.6, dz=.4); render(680 / 1024, exposicion=-.05)
