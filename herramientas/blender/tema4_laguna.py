# Escena 3D de la portada del tema 4 (laguna de altura con nevados), en bucle sin corte.
# Uso: blender -b --factory-startup -P tema4_laguna.py -- <carpeta de salida> [cuadros "1" | "1-120"] [ancho] [muestras]
import bpy, sys, math, numpy as np
from mathutils import Vector
A = sys.argv[sys.argv.index("--") + 1:]; SAL = A[0]; CUA = A[1] if len(A) > 1 else "1"; ANCHO = int(A[2]) if len(A) > 2 else 1280; MUE = int(A[3]) if len(A) > 3 else 32
N, FPS = 120, 24
import time; T0 = time.time()
def avisa(m): print(f"[{time.time() - T0:.1f} s] {m}", flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; rng = np.random.default_rng(4)

# ---- ruido de Perlin con numpy para el relieve
G = rng.uniform(0, 2 * np.pi, (256, 256))
def perlin(x, y, per=256):  # per: cada cuántas celdas se repite (para texturas que empalman)
    xi, yi = np.floor(x).astype(int), np.floor(y).astype(int); xf, yf = x - xi, y - yi
    f = lambda t: t * t * t * (t * (t * 6 - 15) + 10)
    def g(i, j): a = G[(xi + i) % per % 256, (yi + j) % per % 256]; return np.cos(a) * (xf - i) + np.sin(a) * (yf - j)
    u, v = f(xf), f(yf); return (g(0, 0) * (1 - u) + g(1, 0) * u) * (1 - v) + (g(0, 1) * (1 - u) + g(1, 1) * u) * v
def fbm(x, y, o=5): return sum(perlin(x * 2**k + 17 * k, y * 2**k + 31 * k) / 2**k for k in range(o))
def cresta(x, y, o=6): return sum((1 - np.abs(perlin(x * 2**k + 7 * k, y * 2**k + 13 * k)) * 2.2) / 2**k for k in range(o)) / 1.9

def altura(x, y):
    orilla = np.clip((y - 34 - 3 * fbm(x * .03, y * .03, 3)) / 14, 0, 1)
    h = -1.2 + 1.9 * orilla * orilla * (3 - 2 * orilla)
    cerca = np.clip((-8.2 - y + 3.2 * fbm(x * .16, y * .16, 4) - .16 * x) / 7, 0, 1); h += cerca * 1.62
    # lomas pardas a los lados
    for cx, cy, a, b, H in [(-78, 74, 46, 20, 15), (-40, 84, 30, 16, 6), (84, 78, 44, 18, 11)]:
        h += H * np.exp(-((x - cx) / a) ** 2 - ((y - cy) / b) ** 2) * (1 + .16 * fbm(x * .05, y * .05, 4))
    # nevados al fondo
    R = cresta(x * .034, y * .034); d = fbm(x * .05 + 9, y * .05 + 4, 4) * 5
    for cx, cy, w, H in [(-17, 128, 46, 37), (3, 136, 34, 26), (24, 130, 36, 30), (70, 142, 40, 27), (-88, 138, 60, 28), (-56, 142, 40, 22)]:
        r = np.hypot((x - cx + d) * .92, (y - cy + d) * 1.25) / w; h += np.clip(1 - r, 0, 1) ** 1.25 * H * (.52 + .55 * R)
    return h + .10 * fbm(x * .5, y * .5, 4) * np.clip(h * 4, 0, 1)

def ss(v, a, b): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def color(X, Y, Z):  # colores precalculados por punto: sal, pasto pardo, roca y nieve según altura y pendiente
    gy, gx = np.gradient(Z, Y[:, 0], X[0]); nz = 1 / np.sqrt(1 + gx * gx + gy * gy); r1, r2, r3 = (.5 + .75 * fbm(X * e, Y * e, o) for e, o in [(.35, 5), (.09, 5), (1.9, 4)])
    mez = lambda t, a, b: a * (1 - t[..., None]) + np.asarray(b, float) * t[..., None]
    c = mez(ss(r2, .3, .7), np.array([.24, .095, .030]), (.46, .235, .070)); c = mez(ss(r1, .45, .85), c, (.56, .35, .115)); fondo = ss(Y, 96, 112)
    roca = mez(ss(r1, .25, .75), np.array([.055, .050, .070]), (.19, .135, .125)); c = mez(ss(Z + r2 * 7, 8, 16) * fondo, c, roca)
    c = mez(ss(Z + r1 * 8 + r3 * 3, 15.5, 21) * ss(nz + r3 * .16, .47, .66) * fondo, c, (.92, .95, 1.0))
    c = mez(1 - ss(Z + r1 * .5, .75, 1.35), c, mez(ss(.6 * r3 + .4 * (.5 + .8 * fbm(X * 7, Y * 7, 3)), .25, .8), np.array([.52, .42, .31]), (.88, .83, .74))); return mez((1 - ss(Z, .02, .26)) * .6, c, (.16, .15, .12))

def malla(nombre, x0, x1, y0, y1, nx, ny):
    X, Y = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(y0, y1, ny)); Z = altura(X, Y); v = np.stack([X, Y, Z], -1).reshape(-1, 3).astype(np.float32)
    i = np.arange((ny - 1) * nx).reshape(ny - 1, nx)[:, :-1].ravel(); q = np.stack([i, i + 1, i + nx + 1, i + nx], 1).astype(np.int32)
    m = bpy.data.meshes.new(nombre); m.vertices.add(len(v)); m.vertices.foreach_set("co", v.ravel()); m.loops.add(q.size); m.loops.foreach_set("vertex_index", q.ravel()); m.polygons.add(len(q)); m.polygons.foreach_set("loop_start", np.arange(0, q.size, 4, dtype=np.int32)); m.update(); m.color_attributes.new("Col", "FLOAT_COLOR", "POINT").data.foreach_set("color", np.dstack([color(X, Y, Z), np.ones_like(Z)]).astype(np.float32).ravel())
    m.polygons.foreach_set("use_smooth", np.ones(len(q), bool)); o = bpy.data.objects.new(nombre, m); S.collection.objects.link(o); return o

