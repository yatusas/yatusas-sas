# Tema 7: laguna del salar de Atacama al atardecer, con costras de sal, volcán al fondo y nubes encendidas que se reflejan.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *
def orilla(X, Y):  # positivo = tierra, negativo = agua
    cerca = (-13.5 - Y) / 4 + 1.5 * fbm(X * .22, Y * .22, 4) + .10 * np.abs(X) * .7; fondo = (Y - 21) / 6 + 1.7 * fbm(X * .10 + 5, Y * .16, 4); islas = fbm(X * .30 + 40, Y * .42 + 11, 4) * 2.4 - 1.12 - ss(Y, 4, -8) * .25; return np.maximum(np.maximum(cerca, fondo), islas)
def alt(X, Y):
    o = orilla(X, Y); t = ss(o, -.12, .22); costra = np.abs(fbm(X * 1.5, Y * 1.5, 5)) * .40 + np.abs(perlin(X * 5, Y * 5)) * .10 + np.abs(perlin(X * 11, Y * 11)) * .05; h = -.45 + t * (.50 + costra * (1 - .35 * ss(Y, 20, 60)))
    # cordillera lejana y volcán con su cono
    s = 5.0 * ss(Y, 170, 250) * (.7 + .5 * cresta(X * .016, Y * .016, 4)); r = np.hypot(X + 22, (Y - 262) * 1.1); d = 1 + .10 * fbm(X * .05, Y * .05, 4); con = 30 * np.clip(1 - r * d / 74, 0, 1) ** 1.35; r2 = np.hypot(X - 88, Y - 275); con2 = 15 * np.clip(1 - r2 * d / 80, 0, 1) ** 1.2
    return h + np.maximum(s, np.maximum(np.minimum(con, 27.5 + .5 * d), con2))
def col(X, Y, Z):
    r = .5 + .7 * fbm(X * 1.3, Y * 1.3, 4); c = mezN(ss(Z, .02, .42), (.17, .12, .10), mezN(ss(r, .25, .75), (.62, .50, .42), (.96, .90, .86))); c = mezN(ss(Y, 40, 110) * .75, c, (.50, .30, .17)); return mezN(ss(Z, 1.5, 6), c, mezN(ss(.5 + .8 * fbm(X * .09, Y * .09, 4), .3, .7), (.24, .11, .13), (.42, .20, .19)))
m = mat_color("suelo", .85, .25, ((.93, .50, .52), 90, 400, .50, .72)); im = nubes()
for a in [("cerca", -17, 17, -26, 0, 1000, 760), ("medio", -44, 44, 0, 46, 1100, 620), ("lejos", -190, 190, 46, 300, 1000, 560)]: rejilla(*a, alt, col, m)
avisa("relieve")
plano("agua", -200, 200, -40, 90, 0, mat_agua(im, (.006, .030, .055), (.010, .055, .10), -16, 14, .030, 1.2, .035, .9))
cielo(im, (1.0, .50, .24), (.030, .20, .58), (1.0, .43, .22), (.42, .17, .26), (.44, .68), .34, .045, 1.0, .85, ((.90, .40, .46), .03, .11, .26))
sol((76, 0, -62), 3.3, (1, .62, .38), .03); camara((0, -27, 3.7), (0, 40, 1.9), 32, dx=2.2, dz=.35); render(853 / 1280, exposicion=.05)
