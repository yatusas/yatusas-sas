# Base común de las portadas 3D: ruido, mallas, materiales, cielo, agua, cámara y render en bucle.
# Cada escena: from comun import *  (se lanza con: blender -b --factory-startup -P temaN_x.py -- <salida> [cuadros] [ancho] [muestras])
import bpy, sys, math, time, os, numpy as np
A = sys.argv[sys.argv.index("--") + 1:]; SAL = A[0]; CUA = A[1] if len(A) > 1 else "1"; ANCHO = int(A[2]) if len(A) > 2 else 960; MUE = int(A[3]) if len(A) > 3 else 10
N, FPS = int(os.environ.get("CUADROS", 120)), 24; TT = f"((frame-1)/{N})"; T0 = time.time(); pi = math.pi
def avisa(m): print(f"[{time.time() - T0:.1f} s] {m}", flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; rng = np.random.default_rng(7)

# ---- ruido y colores con numpy
G = rng.uniform(0, 2 * np.pi, (256, 256))
def perlin(x, y, per=256, pery=None):
    pery = pery or per; xi, yi = np.floor(x).astype(int), np.floor(y).astype(int); xf, yf = x - xi, y - yi; f = lambda t: t * t * t * (t * (t * 6 - 15) + 10)
    def g(i, j): a = G[(xi + i) % per % 256, (yi + j) % pery % 256]; return np.cos(a) * (xf - i) + np.sin(a) * (yf - j)
    u, v = f(xf), f(yf); return (g(0, 0) * (1 - u) + g(1, 0) * u) * (1 - v) + (g(0, 1) * (1 - u) + g(1, 1) * u) * v
def fbm(x, y, o=5): return sum(perlin(x * 2**k + 17 * k, y * 2**k + 31 * k) / 2**k for k in range(o))
def fbmT(x, y, per, o=5, rug=.5): return sum(perlin(x * 2**k, y * 2**k, per * 2**k) * rug**k for k in range(o))  # empalma cada «per»
def cresta(x, y, o=6): return sum((1 - np.abs(perlin(x * 2**k + 7 * k, y * 2**k + 13 * k)) * 2.2) / 2**k for k in range(o)) / 1.9
def ss(v, a, b): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mezN(t, a, b): t = np.asarray(t, float)[..., None]; return np.asarray(a, float) * (1 - t) + np.asarray(b, float) * t
def pendiente(X, Y, Z): gy, gx = np.gradient(Z, Y[:, 0], X[0]); return 1 / np.sqrt(1 + gx * gx + gy * gy)

# ---- mallas
def pon(nombre, m, mat, padre=None): o = bpy.data.objects.new(nombre, m); S.collection.objects.link(o); o.parent = padre; (m.materials.append(mat) if mat else None); return o
def malla(nombre, v, q, col=None, mat=None, suave=True, padre=None, uv=None):
    v = np.asarray(v, np.float32).reshape(-1, 3); q = np.asarray(q, np.int32); k = q.shape[1]; m = bpy.data.meshes.new(nombre)
    m.vertices.add(len(v)); m.vertices.foreach_set("co", v.ravel()); m.loops.add(q.size); m.loops.foreach_set("vertex_index", q.ravel()); m.polygons.add(len(q)); m.polygons.foreach_set("loop_start", np.arange(0, q.size, k, dtype=np.int32)); m.update()
    if col is not None: c = np.ones((len(v), 4), np.float32); c[:, :3] = np.asarray(col).reshape(-1, 3); m.color_attributes.new("Col", "FLOAT_COLOR", "POINT").data.foreach_set("color", c.ravel())
    m.polygons.foreach_set("use_smooth", np.full(len(q), suave)); return pon(nombre, m, mat, padre)
def caras(ny, nx, cierra=False):  # caras de una rejilla de ny × nx puntos; cierra: une la última columna con la primera
    i = np.arange(ny * nx).reshape(ny, nx); d = np.roll(i, -1, 1) if cierra else i[:, 1:]; a = i if cierra else i[:, :-1]; return np.stack([a[:-1], d[:-1], d[1:], a[1:]], -1).reshape(-1, 4)
def rejilla(nombre, x0, x1, y0, y1, nx, ny, altura, color, mat):
    X, Y = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(y0, y1, ny)); Z = altura(X, Y); return malla(nombre, np.stack([X, Y, Z], -1), caras(ny, nx), color(X, Y, Z), mat)
