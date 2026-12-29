# YATUSAS · SAS — sitio de estudio (Nivel Medio)

Sitio web estático para estudiar **Sistemas Ambientales y Sociedades (SAS), Nivel Medio**, temas 1 a 8.
Son 27 misiones con teoría, retos tipo IB, un minijuego y un quiz, y 8 desafíos finales. Funciona sin internet, salvo los videos: basta con abrir `sitio_v2/index.html`.

© YATUSAS. Recurso de estudio independiente; no está afiliado ni avalado por la Organización del Bachillerato Internacional.

**Sitio en línea:** https://yatusas.github.io/yatusas-sas/

## Versión actual (v2, publicada el 29-12-2026)

| Carpeta / archivo | Qué contiene |
|---|---|
| `v2/misiones/X.Y.json`, `v2/desafios/N.json` | Retos, minijuego, preguntas tipo IB, insignia y fotos de cada misión y desafío |
| `v2/plantilla/` | Estilos, juegos, demo «¿Cómo se juega?», progreso |
| `v2/recursos/` | Fotos con licencia libre y sus créditos (`creditos.json`), letras y logo |
| `v2/construir.mjs` | Une `contenido/`, `quiz/`, `flashcards/`, `diagramas/`, `videos.csv` y `v2/` → `sitio_v2/` |
| `herramientas/probar_todo.ps1` | Construye y prueba todo el sitio con Chrome |
| `herramientas/publicar.mjs <carpeta>` | Prepara la versión pública con sus reglas de seguridad y revisa enlaces |
| `docs/` | Lo que publica GitHub Pages: el resultado de `publicar.mjs` |
| `SEGURIDAD.md` | Medidas, privacidad y riesgos que quedan |

Orden para actualizar: `node v2/construir.mjs` → `probar_todo.ps1` → `node herramientas/publicar.mjs <carpeta vacía>` → copiar a `docs/` → subir.
El contenido se escribe igual que antes (sección 2). La versión anterior está en la rama `respaldo_v1`; las secciones 1, 3 y 4 describen esa versión.

La guía, las separatas y los guiones no se suben porque son fuentes de terceros o material privado; quedan solo en el disco local.

---

## 1. Estructura de carpetas

| Carpeta / archivo | Qué contiene |
|---|---|
| `contenido/T#/X.Y.md` | Texto de cada subtema (apuntes, glosario, caso, errores, conexiones, fuentes) |
| `quiz/X.Y.json` | Mini-quiz de 5 preguntas del subtema |
| `flashcards/X.Y.json` | Tarjetas de memoria del subtema |
| `diagramas/<id>.svg` | Diagramas interactivos propios |
| `datos/temario.json` | Temas, colores, íconos y títulos de los subtemas |
| `videos.csv` | (opcional) Enlaces de YouTube por subtema |
| `plantilla/` | `estilos.css` y `app.js` del sitio |
| `recursos/` | Fuentes tipográficas, logo y fotos con licencia libre |
| `build.mjs` | Script que construye el sitio |
| `sitio/` | **Resultado**: el sitio listo para abrir o publicar (no editar a mano) |
| `herramientas/` | Scripts auxiliares (inventario de cobertura, generador de la rosquilla) |
| `cobertura.md`, `ESTADO.md` | Inventario de la fase 0 y avance del proyecto |

## 2. Cómo agregar o editar un subtema

1. Crea `contenido/T2/2.1.md` (ejemplo) con este encabezado:

   ```markdown
   ---
   codigo: "2.1"
   titulo: Individuos, poblaciones, comunidades y ecosistemas
   concepto: Sistemas
   pregunta_guia: ¿…?
   video_titulo: Tema 2.1 … (video)
   ---
   ```

2. Escribe las secciones con títulos `##` exactamente así (el orden es libre):
   `## En 1 minuto`, `## Apuntes`, `## Glosario`, `## Diagrama`, `## Caso de estudio`,
   `## Errores frecuentes`, `## Términos de instrucción`, `## Conexiones`, `## Fuentes`.
