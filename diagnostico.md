# DIAGNÓSTICO · Rediseño de «YATUSAS · SAS» (FASE 0)

Fecha: 29-12-2026. En esta fase no se cambió nada del sitio.

> **Decisión del usuario (29-12-2026): el inicio de sesión se deja para el final**, con una base de datos de usuarios y contraseñas. Orden nuevo de las fases:
>
> 1. **Diseño:** carpeta `ux/` y prototipo del inicio y de la misión 1.2.
> 2. **Misiones y contenido**, de a un tema por vez. El XP, las insignias, la racha, el tiempo de estudio y el panel «Mi progreso» funcionan sin cuenta y se guardan en el navegador de cada estudiante.
> 3. **Control y publicación** sin cuentas, con las cabeceras de seguridad.
> 4. **Cuentas (al final):** usuarios y contraseñas, base de datos, panel del docente, aviso de privacidad y pruebas de seguridad de esa parte.
>
> Donde este documento diga «fase 2» para Supabase, cuentas o privacidad, léase «fase 4». Las decisiones 1 y 6 de la sección 8 esperan hasta entonces.

## 1. Lo principal

- El contenido está completo y se conserva: 27 subtemas, 482 términos, 54 diagramas, 135 preguntas y 388 tarjetas. Cambia la forma, no la teoría.
- De los 22 cambios, **1 está casi listo (contraste)**, **6 están a medias** y **15 faltan**.
- El sitio debe **mudarse de GitHub Pages a Cloudflare**, porque GitHub Pages no permite poner las cabeceras de seguridad que pides. El enlace público cambiará.
- El plan **gratuito de Supabase no cumple dos de tus requisitos**: no hace copias de seguridad automáticas y no permite sesiones que expiren. El plan Pro sí (desde US$ 25 al mes). Se puede construir y probar gratis, y decidir antes de que entren estudiantes reales.
- Hay **3 contradicciones** con decisiones tuyas anteriores (sección 3) y **6 cosas que necesito de ti** (sección 8).

**Copia de seguridad hecha:** carpeta `respaldo_v1/` (250 archivos, comprobados uno por uno como idénticos) y rama `respaldo_v1` en GitHub. No incluye `guia/`, `separatas/`, `guiones/` ni `reels/`, que son tus fuentes y no se van a tocar.

## 2. El sitio actual frente a los 22 cambios

Medido el 29-12-2026 en las 40 páginas, a 360, 390, 768, 1024 y 1440 px.

