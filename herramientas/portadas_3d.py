# Portadas 3D de los temas: mueve una cámara virtual sobre la foto real, usando un mapa de profundidad propio de cada foto.
# La foto se ve siempre completa: si no es 3:2, los lados se prolongan con la misma foto desenfocada. Los bordes no se mueven.
# Uso: python -I -X utf8 herramientas/portadas_3d.py [temas…]   (sin temas, hace los 8)
import json, pathlib, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
import imageio_ffmpeg, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter, map_coordinates

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FOTOS = pathlib.Path(r"D:\PROYECTOS CLAUDE\VIDEOS\recursos")
DEST = RAIZ / "v2" / "recursos" / "portadas"
W, H, FPS, SEG = 960, 640, 24, 6
FUENTE = {1: ("1-2", "tierra"), 2: ("2-1", "manglar"), 3: ("3-1", "colibri"), 4: ("4-1", "lago"), 5: ("5-1", "andenes"), 6: ("6-1", "limbo"), 7: ("7-1", "litio"), 8: ("8-2", "lima")}
Y, X = np.mgrid[0:H, 0:W].astype(np.float32); y, x = Y / H, X / W
suave = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
suelo = lambda h, p=1.0: np.clip((y - h) / (1 - h), 0, 1) ** p  # plano que se acerca desde el horizonte h
bulto = lambda cx, cy, rx, ry, b=.35: 1 - suave(np.hypot((x - cx) / rx, (y - cy) / ry), 1 - b, 1 + b)