3. Formatos especiales:
   - Glosario: una línea por término: `- **Término**: definición.`
   - Conexiones: `- [2.3] texto` (si el subtema aún no existe, aparece como «en preparación»).
   - Recuadros: `:::clave Título`, `:::ejemplo`, `:::ojo`, `:::nota`, `:::examen`, cerrados con `:::`.
   - Diagrama: `::diagrama 2.1-red | pie de figura` (busca `diagramas/2.1-red.svg`).
   - Foto: `::foto archivo.jpg | texto alternativo | pie | crédito con licencia` (la foto va en `recursos/img/`).
   - Subtítulos de apuntes: `### 2.1.1 …` (aparecen en el índice lateral).
4. Quiz (`quiz/2.1.json`): exactamente 5 preguntas originales:
   `{"pregunta": "…", "opciones": ["A", "B", "C", "D"], "correcta": 0, "explicacion": "…"}` (`correcta` empieza en 0).
5. Tarjetas (`flashcards/2.1.json`): `{"frente": "…", "reverso": "…"}`.
6. Diagramas SVG: incluye `<title>` y `<desc>`; cada zona tocable es un `<g data-titulo="…" data-info="…">`.
   Clases útiles: `t-fuerte`, `t-suave`, `f-caja`, `s-linea` (se adaptan al modo oscuro), `marco` (se resalta al tocar),
   `trazo` (se dibuja al aparecer), `fluye` (flecha animada), `surge` (aparece con rebote, con `style="--d:.3s"`).
7. Videos: crea `videos.csv` (junto a `build.mjs`) con una primera fila de títulos `subtema,titulo,enlace` y luego una fila por video. Ejemplo: `1.1,Perspectivas en 8 minutos,https://youtu.be/XXXXXXXXXXX`.

Si algo falta, escribe `[PENDIENTE]`: el script lo avisa al construir.

## 3. Cómo construir el sitio

Con el Node portátil del disco D:

```powershell
& 'D:\PROYECTOS CLAUDE\VIDEOS\tools\node\node.exe' build.mjs
```

(ejecutar dentro de `D:\PROYECTOS CLAUDE\VIDEO IB\yatusas-sas`). El script:

- genera `sitio/` con todas las páginas, el glosario A–Z y el índice del buscador;
- revisa enlaces internos rotos, quizzes con 5 preguntas y respuesta válida, tarjetas completas, glosario repetido y `[PENDIENTE]`;
- muestra un resumen: subtemas publicados, términos del glosario y enlaces rotos.

Para ver el sitio: abre `sitio/index.html` con doble clic.

## 4. Cómo publicar

**GitHub Pages**

1. Sube el contenido de la carpeta `sitio/` a un repositorio (por ejemplo, en la rama `main`, dentro de una carpeta `docs/` o en la raíz).
2. En GitHub: *Settings → Pages → Build and deployment → Deploy from a branch*, elige la rama y la carpeta.
3. El archivo `.nojekyll` ya va incluido para que GitHub no procese el sitio.

**Netlify**

1. Entra a Netlify → *Add new site → Deploy manually*.
2. Arrastra la carpeta `sitio/` a la ventana. Listo.

Cada vez que cambies contenido: vuelve a construir y vuelve a subir `sitio/`.

## 5. Privacidad

El progreso (subtemas estudiados, puntajes, tarjetas) se guarda **solo en el navegador** (`localStorage`), sin datos personales.
Los videos de YouTube se cargan con `youtube-nocookie.com` y solo cuando el estudiante toca el botón.

## 6. Créditos de imágenes

- *Earthrise* (Apolo 8, 1968): NASA/Bill Anders, dominio público.
- Vista aérea de la Amazonía: lubasi, CC BY-SA 2.0.
- Bacalao del Atlántico: Wilhelm Thomas Fiege, CC BY-SA 4.0.
- Diagramas, íconos y diseño: propios de YATUSAS.