| N.º | Cambio | Estado | Qué hay hoy | Qué se hará |
|---|---|---|---|---|
| 1 | Una sola búsqueda | A medias | Dos buscadores en Inicio, Glosario (uno es el filtro de términos) y Buscar; uno en los subtemas | Uno en el encabezado, con «/» y panel desplegable. Se quita la página Buscar. El filtro del glosario pasa a ser solo por letra y tema |
| 2 | Logo visible | A medias | El símbolo ya mide 48 px, pero se ve pequeño porque tiene muchos detalles. En celular desaparece el subtítulo | Unos 64–72 px en escritorio y 48 px en celular, con el nombre al lado; logo horizontal grande en el inicio. Ver el problema del SVG en la sección 4 |
| 3 | Títulos sin cortar | A medias | Los títulos de tema y de página no se cortan. Sí se cortan los de la navegación del modo libro: 215 casos (27 en la barra a 360 px y 188 en los botones anterior/siguiente, en los 5 anchos) | Tamaños fluidos, varias líneas y guiones automáticos; sin puntos suspensivos |
| 4 | Sin selector de color ni de letra | Falta | Un botón de fondo (día, noche, lectura) y dos de letra | Se quitan los tres y queda un solo tema claro. Ver la sección 3 |
| 5 | Negrita solo en títulos | Falta | 5418 negritas en los textos; en promedio el 36 % del texto corrido de cada subtema se ve en negrita (entre 25 % y 42 %) | El texto va en peso normal. Los términos destacados pasan al color del tema de forma automática, sin reescribir los textos |
| 6 | Tipografía formal | Falta | Baloo 2 y Nunito | Source Serif 4 y Source Sans 3 (licencia libre OFL), guardadas en el sitio |
| 7 | Contraste AA | Casi | El tono oscuro de los 8 temas ya cumple: de 4,92 a 7,10 sobre blanco y de 4,57 a 6,16 sobre su fondo claro. El tono vivo no cumple en ninguno (de 1,53 a 4,23) | Tono vivo solo para fondos y acentos. Además, separar mejor los tonos oscuros de los temas 1, 5 y 7, que se parecen (naranja, marrón y ocre) |
| 8 | Créditos discretos | Falta | Pie de página a 16–17 px | 12–13 px, con contraste suficiente |
| 9 | Inicio solo de presentación | Falta | Portada, buscador, atajos, mapa de 8 temas y accesos; 3594 px de alto en celular | Logo, bienvenida, un botón y el carrusel |
| 10 | Carrusel | Falta | Cuadrícula de 8 tarjetas | 2 tarjetas y media; en celular, 1 y parte de la otra. Flechas, arrastre, teclado e indicador |
| 11 | Números 1 a 8 | Falta | No hay | Barra fija en el inicio y en las páginas de tema y de misión |
| 12 | Hover y foco | A medias | Hay elevación en las tarjetas y un borde de foco general; falta un estilo común y el equivalente táctil | Un solo sistema de estados: normal, encima, foco, presionado y actual |
| 13 | Fotos reales | Falta | Solo 3 fotos en 27 subtemas (1.1, 1.2 y 1.3) | Al menos una foto de cabecera por subtema, y otras donde ayuden. Ver la sección 4 |
| 14 | Imágenes con movimiento | A medias | Los diagramas se dibujan al aparecer y se respeta «reducir movimiento» | Añadir paralaje suave y animaciones breves |
| 15 | Videos | A medias | El sitio ya sabe leer `videos.csv` y usar youtube-nocookie con carga al tocar, pero no hay ningún video enlazado | Falta tu lista o la URL del canal |
| 16 | Misiones | Falta | Modo libro de 14 a 26 páginas por subtema | Misión en 5 pasos: intro, teoría con retos, minijuego, quiz con vidas y recompensa |
| 17 | Minijuegos | Falta | No hay | 27 minijuegos con 8 plantillas (sección 5) |
| 18 | XP, niveles, insignias, rachas | Falta | Solo la marca «estudiado» | Sistema completo. Nada se bloquea |
| 19 | Inicio de sesión | Falta | Todo se guarda en el navegador | Cuentas con código de grupo |
| 20 | Panel «Mi progreso» | Falta | Una tabla sencilla | Panel con tiempo, XP, insignias, racha, anillos, promedio, temas por reforzar y 7 días |
| 21 | Panel del docente | Falta | No hay | Lista por grupo, filtros y exportación a CSV |
| 22 | Ciberseguridad | Falta | 67 programas y 1138 estilos escritos dentro de las páginas; 12 puntos que insertan HTML. No usa eval. Sin cabeceras de seguridad | Todo a archivos propios, política estricta y cabeceras. Ver la sección 6 |

## 3. Contradicciones con lo que decidiste antes

1. **Lentes NS.** El nuevo pedido menciona «temas 1 a 8 y lentes NS», pero el 17-12-2026 decidiste que el sitio es **solo Nivel Medio**, y no tiene lentes. Tampoco hay material tuyo para escribirlas. *Propongo: seguir solo con NM.*
2. **Tres fondos.** Pediste día, noche y lectura; ahora pides un solo tema claro. *Hago lo nuevo.* La versión anterior queda en `respaldo_v1`.
3. **Modo libro.** Pediste leer en horizontal, por páginas. *Propongo conservarlo dentro de la misión:* cada paso y cada tarjeta avanzan hacia los lados. El inicio, en cambio, deja de ser una página larga.

## 4. Hallazgos que conviene saber

- **El logo SVG no es seguro tal como está.** Sus letras dependen de la fuente «Segoe UI», que solo trae Windows; en iPhone y Android las letras cambiarían de forma. Solución: convertir las letras en trazos. Se ve igual y no se redibuja, pero **necesito tu permiso** porque pediste no alterarlo. Si prefieres no tocarlo, uso el PNG en alta resolución.
- **Ya tienes fotos libres.** Los videos largos de 26 de los 27 subtemas usan fotos con licencia, con autor y enlace en su `fuentes.md`. Reviso cada una (que sirva y que su licencia sea correcta) antes de usarla. El 1.1 no las tiene anotadas así: para ese busco fotos nuevas.
- **Los 27 videos largos existen en el disco**, pero no encontré ningún enlace de YouTube en el proyecto ni el canal en el buscador.
- **Sigue [PENDIENTE]** el ejemplo del 3.3 (hábitat con gestión activa).

## 5. Minijuegos propuestos

Ocho plantillas para 27 minijuegos. Usan solo datos que ya están en cada subtema. Todas funcionan también con teclado y al tocar, sin necesidad de arrastrar.

