# Tema 6: el borde azul de la atmósfera sobre un mar de nubes, con la Luna. El suelo avanza un mosaico entero de nubes por bucle.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *
PER, CELDAS = 24.0, 8  # las nubes se repiten cada 24 unidades hacia el fondo
def alt(X, Y):
    u, v = X / PER * CELDAS, Y / PER * CELDAS; p = lambda e, k: perlin(u * e + 9 * k, v * e, 256, int(CELDAS * e))
    masa = ss(p(.25, 1) + p(.5, 2) * .6 + p(1, 3) * .35 + .16, -.30, .50); bola = sum(np.abs(p(.5 * 2**k, k + 4)) * 2.3 * .56**k for k in range(6)) / 1.9
    return masa * (.25 + 2.1 * bola) + p(1, 8) * .12 - X * X / 1300
def col(X, Y, Z): z = Z + X * X / 1300; return mezN(ss(z, .10, 1.25), (.20, .42, .72), (.98, .985, 1.0))
m, K = material("nubes"); c = K.n("ShaderNodeVertexColor", layer_name="Col").outputs[0]; b = K.principled(Base_Color=c, Roughness=1.0, Specular_IOR_Level=0.0, Emission_Color=K.mez(.45, c, (.45, .66, 1.0)), Emission_Strength=.30); K.sale(con_bruma(K, b.outputs[0], (.66, .84, 1.0), 40, 190, .92, 1.0))
for o in [rejilla("nubes1", -34, 34, -6, 86, 1000, 1350, alt, col, m), rejilla("nubes2", -190, 190, 86, 286, 1500, 800, alt, col, m)]: guia(o, "location", f"-{PER}*T", 1)
avisa("nubes")
W = bpy.data.worlds.new("espacio"); S.world = W; W.use_nodes = True; W.cycles.sampling_method = "NONE"; K = Nodos(W.node_tree); x, y, z = K.xyz(K.n("ShaderNodeTexCoord").outputs["Generated"]); z = K.m("ADD", z, K.m("MULTIPLY", K.m("MULTIPLY", x, x), .20))
c = K.mez(K.rango(z, -.01, .045), (.76, .91, 1.0), (.10, .42, .96)); c = K.mez(K.rango(z, .03, .14), c, (.016, .10, .44)); c = K.mez(K.rango(z, .10, .29), c, (.0015, .004, .016)); fo = K.n("ShaderNodeBackground"); K.une(c, fo.inputs[0]); fo.inputs[1].default_value = 1.0; K.une(fo.outputs[0], K.n("ShaderNodeOutputWorld").inputs[0])
# Luna con manchas y relieve, iluminada de costado
la, lo = np.meshgrid(np.linspace(-pi / 2, pi / 2, 180), np.linspace(0, 2 * pi, 360, endpoint=False), indexing="ij"); L = np.stack([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)], -1); d = fbm(L[..., 0] * 1.7 + 3, L[..., 2] * 1.7 + L[..., 1], 6); L *= (1 + .010 * d)[..., None]
lu = malla("luna", L, caras(180, 360, True), mezN(ss(d, -.30, .25), (.40, .41, .45), (.86, .85, .82)), mat_color("luna", 1.0, 0.0)); lu.scale = (13,) * 3; lu.location = (-52, 330, 88)
st = rng.normal(size=(900, 3)); st[:, 1] = np.abs(st[:, 1]) + .4; st /= np.linalg.norm(st, axis=1, keepdims=True); st = st[st[:, 2] > .24]; me, K = material("estrella"); e = K.n("ShaderNodeEmission"); e.inputs[1].default_value = 1.2; K.sale(e.outputs[0])
v, q, c = dispersa([(-1, 0, 0), (0, -1, 0), (1, 0, 0), (0, 1, 0)], [(0, 1, 2, 3)], st * 900, np.cross(st, [0, 0, 1.0]), -st, rng.uniform(.25, .75, len(st)), np.ones((len(st), 3))); malla("estrellas", v, q, None, me)
sol((58, 0, 66), 2.6, (1, .95, .88)); camara((0, -4, 6.0), (0, 90, 12.0), 30, dx=.9, dz=.35); render(850 / 1280, exposicion=-.05, contraste="None")
