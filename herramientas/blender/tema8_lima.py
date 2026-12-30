# Tema 8: Lima desde el aire. Avenida con parque y canchas de arcilla al centro, edificios hasta el horizonte y autos en marcha.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *
BR = ((.66, .76, .87), 260, 2100, .88, .92); CJ = np.array([(x, y, z) for z in (0, 1) for x, y in [(-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5)]], float); CQ = np.array([(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)])
def cajas(L):  # L: filas (x, y, z, ancho, fondo, alto, r, g, b) → vértices, caras y color
    L = np.asarray(L, float); v = L[:, None, :3] + CJ[None] * L[:, None, 3:6]; q = CQ[None] + (np.arange(len(L)) * 8)[:, None, None]; return v.reshape(-1, 3), q.reshape(-1, 4), np.repeat(L[:, 6:9], 8, 0)
# ---- fachadas: pisos y ventanas según la posición del muro; de lejos se funden en un tono medio
m, K = material("edificios"); g = K.n("ShaderNodeNewGeometry"); x, y, z = K.xyz(g.outputs["Position"]); nx, ny, nz = K.xyz(g.outputs["Normal"]); lado = K.m("GREATER_THAN", K.m("ABSOLUTE", nx), .5); u = K.m("ADD", K.m("MULTIPLY", y, lado), K.m("MULTIPLY", x, K.m("SUBTRACT", 1.0, lado))); c = K.n("ShaderNodeVertexColor", layer_name="Col").outputs[0]
az = g.outputs["Random Per Island"]; paso = K.m("ADD", 2.6, K.m("MULTIPLY", K.m("FRACT", K.m("MULTIPLY", az, 7.3)), 2.6)); pu = K.m("DIVIDE", u, paso); pz = K.m("DIVIDE", z, 3.1); fu, fz = K.m("FRACT", pu), K.m("FRACT", pz); corrida = K.m("GREATER_THAN", K.m("FRACT", K.m("MULTIPLY", az, 13.7)), .62)
hu = K.m("MAXIMUM", K.m("LESS_THAN", K.m("ABSOLUTE", K.m("SUBTRACT", fu, .5)), .33), corrida); hz = K.m("LESS_THAN", K.m("ABSOLUTE", K.m("SUBTRACT", fz, .56)), .27); roof = K.m("GREATER_THAN", nz, .5); vent = K.m("MULTIPLY", K.m("MULTIPLY", hu, hz), K.m("SUBTRACT", 1.0, roof))
wn = K.n("ShaderNodeTexWhiteNoise", noise_dimensions="3D"); K.une(K.vec(K.m("FLOOR", pu), K.m("FLOOR", pz), az), wn.inputs[0]); vid = K.mez(wn.outputs[0], (.035, .070, .105), (.20, .29, .36)); d = K.n("ShaderNodeCameraData").outputs["View Distance"]; nit = K.rango(d, 260, 900, 1.0, .42); vf = K.m("MULTIPLY", vent, nit)
franja = K.m("LESS_THAN", fz, .10); pared = K.mez(K.m("MULTIPLY", K.m("MULTIPLY", franja, K.m("SUBTRACT", 1.0, roof)), .28), c, (.10, .10, .11)); techo = K.mez(.62, c, K.mez(K.m("FRACT", K.m("MULTIPLY", az, 31.7)), (.24, .22, .20), (.50, .46, .42))); base = K.mez(roof, pared, techo); K.sale(con_bruma(K, K.principled(Base_Color=K.mez(vf, base, vid), Roughness=K.m("SUBTRACT", .9, K.m("MULTIPLY", vent, .72)), Specular_IOR_Level=K.m("ADD", .1, K.m("MULTIPLY", vent, .6))).outputs[0], *BR))
mc = mat_color("suelo", .95, .1, BR); md = mat_color("autos", .3, .6, BR)
# ---- trazado: corredor central libre (avenida + parque) y manzanas a los lados
IZ, DE = -34, 48; TONOS = np.array([(.74, .70, .62), (.82, .80, .76), (.60, .54, .46), (.68, .66, .64), (.52, .30, .22), (.78, .66, .50), (.46, .47, .49), (.70, .56, .44), (.86, .85, .82), (.40, .44, .50)]); E, V, T = [], [], []  # edificios, veredas, árboles
def manzana(x0, x1, y0, y1, borde):
    V.append(((x0 + x1) / 2, (y0 + y1) / 2, 0, x1 - x0, y1 - y0, .25, .42, .40, .38)); y = y0 + 2.5; lejos = y0 > 500
    while y < y1 - 9:
        f = min(rng.uniform(13, 24) * (1.5 if lejos else 1), y1 - 2.5 - y); xx = x0 + 2.5
        while xx < x1 - 8:
            a = min(rng.uniform(12, 24) * (1.5 if lejos else 1), x1 - 2.5 - xx); junto = borde and (xx < x0 + 26 if x0 > 0 else xx + a > x1 - 26); p = rng.random(); h = rng.uniform(26, 58) if (junto and p < .62) else rng.uniform(30, 66) if p < .075 else rng.uniform(17, 30) if p < .27 else rng.uniform(6, 16)
            if rng.random() < .035 and not junto: T.extend((xx + rng.uniform(1, a - 1), y + rng.uniform(1, f - 1), .2, rng.uniform(2, 3.6)) for _ in range(9))
            else:
                t = TONOS[rng.integers(0, len(TONOS))] * rng.uniform(.82, 1.08); cx, cy = xx + a / 2, y + f / 2; aa, ff = a - rng.uniform(0, 1.6), f - rng.uniform(0, 1.6); E.append((cx, cy, .2, aa, ff, h, *t))
                if y0 < 520:  # azoteas: cuarto de máquinas, tanque y pretil
                    E.append((cx + rng.uniform(-.2, .2) * a, cy + rng.uniform(-.2, .2) * f, h, a * .28, f * .3, rng.uniform(2.2, 4.2), *(t * .9)))
                    if rng.random() < .6: E.append((cx + rng.uniform(-.35, .35) * a, cy + rng.uniform(-.35, .35) * f, h, 2.2, 2.2, 2.6, .62, .64, .66))
                    if h > 24 and rng.random() < .5: E.append((cx, cy - ff / 2 - .5, 3.2, aa * .5, 1.1, h - 5, *(t * 1.08)))
            xx += a
        y += f