avisa("relieve listo")
# ---- ayudas para armar materiales
class Nodos:
    def __init__(s, arbol): s.t = arbol; s.t.nodes.clear()
    def n(s, tipo, **k):
        e = s.t.nodes.new(tipo)
        for a, b in k.items(): setattr(e, a, b)
        return e
    def une(s, a, b): s.t.links.new(a, b)
    def m(s, op, a, b=0.0, c=None):
        e = s.n("ShaderNodeMath", operation=op)
        for i, x in enumerate([a, b] + ([c] if c is not None else [])):
            if isinstance(x, (int, float)): e.inputs[i].default_value = x
            else: s.une(x, e.inputs[i])
        return e.outputs[0]
    def rango(s, v, a, b, c=0.0, d=1.0):
        e = s.n("ShaderNodeMapRange", interpolation_type="SMOOTHSTEP"); s.une(v, e.inputs[0])
        for i, x in enumerate([a, b, c, d]): e.inputs[i + 1].default_value = x
        return e.outputs[0]
    def mez(s, f, a, b, tipo="MIX"):
        e = s.n("ShaderNodeMix", data_type="RGBA", blend_type=tipo)
        for k, x in [(0, f), (6, a), (7, b)]:
            if isinstance(x, tuple): e.inputs[k].default_value = (*x, 1)
            elif isinstance(x, (int, float)): e.inputs[k].default_value = x
            else: s.une(x, e.inputs[k])
        return e.outputs[2]
    def ruido(s, vec, esc, det=4, w=None, rug=.55):
        e = s.n("ShaderNodeTexNoise", noise_dimensions="4D" if w is not None else "3D"); e.inputs["Scale"].default_value = esc; e.inputs["Detail"].default_value = det; e.inputs["Roughness"].default_value = rug
        if vec is not None: s.une(vec, e.inputs["Vector"])
        if w is not None and not isinstance(w, (int, float)): s.une(w, e.inputs["W"])
        return e.outputs[0]
    def tiempo(s, expresion):  # valor que cambia con el cuadro
        e = s.n("ShaderNodeValue"); e.outputs[0].driver_add("default_value").driver.expression = expresion.replace("T", f"(frame-1)/{N}"); return e.outputs[0]
    def xyz(s, v): e = s.n("ShaderNodeSeparateXYZ"); s.une(v, e.inputs[0]); return e.outputs
    def vec(s, *c):
        e = s.n("ShaderNodeCombineXYZ")
        for i, x in enumerate(c):
            if isinstance(x, (int, float)): e.inputs[i].default_value = x
            else: s.une(x, e.inputs[i])
        return e.outputs[0]
BRUMA = (.60, .74, .86)

# ---- suelo: sal en la orilla, pasto pardo, roca y nieve según altura y pendiente
mt = bpy.data.materials.new("suelo"); mt.use_nodes = True; K = Nodos(mt.node_tree); geo = K.n("ShaderNodeNewGeometry"); P, Nn = geo.outputs["Position"], geo.outputs["Normal"]; x, y, z = K.xyz(P); nz = K.xyz(Nn)[2]
c = K.n("ShaderNodeVertexColor", layer_name="Col").outputs[0]
b = K.n("ShaderNodeBsdfPrincipled"); K.une(c, b.inputs["Base Color"]); b.inputs["Roughness"].default_value = .92; b.inputs["Specular IOR Level"].default_value = .15
em = K.n("ShaderNodeEmission"); em.inputs[0].default_value = (*BRUMA, 1); em.inputs[1].default_value = .8; ms = K.n("ShaderNodeMixShader"); cam_d = K.n("ShaderNodeCameraData").outputs["View Distance"]; K.une(K.m("MULTIPLY", K.rango(cam_d, 60, 240), .30), ms.inputs[0]); K.une(b.outputs[0], ms.inputs[1]); K.une(em.outputs[0], ms.inputs[2]); K.une(ms.outputs[0], K.n("ShaderNodeOutputMaterial").inputs[0])
for a in [("cerca", -24, 24, -31, -5, 640, 420), ("lejos", -135, 135, 26, 160, 1300, 640)]: malla(*a).data.materials.append(mt); avisa(a[0])

