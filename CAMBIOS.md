# Cambios · YATUSAS · SAS

Enlace: https://yatusas.github.io/yatusas-sas/

## Modificaciones del 31 de diciembre de 2026

| Pedido | Qué hay ahora |
|---|---|
| Anterior y Siguiente dentro | Cada misión es un panel claro y los botones van dentro de él, en su borde de abajo, siempre a la vista. |
| Sin palabras repetidas | Videos, Glosario y Mi progreso salen solo arriba. El botón de la misión ahora se llama «Palabras». |
| Buscar una palabra | Quedan solo los temas que la contienen; los demás desaparecen. Cada tema muestra las frases con la palabra resaltada, sin enlaces. Busca en todo el texto de las misiones. La barra está debajo de las tarjetas de repaso, que también se filtran. |
| Dos accesos a los temas | Los números 1 a 8 de arriba siempre llevan al tema. Para filtrar videos o términos hay una lista con los nombres de los temas, sin números. |
| Sonido | Suena al acertar, al fallar, al colocar una pieza, al pasar de pantalla y al ganar. Se activa en la barra de cada misión y se recuerda. |
| Mi progreso | Arriba, «Lo que llevas avanzado» con el porcentaje de cada misión. Solo tiene color lo empezado; lo demás va en gris. |
| Número → tema | Con un clic o pulsando la tecla del 1 al 8, desde cualquier página. Al escribir en una casilla, el número es solo un número. En Inicio, los números del logo también llevan a su tema. |
| Colores de la intro | Azul noche de fondo (60 %), paneles celeste claro (30 %) y amarillo en lo que se toca o está activo (10 %). Cada tema usa el color de su número. |
| Intro sin sombras | Los íconos ya no llevan el halo de color ni la estela antes de formar el logo. |
| Intro en cada recarga | Sale siempre que se abre o se recarga Inicio. No se repite al volver desde otra página del sitio. |
## Modificaciones del 30 de diciembre de 2026

| Pedido | Qué hay ahora |
|---|---|
| Un solo botón al empezar | Queda el botón de la barra de abajo: dice «Empezar la misión» y después «Siguiente». |
| Reto de teoría | Una respuesta equivocada tiembla, explica por qué no va y se suelta sola. Solo queda marcada la correcta. |
| Videos | Ocupan todo el ancho, en grilla de 3 columnas por 2 filas, con páginas. Se separan en Clases, En un minuto y Pruebas, y se filtran por tema. |
| Tarjetas de repaso | Antes cada tema mostraba solo 10. Ahora se elige el subtema o todo el tema y pasan todas, en los 8 temas. |
| Búsqueda | Salió de la cabecera. Está en el glosario, dentro de «Todos los términos». |
| Tema fijo | El nombre del tema y de la misión queda siempre arriba en las misiones, las páginas de tema y los desafíos. |
| Quiz | Las 135 preguntas llevan una foto de referencia con su autor. |
| Insignias | Al pasar el mouse muestran el porcentaje de avance. En Mi progreso también se lee debajo de cada una. |
| Mi progreso | Ya no tiene «Descargar mis datos» ni «Borrar mi progreso». |
| Barras de desplazamiento | Más gruesas y visibles. La del carrusel también se arrastra. |
| Carrusel | Avanza cuando el mouse se acerca al borde izquierdo o derecho. |
| Animación 3D con Blender | Las 8 portadas son escenas 3D propias, inspiradas en su foto. Se mueven en el carrusel del inicio y en la cabecera de cada tema, solo cuando están a la vista. Un botón las detiene. Con «menos movimiento» o ahorro de datos se ve la imagen fija. |

# Los 9 cambios del 29 de diciembre de 2026

## Los 9 cambios

| N.º | Cambio | Qué hay ahora |
|---|---|---|
| 1 a 4 | Bloques, retos, repetir, «Empezar» y recompensas | Las 27 misiones van por bloques de 3 o 4 pantallas que terminan en un reto. Todo se puede volver a jugar y el XP solo sube si se supera la marca. «Empezar» lleva a la 1.1 y después dice «Continuar». Cada misión tiene su propia insignia, con confeti y sonido opcional. |
| 5 | Mapa de misiones | Un paisaje ilustrado por tema, con un sendero que muestra lo completado, lo que está en curso y lo que falta. No bloquea ninguna misión. |
| 6 | Videos | 75 tarjetas con miniatura y filtro por tema. YouTube se carga solo al tocar. |
| 7 | Repaso en el glosario | 8 mazos de tarjetas que giran. Las que no se saben vuelven antes. |
| 8 | Carrusel de temas | La tarjeta se eleva, se inclina y muestra una pregunta. En celular, el primer toque muestra la pregunta y el segundo entra. |
| 9 | Intro animada | Dura 7 segundos como máximo, sale al abrir o recargar Inicio y se puede saltar con el botón, Esc o un clic. |

## Corregido en el control final

- **Saltos al cargar:** el contenido se movía al abrir una misión o el glosario. Ahora el espacio está reservado desde el inicio. El peor caso bajó de 0,56 a 0,05 (lo recomendado es menos de 0,1). También se reservó el lugar de cada foto de portada, que en celular empujaba el texto al llegar.
- **Corrimiento lateral:** en celular, la página se podía correr de lado por un instante al cambiar de pantalla. Ya no ocurre.

## Control de calidad

- **Recorrido completo** en 360, 390, 768, 1024 y 1440 px: intro y «Saltar», «Empezar», la misión 1.1 entera con sus 9 retos, insignia, mapa, video, repaso y carrusel. Capturas en `revision/control/`.
- **GIF:** `revision/intro.gif` y `revision/carrusel.gif`.
- **Consola:** sin errores en el recorrido.
- **Seguridad:** la política de contenido (CSP) y HTTPS siguen activos. GitHub Pages no permite configurar las demás cabeceras (`X-Frame-Options`, `X-Content-Type-Options`, `Permissions-Policy`); detalle en `SEGURIDAD.md`.

### Lighthouse (PageSpeed Insights, 30 de diciembre de 2026)

| Página | Rendimiento, celular | Rendimiento, computadora | Accesibilidad |
|---|---|---|---|
| Misión 1.2 | 99 (antes 77) | 100 | 100 |
| Mapa (Tema 6) | 100 | 100 | 100 |
| Glosario | 100 | 100 | 100 |
| Videos | 100 | 100 | 100 |
| Inicio | 98 | 100 | 100 |

Solo la Misión 1.2 se midió en la versión final. El mapa y el glosario se midieron en la publicación anterior del mismo día; Inicio y Videos, por la mañana, antes de publicar el mapa.

## Pendiente

- **[PENDIENTE]** Misión 3.3: falta en la separata un ejemplo de hábitat con gestión activa.
- **[PENDIENTE]** Glosario: 206 de los 482 términos no tienen frase «En contexto», porque las separatas no traen una que sirva.
- Cuentas y base de datos: en pausa por decisión del usuario.
