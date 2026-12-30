# Une los cuadros de una portada y deja en v2/recursos/anim el video grande, el chico y la imagen fija. Uso: python arma.py <tema> [<tema> …]
import sys, subprocess, pathlib, numpy as np
from PIL import Image
R = pathlib.Path(__file__).resolve().parents[2]; SAL = R / "v2/recursos/anim"; SAL.mkdir(exist_ok=True); FF = next(pathlib.Path(r"D:\PROYECTOS CLAUDE\VIDEOS\.venv\Lib\site-packages\imageio_ffmpeg\binaries").glob("ffmpeg*.exe"))
for t in sys.argv[1:]:
    d = R / f"revision/blender/tema-{t}"; n = 360 if t == "1" else 120; F = [d / f"c{i:04d}.png" for i in range(1, n + 1)]; falta = [f.name for f in F if not f.exists()]
    if falta: print(f"tema {t}: faltan {len(falta)} cuadros"); continue
    L = [np.asarray(Image.open(f).convert("RGB").resize((240, 160)), float) for f in F]; dif = [np.abs(L[i] - L[(i + 1) % n]).mean() for i in range(n)]
    for ancho, crf, nom in [(960, 23, f"tema-{t}"), (640, 25, f"tema-{t}-640")]: subprocess.run([str(FF), "-y", "-loglevel", "error", "-framerate", "24", "-i", str(d / "c%04d.png"), "-frames:v", str(n), "-vf", f"scale={ancho}:-2:flags=lanczos", "-c:v", "libx264", "-crf", str(crf), "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-map_metadata", "-1", "-an", str(SAL / f"{nom}.mp4")], check=True)
    im = Image.open(F[0]).convert("RGB"); im.save(SAL / f"tema-{t}-960.webp", quality=84, method=6); im.resize((640, round(im.height * 640 / 960 / 2) * 2), Image.LANCZOS).save(SAL / f"tema-{t}-640.webp", quality=82, method=6)
    print(f"tema {t}: {im.size} · entre cuadros media {np.mean(dif[:-1]):.2f} máx {max(dif[:-1]):.2f} (cuadro {int(np.argmax(dif[:-1])) + 1}) · empalme {dif[-1]:.2f} · " + " · ".join(f"{p.name} {p.stat().st_size // 1024} KB" for p in sorted(SAL.glob(f"tema-{t}[-.]*"))))
