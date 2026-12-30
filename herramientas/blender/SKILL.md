---
name: portadas-3d-blender
description: Crear la animación 3D en bucle de la portada de un tema con Blender, sin abrir su ventana. Usar cuando se pida una portada 3D nueva o cambiar una existente.
---

# Portadas 3D con Blender

No existe una guía oficial de Blender para Claude; las que hay son de terceros y no se instalaron. Esta es propia y sale de lo que funcionó en esta laptop.

## Programa
Blender 4.5.9 LTS portátil, bajado de download.blender.org con su huella SHA256 comprobada:
`D:\PROYECTOS CLAUDE\_herramientas\blender\blender-4.5.9-windows-x64\blender.exe`

## Pasos
1. Mirar la portada (`v2/recursos/img/tema-N-1280.webp`) y anotar qué la hace reconocible. La escena se modela; **no se mueve ni se deforma la foto** (el usuario lo rechazó).
2. Escribir `temaN_nombre.py` con `from comun import *` (ruido, mallas, materiales, cielo, agua, cámara y render); mirar `tema7_salar.py` como ejemplo corto.
3. Probar **un cuadro** y mirarlo: `blender.exe -b --factory-startup -P temaN_nombre.py -- <salida> 50 960 10`
4. Renderizar el bucle: `… -- <salida> 1-120 960 10` (unos 16 s por cuadro con la laptop libre).
5. `python arma.py N`: une los cuadros, mide el empalme y deja todo en `v2/recursos/anim`. Luego construir y correr las pruebas p1–p4.

## Lo aprendido
- Usar **Cycles con procesador**. EEVEE se queda sin responder con la Intel UHD de esta laptop.
- Precalcular con numpy lo que no cambia: colores en los vértices y una textura de nubes que empalma. El ruido de Blender en cada píxel cuadruplica el tiempo.
- Bucle sin corte: todo depende de `(frame-1)/N` con senos de vueltas enteras, texturas que avanzan un mosaico entero o dos copias que se relevan.
- Color: vista «Standard». «AgX» deja la nieve gris.
- Repetir cosas sin gastar memoria: `dispersa()` para hojas, plumas o pasto.
- Un solo render a la vez y sin pruebas del sitio al mismo tiempo: la laptop tiene poca memoria. Con prioridad baja casi no avanza si otra sesión trabaja.