# ---- textura de nubes precalculada, que empalma por los cuatro lados
TI, PX = 12, 2048; u, v = np.meshgrid(np.arange(PX) / PX * TI, np.arange(PX) / PX * TI); den_n = sum(perlin(u * 2**k, v * 2**k, TI * 2**k) * .62**k for k in range(5)) * .62 + .5 + .30 * perlin(u / 2, v / 2, TI // 2)
im = bpy.data.images.new("nubes", PX, PX, float_buffer=True); im.colorspace_settings.name = "Non-Color"; im.pixels.foreach_set(np.dstack([den_n] * 3 + [np.ones_like(den_n)]).astype(np.float32).ravel()); im.update()
def lee(K, u, v): e = K.n("ShaderNodeTexImage", image=im, extension="REPEAT"); K.une(K.vec(u, v, 0.0), e.inputs[0]); return K.xyz(e.outputs[0])[0]

# ---- agua: ondas que se repiten (el ruido 4D da una vuelta completa en el bucle)
ma = bpy.data.materials.new("agua"); ma.use_nodes = True; K = Nodos(ma.node_tree); P = K.n("ShaderNodeNewGeometry").outputs["Position"]; x, y, z = K.xyz(P); T1 = K.tiempo("T")  # dos juegos de ondas que cruzan un mosaico entero por bucle, en sentidos contrarios
ml = lambda a, k: K.m("MULTIPLY", a, k)
on = lee(K, K.m("ADD", ml(x, .085), T1), ml(y, .26)); fino = lee(K, K.m("SUBTRACT", ml(x, .31), T1), K.m("ADD", ml(y, .83), T1))
bm = K.n("ShaderNodeBump"); bm.inputs["Distance"].default_value = .045; K.une(K.rango(lee(K, K.m("MULTIPLY", x, .008), K.m("MULTIPLY", y, .022)), .40, .62, .03, .26), bm.inputs["Strength"]); K.une(K.m("ADD", on, K.m("MULTIPLY", fino, .35)), bm.inputs["Height"])
b = K.n("ShaderNodeBsdfPrincipled"); K.une(K.mez(K.rango(y, -16, 8), (.20, .46, .42), (.004, .085, .14)), b.inputs["Base Color"]); b.inputs["Roughness"].default_value = .06; b.inputs["IOR"].default_value = 1.33; b.inputs["Specular IOR Level"].default_value = .75; K.une(bm.outputs[0], b.inputs["Normal"]); K.une(b.outputs[0], K.n("ShaderNodeOutputMaterial").inputs[0])
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 10, 0)); ag = bpy.context.object; ag.scale = (320, 84, 1); ag.data.materials.append(ma)

# ---- cielo con nubes que avanzan: dos copias que se relevan para que el bucle no se note
W = bpy.data.worlds.new("cielo"); S.world = W; W.use_nodes = True; K = Nodos(W.node_tree); D = K.n("ShaderNodeTexCoord").outputs["Generated"]; x, y, z = K.xyz(D); az = K.m("ABSOLUTE", z); den = K.m("ADD", az, .16); px, py = K.m("DIVIDE", x, den), K.m("DIVIDE", y, den)
def nube(desfase): d = K.tiempo(f"0.055*(T-{desfase})"); return lee(K, K.m("ADD", K.m("DIVIDE", px, TI), d), K.m("DIVIDE", py, TI))
f = K.tiempo("T"); nb = K.m("ADD", K.m("MULTIPLY", nube(0), K.m("SUBTRACT", 1.0, f)), K.m("MULTIPLY", nube(1), f)); cub = K.rango(nb, .50, .74)
azul = K.mez(K.rango(az, 0, .42), (.52, .76, .95), (.045, .23, .66)); blanco = K.mez(K.rango(nb, .62, .95), (1.0, .985, .96), (.66, .73, .82)); cl = K.mez(K.m("MULTIPLY", cub, K.rango(az, .01, .10, .55, .95)), azul, blanco)
fo = K.n("ShaderNodeBackground"); K.une(cl, fo.inputs[0]); fo.inputs[1].default_value = .95; K.une(fo.outputs[0], K.n("ShaderNodeOutputWorld").inputs[0])
sol = bpy.data.lights.new("sol", "SUN"); sol.energy = 3.6; sol.angle = .02; sol.color = (1, .90, .76); so = bpy.data.objects.new("sol", sol); so.rotation_euler = (math.radians(56), math.radians(6), math.radians(-52)); S.collection.objects.link(so)