y = -40.0
while y < 2500:
    l = 74 if y < 900 else 120; w = 88 if y < 900 else 150; k = 0; lim = 180 + y * .62
    x = DE
    while x < lim + 60: manzana(x, x + w, y, y + l, x == DE); x += w + 11
    x = IZ
    while x > -lim - 60: manzana(x - w, x, y, y + l, x == IZ); x -= w + 11
    y += l + 11
E = [e for e in E if not (-92 < e[0] < -34 and 24 < e[1] < 112)]  # sitio para las torres principales
for cx, cy, a, f, h, t in [(-62, 48, 40, 17, 62, (.70, .73, .76)), (-52, 82, 26, 17, 70, (.80, .82, .84)), (-80, 88, 20, 18, 34, (.62, .32, .26))]: E += [(cx, cy, .2, a, f, h, *t), (cx, cy, h, a * .4, f * .5, 4, .55, .55, .56)] + [(cx - a / 2 + (i + .5) * a / 4, cy - f / 2 - .6, 4, a / 9, 1.3, h - 5, .88, .89, .90) for i in range(4)]
malla("edificios", *cajas(E), m, False); avisa(f"{len(E)} volumenes")
F = lambda x0, x1, y0, y1, z, c: ((x0 + x1) / 2, (y0 + y1) / 2, z - .05, x1 - x0, y1 - y0, .05, *c); L = [F(-2600, 2600, -260, 2700, 0, (.115, .115, .125)), F(-13.5, 24.5, -200, 1500, .22, (.36, .35, .33)), F(-12.5, 23.5, -200, 1500, .26, (.085, .22, .035)), F(-6.5, -4.3, -200, 1500, .30, (.55, .50, .42))]
for i in range(9):  # canchas de arcilla con líneas y borde verde
    a = 34 + i * 39; L += [F(1.5, 22, a - 1, a + 35.5, .30, (.055, .20, .16)), F(3.4, 20.1, a + 1, a + 33.5, .34, (.60, .20, .075))] + [F(6.2 + k, 6.35 + k + .1, a + 5, a + 29.5, .37, (.93, .91, .88)) for k in (0, 1.4, 9.6, 11)] + [F(6.2, 17.45, a + k, a + k + .22, .37, (.93, .91, .88)) for k in (5, 11, 23.5, 29.3)] + [F(5.4, 18.2, a + 17.1, a + 17.3, 1.1, (.88, .88, .88))]