| Plantilla | Subtemas |
|---|---|
| **A. Arma el sistema** (reservorios y flujos) | 1.2 Sistemas · 4.1 Ciclo del agua · 5.1 El suelo como sistema · 8.2 La ciudad como sistema |
| **B. Clasifica en la escala o en grupos** | 1.1 Posturas ambientales · 3.2 Amenazas y categorías de la UICN · 6.3 Mitigación o adaptación · 7.1 Capital natural y servicios |
| **C. Simulador con controles** | 2.1 Curvas J y S · 4.3 Pesca y rendimiento máximo sostenible · 7.2 Red eléctrica con sol y viento · 8.1 Tiempo de duplicación |
| **D. Calcula y construye** | 2.2 Pirámide con la regla del 10 % · 3.1 Índice de Simpson · 5.2 Energía según la dieta |
| **E. Sigue el recorrido** | 2.3 El átomo de carbono · 8.3 Una partícula, de la fuente a los pulmones |
| **F. Ordena las etapas** | 2.5 Sucesión ecológica · 4.4 Eutrofización · 7.3 Jerarquía de residuos |
| **G. Ubica en el mapa o la gráfica** | 2.4 Biomas en el climograma · 6.1 Modelo tricelular |
| **H. Decide y mira qué pasa** | 1.3 Rosquilla · 3.3 Diseña una reserva · 4.2 Reparte el agua · 6.2 Retroalimentación del clima · 6.4 Equilibrio del ozono |

El «desafío final» de cada tema mezclará preguntas nuevas y originales; no usará preguntas de exámenes reales.

## 6. Arquitectura elegida

**Interfaz.** Se mantiene el constructor propio en Node (`build.mjs`), que ya produce páginas rápidas (Lighthouse entre 99 y 100). No hace falta Vite. Lo publica **Cloudflare**, con su archivo de cabeceras.

| Opción | Cabeceras de seguridad | Protección contra caídas | Conclusión |
|---|---|---|---|
| GitHub Pages (hoy) | No, según su comunidad de usuarios | No comprobado | No sirve para lo que pides |
| **Cloudflare** | Sí, con el archivo `_headers` | Sí, incluida en el plan gratuito | **Recomendado.** Archivos estáticos sin límite de visitas |
| Netlify o Vercel | No los comparé en esta fase | No comprobado | Alternativa si ya tienes cuenta |

Cloudflare recomienda ahora «Workers» en lugar de «Pages» para sitios nuevos; usaré Workers. La dirección actual de GitHub quedará con un aviso que lleve a la nueva.

**Cuentas y datos: Supabase (recomendado).** Es una base PostgreSQL con seguridad por filas, y tiene servidores en São Paulo.

| Necesidad tuya | Supabase gratuito | Supabase Pro (desde US$ 25/mes) |
|---|---|---|
| Usuarios activos al mes | 50 000 | 100 000 |
| Base de datos | 500 MB | 8 GB |
| Copias de seguridad automáticas | **No** | Diarias, se guardan 7 días |
| Sesiones que expiran | **No** | Sí |
| Pausa por falta de uso | **Sí, tras 1 semana** (riesgo en vacaciones) | No |
| Verificación en dos pasos (app) | Sí | Sí |
| CAPTCHA (Turnstile o hCaptcha) | Sí; la guía no menciona límites por plan | Sí |

*Propuesta:* fase 2 con el plan gratuito y usuarios de prueba; Pro antes de abrirlo a estudiantes. Si no quieres pagar, puedo programar una copia diaria cifrada y cerrar las sesiones desde nuestro código, pero es una solución más frágil y te toca vigilarla. Firebase también es posible; no comparé sus precios.

**Cómo entra un estudiante.** El docente crea el grupo y su código. El estudiante escribe el código, elige un alias y una clave. No se pide correo. Si olvida la clave, el docente se la restablece. La opción con Google del colegio queda preparada, y solo se activa si el colegio autoriza su dominio.

**Sin cuenta también se estudia.** Todo el contenido y los juegos funcionan sin iniciar sesión, con progreso solo en ese navegador.

**Punto por probar en la fase 2.** Supabase limita los intentos por conexión (por ejemplo, 30 registros cada 5 minutos). Como un aula entera sale por la misma conexión del colegio, probaré el ingreso de 35 estudiantes a la vez.

