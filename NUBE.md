# Cómo seguir la FASE 2 (en la nube o en la laptop)

Leer antes las dos últimas secciones de `ESTADO.md`. Todo lo necesario está en este repositorio.

## Tarea
Pasar a bloques cortos las 26 misiones que faltan (todas menos la 1.2), en `v2/misiones/X.Y.json`, en orden: Tema 1 (1.1 y 1.3), Tema 2, … Tema 8. Modelo aprobado por el autor del sitio: `v2/misiones/1.2.json`. Por misión se agrega:
- `bloques`: tramos de 3 o 4 pantallas (contando el reto) que terminan en un reto, más `{"juego": 1}` una sola vez. Van todas las pantallas, en su orden: `1.1.1`, `1.1.1:2`, `diagrama:1.1.7`, `caso`, `caso:2`, `caso2`, `reto:clave`. El constructor se detiene si algo falta, se repite o cambia de orden.
- `retosBloque`: los retos nuevos que hagan falta. Nunca mover ni borrar los de `retos` (se perdería el XP guardado).
- `insignia.icono`: dibujo propio de la misión, trazos en un cuadro de 64 × 64 con las clases `ii-*` de `estilos.css`.
- `maximo`: solo si una lista larga necesita partirse.

## Reglas
- Solo Nivel Medio. Contenido solo de `contenido/`: no inventar datos, ejemplos ni referencias; lo que falte se marca [PENDIENTE] en `ESTADO.md`.
- Retos originales, nunca de exámenes reales, con los términos **indica**, **explica** (causa y efecto) o **evalúa** (pro y contra). Cada opción errónea explica por qué no va. Variar los tipos: clasifica, marca, cadena, balance, completa.
- No quitar nada del contenido. Frases cortas y español sencillo, para estudiantes de 14 a 17 años. Fotos fijas en 2D. No redibujar el logo.
- **No tocar `docs/` ni publicar**: es el sitio público y solo se actualiza cuando el autor lo pide.
- Guardar (commit y push) y anotar el avance en `ESTADO.md` al terminar cada misión. No hacen falta permisos entre temas. Al acabar la FASE 2 y la prueba completa, parar y avisar; el mapa de misiones es lo siguiente y termina en «APROBADO EXPERIENCIA».

## Comandos
- Construir: `node v2/construir.mjs` (deja `sitio_v2/`; debe decir «0 problemas»).
- Ver el texto de cada pantalla: `node herramientas/volcar_teoria.mjs <carpeta fuera del repositorio>`.
- Pruebas: instalar `playwright-core` y un Chromium FUERA del repositorio, y correr `PLAYWRIGHT=<carpeta>/package.json NAVEGADOR=<ruta de Chromium> node herramientas/probar_todo.mjs` (dos grupos a la vez; se pueden pedir grupos sueltos: `… probar_todo.mjs x y z`).
- Las pruebas de misión por bloques (`x`, `y`, `celebra`) usan hoy la 1.2: extenderlas a las misiones nuevas y corregir las que suponían el formato seguido.