def cuadro(n):
    """La foto entera dentro de 3:2 y el rectángulo que ocupa."""
    t, f = FUENTE[n]; im = Image.open(next((FOTOS / f"tema-{t}" / "fotos").glob(f + ".*"))).convert("RGB")
    e = min(W / im.width, H / im.height); w, h = round(im.width * e), round(im.height * e); im = im.resize((w, h), Image.LANCZOS)
    if n == 1: fondo = Image.new("RGB", (W, H), (2, 2, 4))
    else:
        a = np.asarray(im); px, py = (W - w) // 2, (H - h) // 2
        a = np.pad(a, ((py, H - h - py), (px, W - w - px), (0, 0)), "reflect"); fondo = Image.fromarray(a).filter(ImageFilter.GaussianBlur(2.5 if n == 8 else 9))
    r = ((W - w) // 2, (H - h) // 2, w, h); borde = Image.new("L", (w, h), 255)
    if r[0] or r[1]:  # unión sin línea entre la foto y su prolongación
        m = np.ones((h, w), np.float32); k = 10
        if r[0]: m *= np.clip(np.minimum(np.arange(w), w - 1 - np.arange(w)) / k, 0, 1)[None]
        if r[1]: m *= np.clip(np.minimum(np.arange(h), h - 1 - np.arange(h)) / k, 0, 1)[:, None]
        borde = Image.fromarray((m * 255).astype(np.uint8))
    fondo.paste(im, r[:2], borde); return np.asarray(fondo, np.float32), r

def profundidad(n):
    if n == 2: d = np.maximum(.75 * suelo(.08), .9 * bulto(.5, .52, .37, .5))
    elif n == 4: d = suelo(.5, .9) + .06 * suave(y, .2, .48) * (y < .5)
    elif n == 5: d = suelo(.1, 1.25)
    elif n == 6: d = suelo(.44, .8)
    elif n == 7: d = suelo(.22, .9)
    elif n == 8: d = np.maximum(suelo(.42, .85), .8 * bulto(.25, .8, .1, .2, .25))
    else: d = np.zeros((H, W), np.float32)
    return gaussian_filter(d.astype(np.float32), 7)

def toma(a, sx, sy, orden=1):
    return np.stack([map_coordinates(a[..., c], [sy, sx], order=orden, mode="nearest") for c in range(a.shape[2])], -1)

def colibri(a):
    """Separa al ave y su rama (enfocadas) del fondo, que ya es borroso; rellena el fondo detrás."""
    k = W / 392  # puntos medidos sobre la foto a 392 px de ancho
    m = Image.new("L", (W, H), 0); d = ImageDraw.Draw(m); P = lambda *p: [(px * k, py * k) for px, py in p]
    d.line(P((-4, 105), (60, 105), (110, 111), (160, 122), (215, 137), (280, 149), (340, 161), (398, 170)), 255, round(15 * k), "curve")
    d.polygon(P((191, 40), (205, 50), (206, 66), (220, 90), (222, 128), (206, 145), (200, 160), (196, 240), (187, 240), (184, 160), (168, 145), (164, 120), (168, 90), (178, 66), (179, 50)), 255)
    # plumas de la cola: zona ancha y, dentro de ella, solo lo fino y oscuro que se distingue del fondo
    z = Image.new("L", (W, H), 0); ImageDraw.Draw(z).polygon(P((96, 146), (180, 140), (212, 140), (268, 158), (268, 200), (212, 216), (204, 246), (180, 246), (178, 208), (120, 196), (96, 170)), 255)
    g = a.mean(2); fino = (gaussian_filter(g, 14) - gaussian_filter(g, .7) > 7) & (np.asarray(z) > 0)
    for cx, cy, r in ((82, 148, 25), (275, 173, 22)): d.ellipse([(cx - r) * k, (cy - r) * k, (cx + r) * k, (cy + r) * k], 255)
    m = np.maximum(np.asarray(m, np.float32) / 255, np.clip(gaussian_filter(fino.astype(np.float32), 2.2) * 3.2, 0, 1)); dentro = m > .3; fuera = (~dentro).astype(np.float32); f = a.copy()
    for s in (60, 30, 14, 7):  # relleno de lo que tapa el ave, de lo más ancho a lo más fino
        p = np.maximum(gaussian_filter(fuera, s), 1e-4); lleno = np.stack([gaussian_filter(a[..., c] * fuera, s) / p for c in range(3)], -1); q = np.clip(p * 2.2, 0, 1)[..., None]
        f = np.where(dentro[..., None], (lleno if s == 60 else f * (1 - q) + lleno * q), a)
    borde = gaussian_filter(dentro.astype(np.float32), 3.0)[..., None]
    return f * borde + a * (1 - borde), gaussian_filter(m, 2.4)[..., None]

def hacer(n):
    a, r = cuadro(n); DEST.mkdir(parents=True, exist_ok=True)
    Image.fromarray(a.astype(np.uint8)).save(DEST / f"tema-{n}.webp", quality=80, method=6)
    mg = 60 # los bordes quedan quietos
    ven = suave(np.minimum(np.minimum(X, W - 1 - X) / mg, np.minimum(Y, H - 1 - Y) / mg), 0, 1); d = profundidad(n); eje = .42
    if n == 3: fondo, capa = colibri(a)
    mp4 = DEST / f"tema-{n}.mp4"
    ff = subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-threads", "2", str(mp4)], stdin=subprocess.PIPE)
    N = FPS * SEG
    for i in range(N):
        t = 2 * np.pi * i / N; cx, cy, cz = np.sin(t), .5 * np.sin(2 * t) * .6, np.sin(t + 1.1)
        if n == 1:  # la Tierra gira de verdad: cada punto de la foto se lleva a una esfera
            R, ox, oy = .4365 * H, (.4995) * W + 1, .5185 * H
            px, py = (X - ox) / R, (Y - oy) / R; q = px * px + py * py; z = np.sqrt(np.clip(1 - q, 0, 1)); g, b = np.radians(15) * cx, np.radians(5) * cz
            x1, z1 = px * np.cos(g) + z * np.sin(g), -px * np.sin(g) + z * np.cos(g); y2, z2 = py * np.cos(b) - z1 * np.sin(b), py * np.sin(b) + z1 * np.cos(b)
            l = np.hypot(x1, y2) + 1e-6; f = np.where(z2 < 0, 1, l) / l * .985; giro = toma(a, ox + x1 * f * R, oy + y2 * f * R)
            sombra = np.clip(.62 + .55 * z, 0, 1)[..., None] ** .8 * 1.02; m = (1 - suave(np.sqrt(q), .975, .995))[..., None]
            c = giro * np.minimum(sombra, 1) * m + np.where((q > .97)[..., None], a, 0) * (1 - m)
        elif n == 3:
            ax, ay = 15 * cx, 6 * cy; c = toma(fondo, X + ax * ven, Y + ay * ven); mx, my = X - 13 * cx * ven, Y - 5 * cz * ven
            m = map_coordinates(capa[..., 0], [my, mx], order=1, mode="nearest")[..., None]; c = c * (1 - m) + toma(a, mx, my) * m
        else:
            ux, uy = X, Y
            for _ in range(3):  # busca de qué punto de la foto sale cada píxel
                p = (map_coordinates(d, [uy, ux], order=1, mode="nearest") - eje) * ven; ux = X + p * (34 * cx + .045 * cz * (X - W / 2)); uy = Y + p * (11 * cy + .045 * cz * (Y - H * .45))
            c = toma(a, ux, uy)
        ff.stdin.write(np.clip(c, 0, 255).astype(np.uint8).tobytes())
        if i in (N // 4, 3 * N // 4) and "-prueba" in sys.argv: Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)).save(DEST.parent.parent.parent / "capturas_v2" / f"p3d-{n}-{i}.jpg", quality=88)
    ff.stdin.close(); assert ff.wait() == 0
    return f"tema {n}: {mp4.stat().st_size // 1024} KB · foto {r[2]}x{r[3]}"

if __name__ == "__main__":
    ns = [int(v) for v in sys.argv[1:] if v.isdigit()] or list(FUENTE)
    with ProcessPoolExecutor(4) as p:
        for s in p.map(hacer, ns): print(s, flush=True)