### Riesgos que no se pueden eliminar
- Nadie puede garantizar que un sitio sea imposible de atacar o de tumbar; se reduce mucho el riesgo y se deja un plan de recuperación.
- Las respuestas de los quizzes viajan al navegador: un estudiante con conocimientos técnicos podría verlas o inflar su puntaje. El servidor pondrá topes (tiempo y XP máximos), pero **los puntajes sirven para acompañar, no para poner notas**.
- El tiempo de estudio mide actividad en la página, no atención.

## 7. Privacidad: lo que dice el reglamento

Leí el reglamento de la Ley 29733 (DS 016-2024-JUS) en una **traducción automática al inglés** publicada por ClinRegs. Sirve para planificar; **el colegio debe confirmarlo con el texto oficial**.

- **De 14 a 17 años** pueden dar su consentimiento si la información está en un lenguaje que entienden (22.2 y 25.2). **Menores de 14:** lo dan el padre, la madre o el tutor (25.3).
- El consentimiento de un menor **no es libre si se da a cambio de regalos o beneficios** (3.3). Por eso el XP y las insignias no pueden ser el gancho para crear una cuenta: se ganan igual sin ella.
- Hay que **inscribir el banco de datos** en el registro nacional (42.1 y 45.1) y **comunicar el uso de servidores fuera del Perú** (21.2).
- Ciertos incidentes de seguridad se notifican en **48 horas** (artículo 34).

Falta decidir **quién es el responsable de los datos: el colegio o tú**. Mientras no esté definido, solo usaré estudiantes ficticios.

## 8. Lo que necesito de ti

| N.º | Qué | Para cuándo | Si no respondes |
|---|---|---|---|
| 1 | **¿Supabase o Firebase?** | Fase 2 | Supabase |
| 2 | **Lista de videos** (`videos.csv` con subtema, título y URL) o la URL del canal | Fase 3 | Quedan en «Próximamente» |
| 3 | **Permiso para convertir en trazos las letras del logo SVG** | Fase 1 | Uso el PNG grande |
| 4 | **Dominio:** ¿tienes uno? | Fase 4 | Dirección gratuita de Cloudflare |
| 5 | **¿Solo NM?** (sección 3) | Fase 3 | Solo NM |
| 6 | **Responsable de los datos** y visto bueno del colegio al aviso de privacidad | Antes de que entren estudiantes reales | No se abre el registro |

Las cuentas de Supabase y Cloudflare **las creas tú**, con tu clave; te guío paso a paso al empezar la fase 2. No me envíes contraseñas ni claves secretas por el chat.

## 9. Descargas que incluye esta aprobación

Todas son gratuitas y de sus sitios oficiales; se guardan en el disco D.

| Qué | Para qué | Fase |
|---|---|---|
| Source Serif 4 y Source Sans 3 | Tipografía del sitio | 1 |
| Playwright y su navegador | Recorridos y capturas automáticas | 1 |
| Biblioteca de Supabase para el navegador | Cuentas y datos | 2 |
| DOMPurify y jsdom | Limpiar el contenido al construir | 2 |
| Fotos con licencia libre | Imágenes de cada subtema | 3 |
| OWASP ZAP | Escaneo de seguridad | 4 |

## 10. Qué sigue

Con tu aprobación empieza la **FASE 1**: carpeta `ux/` (mapa, flujos, bocetos y sistema de diseño) y un prototipo navegable del inicio y de la misión 1.2. El sitio publicado no cambia hasta la fase 4.

⛔ **En espera de «APROBADO DIAGNÓSTICO».**

## Fuentes consultadas
- Supabase: [precios](https://supabase.com/pricing.md) · [verificación en dos pasos](https://supabase.com/docs/guides/auth/auth-mfa/totp) · [CAPTCHA](https://supabase.com/docs/guides/auth/auth-captcha) · [límites de intentos](https://supabase.com/docs/guides/auth/rate-limits) · [regiones](https://supabase.com/docs/guides/platform/regions)
- Cloudflare: [Pages](https://developers.cloudflare.com/pages/) · [cabeceras](https://developers.cloudflare.com/workers/static-assets/headers/) · [costos de archivos estáticos](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) · [protección DDoS](https://developers.cloudflare.com/ddos-protection/)
- GitHub: [cabeceras en Pages, foro de la comunidad](https://github.com/orgs/community/discussions/54257)
- Reglamento de la Ley 29733: [traducción automática, ClinRegs](https://clinregs.niaid.nih.gov/sites/default/files/documents/peru/Decree016-2024_GoogleTranslate.pdf) · [resumen de El Peruano](https://www.elperuano.pe/noticia/259141--peru-fortalece-la-proteccion-de-datos-estos-son-los-principales-cambios-del-nuevo-reglamento)