W.cycles.sampling_method = "NONE"

# ---- bandada que cruza la laguna: alas que aletean un número entero de veces
mv = bpy.data.materials.new("ave"); mv.use_nodes = True; e = mv.node_tree.nodes["Principled BSDF"] if "Principled BSDF" in mv.node_tree.nodes else next(n for n in mv.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); e.inputs["Base Color"].default_value = (.96, .50, .46, 1); e.inputs["Roughness"].default_value = .8; mv.use_backface_culling = False
def pieza(n, v, c, padre=None): m = bpy.data.meshes.new(n); m.from_pydata(v, [], c); m.materials.append(mv); o = bpy.data.objects.new(n, m); S.collection.objects.link(o); o.parent = padre; return o
for i, (dx, dy, dz) in enumerate([(0, 0, 0), (-2.4, 1.4, .5), (-2.6, -1.5, .3), (-5.0, 2.9, .9), (-5.2, -3.0, .5), (-7.6, 4.2, 1.2)]):
    cu = pieza(f"ave{i}", [(1.5, 0, .02), (.35, .10, 0), (.35, -.10, 0), (.3, 0, .13), (-.55, 0, .02), (-1.35, 0, -.05), (.3, 0, -.12)], [(0, 1, 3), (0, 3, 2), (1, 4, 3), (3, 4, 2), (0, 6, 1), (0, 2, 6), (1, 6, 4), (2, 4, 6), (3, 5, 1), (3, 2, 5)])
    cu.scale = (.62,) * 3; k = cu.driver_add("location", 0).driver; k.expression = f"-46+{dx}+92*(frame-1)/{N}"; cu.location[1] = 34 + dy; k = cu.driver_add("location", 2).driver; k.expression = f"6.6+{dz}+0.35*sin(2*pi*((frame-1)/{N}*2+{i * .17}))"
    for l in (1, -1): al = pieza(f"ala{i}{l}", [(.38, 0, 0), (-.28, 0, 0), (.22, .85 * l, 0), (-.22, .85 * l, 0), (-.18, 1.65 * l, -.05)], [(0, 1, 3, 2), (2, 3, 4)], cu); al.location = (0, .06 * l, .05); al.driver_add("rotation_euler", 0).driver.expression = f"{l}*(0.12+0.62*sin(2*pi*((frame-1)/{N}*10+{i * .13})))"

# ---- cámara: vaivén suave que deja sentir la profundidad y vuelve al mismo sitio
ca = bpy.data.cameras.new("cam"); ca.lens = 35; ca.clip_end = 600; co = bpy.data.objects.new("cam", ca); S.collection.objects.link(co); S.camera = co; mira = bpy.data.objects.new("mira", None); mira.location = (0, 90, 9.5); S.collection.objects.link(mira)
co.driver_add("location", 0).driver.expression = f"3.4*sin(2*pi*(frame-1)/{N})"; co.location[1] = -28; co.driver_add("location", 2).driver.expression = f"3.1-0.45*cos(2*pi*(frame-1)/{N})"; t = co.constraints.new("TRACK_TO"); t.target = mira; t.track_axis = "TRACK_NEGATIVE_Z"; t.up_axis = "UP_Y"

R = S.render; R.engine = "CYCLES"; R.resolution_x, R.resolution_y = ANCHO, round(ANCHO * 642 / 1024 / 2) * 2; R.fps = FPS; S.frame_start, S.frame_end = 1, N; C = S.cycles; C.device = "CPU"; C.samples = MUE; C.use_adaptive_sampling = True; C.adaptive_threshold = .04; C.use_denoising = True; C.denoiser = "OPENIMAGEDENOISE"; C.denoising_input_passes = "RGB_ALBEDO_NORMAL"; C.max_bounces = 3; C.diffuse_bounces = 1; C.glossy_bounces = 2; C.transmission_bounces = 0; C.use_light_tree = False; C.caustics_reflective = False; C.caustics_refractive = False
S.view_settings.view_transform = "Standard"; S.view_settings.look = "Medium High Contrast"; S.view_settings.exposure = -.18; R.image_settings.file_format = "PNG"; R.image_settings.color_mode = "RGB"; R.use_persistent_data = True
avisa("escena lista")
a, _, b = CUA.partition("-")
for n in range(int(a), int(b or a) + 1):
    S.frame_set(n); R.filepath = f"{SAL}/c{n:04d}.png"; bpy.ops.render.render(write_still=True); avisa(f"cuadro {n}")