for x0 in (-23.6, 34.0):  # rayas de los carriles
    for k in (0, 3.6): L += [F(x0 + k - .09, x0 + k + .09, yy, yy + 3.2, .03, (.80, .80, .78)) for yy in np.arange(-180, 620, 8)]
L += [F(-2, 1, -200, 30, .31, (.55, .50, .42)), F(-12, 23, 0, 2.6, .32, (.55, .50, .42))]; malla("suelo", *cajas(L + V), mc, False)
# ---- árboles: copas irregulares hechas de bolitas
la, lo = np.meshgrid(np.linspace(-pi / 2, pi / 2, 7), np.linspace(0, 2 * pi, 10, endpoint=False), indexing="ij"); bo = np.stack([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)], -1).reshape(-1, 3); bo *= (1 + .16 * rng.normal(size=len(bo)))[:, None]
for yy in np.arange(-120, 1300, 7.5): T += [(x + rng.uniform(-1, 1), yy + rng.uniform(-2, 2), .3, rng.uniform(2.0, 3.6)) for x in ((-10.5, -8.6, -1.2, 23) if yy > 30 else (-10.5, -2.5, 8, 23)) if rng.random() < .72] + [(x + rng.uniform(-.5, .5), yy, .2, rng.uniform(1.5, 2.5)) for x in (IZ + 1.2, DE - 1.2) if rng.random() < .5]
for _ in range(90): T.append((rng.uniform(-3, 22), rng.uniform(-60, 26), .3, rng.uniform(1.6, 3.4)))
T = np.array(T); n = len(T); P = np.repeat(T[:, :3], 5, 0); r = np.repeat(T[:, 3], 5); of = rng.normal(size=(n * 5, 3)) * [.55, .55, .32]; P = P + of * r[:, None]; P[:, 2] += r * 1.35; ax = rng.normal(size=(n * 5, 3)); v, q, c = dispersa(bo, caras(7, 10, True), P, ax, rng.normal(size=(n * 5, 3)), r * rng.uniform(.45, .72, n * 5), mezN(np.clip(np.repeat(rng.random(n), 5) * .7 + rng.random(n * 5) * .3, 0, 1), (.030, .095, .018), (.13, .26, .045))); malla("arboles", v, q, c, mc)
# ---- autos: cada carril repite su dibujo cada 60 m y avanza justo 60 m por bucle
CO = np.array([(.80, .80, .80), (.08, .08, .09), (.55, .56, .58), (.55, .05, .04), (.88, .87, .85), (.08, .16, .38), (.85, .62, .05)])
for i, (x, s) in enumerate([(-25.4, -1), (-21.8, -1), (-18.2, -1), (32.2, 1), (35.8, 1), (39.4, 1)]):
    L = []
    for off in [o + rng.uniform(-3, 3) for o in rng.choice([6, 20, 34, 48], rng.integers(2, 4), False)]:
        c = CO[rng.integers(0, len(CO))]; bus = rng.random() < .14; la_, al, an = (10.5, 2.9, 2.4) if bus else (4.3, .85, 1.8)
        for k in range(-5, 16): yy = off + 60 * k; L += [(x, yy, .35, an, la_, al, *c), (x, yy + (0 if bus else -.2 * s), .35 + al, an * .86, la_ * (.96 if bus else .5), .10 if bus else .62, *((.75, .75, .75) if bus else (.05, .06, .08)))]
    guia(malla(f"carril{i}", *cajas(L), md, False), "location", f"{60 * s}*T", 1)
im = nubes(1024); cielo(im, (.70, .82, .93), (.13, .36, .78), (1.0, .99, .97), (.78, .84, .90), (.54, .84), .38, .05, 1.0, .72); sol((50, 0, -58), 4.1, (1, .93, .82)); camara((6, -128, 74), (-2, 160, 34), 27, dx=9, dz=2.0, dy=3.0); render(768 / 1024, exposicion=.0)