def tubo(P, r, lados=8):  # vértices y caras de un tubo que sigue los puntos P con radio r (uno por punto)
    P = np.asarray(P, float); r = np.broadcast_to(r, len(P)); t = np.gradient(P, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9; ref = np.where(np.abs(t[:, 2:]) > .9, [[1., 0, 0]], [[0, 0, 1.]]); a = np.cross(t, ref); a /= np.linalg.norm(a, axis=1, keepdims=True) + 1e-9; b = np.cross(t, a); w = np.linspace(0, 2 * pi, lados, endpoint=False)
    return P[:, None] + r[:, None, None] * (np.cos(w)[None, :, None] * a[:, None] + np.sin(w)[None, :, None] * b[:, None]), caras(len(P), lados, True)
def junta(L):  # une [(vértices, caras, color)] en una sola malla
    V, Q, C, n = [], [], [], 0
    for v, q, c in L: v = np.asarray(v, float).reshape(-1, 3); V.append(v); Q.append(np.asarray(q) + n); C.append(np.broadcast_to(np.asarray(c, float).reshape(-1, 3), v.shape)); n += len(v)
    return np.concatenate(V), np.concatenate(Q), np.concatenate(C)
def dispersa(bv, bq, P, U, W, esc, col):  # copia la pieza base en cada punto P con eje largo U y normal W
    bv = np.asarray(bv, float); U = U / (np.linalg.norm(U, axis=1, keepdims=True) + 1e-9); L = np.cross(W, U); L /= np.linalg.norm(L, axis=1, keepdims=True) + 1e-9; W = np.cross(U, L); e = np.broadcast_to(esc, len(P))[:, None, None]
    v = P[:, None] + e * (bv[None, :, 0:1] * U[:, None] + bv[None, :, 1:2] * L[:, None] + bv[None, :, 2:3] * W[:, None]); q = np.asarray(bq)[None] + (np.arange(len(P)) * len(bv))[:, None, None]
    return v.reshape(-1, 3), q.reshape(-1, np.asarray(bq).shape[1]), np.repeat(np.asarray(col, float).reshape(len(P), 3), len(bv), 0)
def guia(o, canal, expr, i=-1): d = o.driver_add(canal, i).driver if i >= 0 else o.driver_add(canal).driver; d.expression = expr.replace("T", TT)

# ---- materiales
class Nodos:
    def __init__(s, arbol): s.t = arbol; s.t.nodes.clear()
    def n(s, tipo, **k):
        e = s.t.nodes.new(tipo)
        for a, b in k.items(): setattr(e, a, b)
        return e
    def une(s, a, b): s.t.links.new(a, b)
    def fija(s, e, x):
        if isinstance(x, bpy.types.NodeSocket): s.une(x, e)
        elif isinstance(x, tuple): e.default_value = (*x, 1) if len(e.default_value) == 4 else x
        else: e.default_value = x
    def m(s, op, a, b=0.0):
        e = s.n("ShaderNodeMath", operation=op); s.fija(e.inputs[0], a); s.fija(e.inputs[1], b); return e.outputs[0]
    def rango(s, v, a, b, c=0.0, d=1.0):
        e = s.n("ShaderNodeMapRange", interpolation_type="SMOOTHSTEP")
        for i, x in enumerate([v, a, b, c, d]): s.fija(e.inputs[i], x)
        return e.outputs[0]
    def mez(s, f, a, b, tipo="MIX"):
        e = s.n("ShaderNodeMix", data_type="RGBA", blend_type=tipo); s.fija(e.inputs[0], f); s.fija(e.inputs[6], a); s.fija(e.inputs[7], b); return e.outputs[2]
    def tiempo(s, expr): e = s.n("ShaderNodeValue"); e.outputs[0].driver_add("default_value").driver.expression = expr.replace("T", TT); return e.outputs[0]
    def xyz(s, v): e = s.n("ShaderNodeSeparateXYZ"); s.une(v, e.inputs[0]); return e.outputs
    def vec(s, *c):
        e = s.n("ShaderNodeCombineXYZ")
        for i, x in enumerate(c): s.fija(e.inputs[i], x)
        return e.outputs[0]
    def imagen(s, im, u, v, ext="REPEAT"): e = s.n("ShaderNodeTexImage", image=im, extension=ext); s.une(s.vec(u, v, 0.0), e.inputs[0]); return e.outputs[0]
    def lee(s, im, u, v): return s.xyz(s.imagen(im, u, v))[0]
    def principled(s, **k):
        b = s.n("ShaderNodeBsdfPrincipled")
        for a, x in k.items(): s.fija(b.inputs[a.replace("_", " ")], x)
        return b
    def sale(s, x): s.une(x, s.n("ShaderNodeOutputMaterial").inputs[0])
def material(nombre): m = bpy.data.materials.new(nombre); m.use_nodes = True; return m, Nodos(m.node_tree)
def con_bruma(K, sh, bruma, d0, d1, f, luz=.8):  # se aclara con la distancia
    em = K.n("ShaderNodeEmission"); em.inputs[0].default_value = (*bruma, 1); em.inputs[1].default_value = luz; ms = K.n("ShaderNodeMixShader"); K.une(K.m("MULTIPLY", K.rango(K.n("ShaderNodeCameraData").outputs["View Distance"], d0, d1), f), ms.inputs[0]); K.une(sh, ms.inputs[1]); K.une(em.outputs[0], ms.inputs[2]); return ms.outputs[0]
def mat_color(nombre="color", rug=.92, brillo=.15, bruma=None, **k):
    m, K = material(nombre); b = K.principled(Base_Color=K.n("ShaderNodeVertexColor", layer_name="Col").outputs[0], Roughness=rug, Specular_IOR_Level=brillo, **k); K.sale(con_bruma(K, b.outputs[0], *bruma) if bruma else b.outputs[0]); return m
def textura(nombre, A, color=False):  # matriz (alto, ancho[, 3]) → imagen de Blender
    A = np.asarray(A, np.float32); A = np.dstack([A] * 3) if A.ndim == 2 else A; im = bpy.data.images.new(nombre, A.shape[1], A.shape[0], float_buffer=True); im.colorspace_settings.name = "Non-Color"; im.pixels.foreach_set(np.dstack([A, np.ones(A.shape[:2], np.float32)]).ravel()); im.update(); im.pack(); return im
TI = 12
def nubes(px=2048): u, v = np.meshgrid(np.arange(px) / px * TI, np.arange(px) / px * TI); return textura("nubes", fbmT(u, v, TI, 5, .62) * .62 + .5 + .30 * perlin(u / 2, v / 2, TI // 2))

# ---- cielo con nubes que avanzan: dos copias que se relevan para que el bucle no se note
def cielo(im, horizonte, cenit, nube_luz=(1.0, .985, .96), nube_sombra=(.66, .73, .82), cubre=(.50, .74), alto=.42, vel=.055, fuerza=.95, densidad=.95, franja=None):
    W = bpy.data.worlds.new("cielo"); S.world = W; W.use_nodes = True; W.cycles.sampling_method = "NONE"; K = Nodos(W.node_tree); x, y, z = K.xyz(K.n("ShaderNodeTexCoord").outputs["Generated"]); az = K.m("ABSOLUTE", z); den = K.m("ADD", az, .16); px, py = K.m("DIVIDE", x, den), K.m("DIVIDE", y, den)
    def nube(d): return K.lee(im, K.m("ADD", K.m("DIVIDE", px, TI), K.tiempo(f"{vel}*(T-{d})")), K.m("DIVIDE", py, TI))
    f = K.tiempo("T"); nb = K.m("ADD", K.m("MULTIPLY", nube(0), K.m("SUBTRACT", 1.0, f)), K.m("MULTIPLY", nube(1), f)); az_c = K.mez(K.rango(az, 0, alto), horizonte, cenit)
    if franja: az_c = K.mez(K.m("MULTIPLY", K.rango(az, franja[1], franja[2]), K.rango(az, franja[3], franja[2])), az_c, franja[0])
    c = K.mez(K.m("MULTIPLY", K.rango(nb, *cubre), K.rango(az, .01, .10, densidad * .58, densidad)), az_c, K.mez(K.rango(nb, cubre[0] + .12, cubre[1] + .21), nube_luz, nube_sombra))
    fo = K.n("ShaderNodeBackground"); K.une(c, fo.inputs[0]); fo.inputs[1].default_value = fuerza; K.une(fo.outputs[0], K.n("ShaderNodeOutputWorld").inputs[0]); return W
def sol(rot, fuerza=3.6, color=(1, .90, .76), ang=.02): l = bpy.data.lights.new("sol", "SUN"); l.energy = fuerza; l.angle = ang; l.color = color; o = bpy.data.objects.new("sol", l); o.rotation_euler = [math.radians(g) for g in rot]; S.collection.objects.link(o); return o

# ---- agua: dos juegos de ondas que cruzan un mosaico entero por bucle, en sentidos contrarios
def mat_agua(im, cerca, lejos, y0, y1, ond=.045, esc=1.0, rug=.06, brillo=.75):
    m, K = material("agua"); x, y, z = K.xyz(K.n("ShaderNodeNewGeometry").outputs["Position"]); T1 = K.tiempo("T"); ml = lambda a, k: K.m("MULTIPLY", a, k * esc)
    on = K.lee(im, K.m("ADD", ml(x, .085), T1), ml(y, .26)); fino = K.lee(im, K.m("SUBTRACT", ml(x, .31), T1), K.m("ADD", ml(y, .83), T1)); bm = K.n("ShaderNodeBump"); bm.inputs["Distance"].default_value = ond
    K.une(K.rango(K.lee(im, ml(x, .008), ml(y, .022)), .40, .62, .03, .26), bm.inputs["Strength"]); K.une(K.m("ADD", on, K.m("MULTIPLY", fino, .35)), bm.inputs["Height"])
    K.sale(K.principled(Base_Color=K.mez(K.rango(y, y0, y1), cerca, lejos), Roughness=rug, IOR=1.33, Specular_IOR_Level=brillo, Normal=bm.outputs[0]).outputs[0]); return m
def plano(nombre, x0, x1, y0, y1, z, mat): return malla(nombre, [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2, 3)], None, mat)

# ---- cámara con vaivén suave que vuelve al mismo sitio; mira a un punto fijo
def camara(pos, mira, lente=35, dx=3.4, dz=.45, foco=None, fstop=2.8, dy=0.0):
    ca = bpy.data.cameras.new("cam"); ca.lens = lente; ca.clip_start = .05; ca.clip_end = 3000; co = bpy.data.objects.new("cam", ca); S.collection.objects.link(co); S.camera = co; mi = bpy.data.objects.new("mira", None); mi.location = mira; S.collection.objects.link(mi)
    guia(co, "location", f"{pos[0]}+{dx}*sin(2*pi*T)", 0); guia(co, "location", f"{pos[1]}+{dy}*cos(2*pi*T)", 1); guia(co, "location", f"{pos[2]}-{dz}*cos(2*pi*T)", 2); t = co.constraints.new("TRACK_TO"); t.target = mi; t.track_axis = "TRACK_NEGATIVE_Z"; t.up_axis = "UP_Y"
    if foco: ca.dof.use_dof = True; ca.dof.focus_distance = foco; ca.dof.aperture_fstop = fstop
    return co

def render(prop=642 / 1024, exposicion=-.18, contraste="Medium High Contrast", rebotes=3, transp=4):
    R = S.render; R.engine = "CYCLES"; R.resolution_x, R.resolution_y = ANCHO, round(ANCHO * prop / 2) * 2; R.fps = FPS; S.frame_start, S.frame_end = 1, N; C = S.cycles; C.device = "CPU"; C.samples = MUE; C.use_adaptive_sampling = True; C.adaptive_threshold = .04; C.use_denoising = True; C.denoiser = "OPENIMAGEDENOISE"; C.denoising_input_passes = "RGB_ALBEDO_NORMAL"; C.max_bounces = rebotes; C.diffuse_bounces = 1; C.glossy_bounces = 2; C.transmission_bounces = 0; C.transparent_max_bounces = transp; C.use_light_tree = False; C.caustics_reflective = False; C.caustics_refractive = False
    V = S.view_settings; V.view_transform = "Standard"; V.look = contraste; V.exposure = exposicion; R.image_settings.file_format = "PNG"; R.image_settings.color_mode = "RGB"; R.use_persistent_data = True; avisa("escena lista"); os.makedirs(SAL, exist_ok=True)
    if len(A) > 4: bpy.ops.wm.save_as_mainfile(filepath=A[4])
    a, _, b = CUA.partition("-")
    for n in range(int(a), int(b or a) + 1):
        f = f"{SAL}/c{n:04d}.png"
        if b and os.path.exists(f): continue  # retoma donde quedó
        S.frame_set(n); R.filepath = f; bpy.ops.render.render(write_still=True); avisa(f"cuadro {n}")
