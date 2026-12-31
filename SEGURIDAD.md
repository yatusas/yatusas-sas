# Seguridad y privacidad · YATUSAS · SAS

Versión pública sin cuentas (FASE 3, 29 de diciembre de 2026). Las cuentas, el panel del docente y la base de datos son la FASE 4 y tendrán su propia revisión.

## Qué es el sitio hoy
Páginas estáticas en GitHub Pages. No hay servidor propio, base de datos, formularios que se envíen, contraseñas ni claves. Por eso no existe información de estudiantes que se pueda robar de un servidor.

## Datos de los estudiantes
- No se pide nombre, correo ni ningún dato personal.
- El avance (puntos, insignias, tiempo de estudio) se guarda solo en el navegador de cada equipo. No sale de ahí. Se borra al borrar los datos del navegador. En un equipo compartido, quien lo use después lo verá.
- La respuesta escrita de la pregunta tipo IB no se guarda ni se envía.
- No hay estadísticas ni rastreadores de terceros.
- Los videos se cargan desde `youtube-nocookie.com` solo cuando el estudiante toca reproducir. Desde ese momento se aplican las condiciones de YouTube.
- GitHub, como proveedor, recibe la dirección IP de quien visita el sitio.

## Medidas aplicadas
| Medida | Estado |
|---|---|
| Política de contenido (CSP): solo archivos propios y YouTube sin cookies; sin código en línea ni `eval` | Aplicada en cada página con una etiqueta `meta` |
| Conexión cifrada (HTTPS y HSTS) | La da GitHub Pages en `github.io` |
| `Referrer-Policy: strict-origin-when-cross-origin` | Aplicada con `meta` (YouTube exige saber el sitio de origen) |
| Texto escrito por el usuario | Nunca se inserta como HTML; el sitio no usa `innerHTML` |
| Bibliotecas externas | Ninguna: no hay paquetes que auditar ni archivos de otros servidores, así que SRI no hace falta |
| Enlaces externos | `rel="noopener"` |
| Secretos | Ninguno en el sitio ni en el repositorio publicado |
| Ataques de saturación | Los absorbe la red de GitHub Pages |
| Copias de seguridad | Repositorio de GitHub, disco D y rama `respaldo_v1` con la versión anterior |

`herramientas/publicar.mjs` comprueba estas reglas en cada publicación y se detiene si alguna falla.

## Revisión OWASP Top 10 (hecha por revisión propia del código)
| Riesgo | Resultado |
|---|---|
| Control de acceso, autenticación, SSRF, registro y monitoreo | No aplican todavía: no hay cuentas ni servidor. Van en la FASE 4 |
| Fallos criptográficos | Todo va por HTTPS; no se guardan datos sensibles |
| Inyección (XSS) | CSP estricta y ningún dato del usuario insertado como HTML |
| Diseño inseguro | El puntaje se puede alterar en el propio navegador: hoy no sirve como nota |
| Configuración insegura | Ver «Riesgos que quedan» |
| Componentes vulnerables | No hay componentes de terceros |
| Integridad | Solo se publica desde la cuenta de GitHub de YATUSAS |

## Revisión del 31 de diciembre de 2026
Hecha sobre el sitio publicado con `herramientas/probar_seguridad.mjs`, que ataca el propio sitio sin causar daño. Resultado: 0 problemas.
- Conexión: HTTPS obligatorio, HSTS, TLS 1.2 y 1.3; TLS 1.1 rechazado.
- Archivos internos: 8 rutas probadas (`.git`, `.env`, fuentes); ninguna se puede leer.
- Código malicioso en la búsqueda, en la dirección, en la respuesta escrita y en el avance guardado: nunca se ejecuta.
- La CSP bloquea código en línea, código de otros sitios, `eval` y el envío de datos a otros sitios.
- Claves: ninguna en los 51 commits del historial. Cookies: 0.
## Riesgos que quedan
1. **GitHub Pages no permite configurar cabeceras.** Por eso faltan `X-Frame-Options` / `frame-ancestors`, `X-Content-Type-Options` y `Permissions-Policy`. Otra página podría mostrar el sitio dentro de un marco. El riesgo es bajo porque no hay sesión ni botones que envíen datos. Se resuelve con un alojamiento que permita cabeceras, necesario de todos modos para la FASE 4.
2. **Las respuestas del quiz están en el código de la página.** Un estudiante con conocimientos técnicos puede verlas. Los 3 intentos también se reinician al recargar la página. El quiz es para practicar, no para calificar.
3. **La cuenta de GitHub es la puerta del sitio.** Conviene tener activada la verificación en dos pasos.
4. **La rama `main` del repositorio no está protegida** contra borrado o reescritura (hay copia en el disco D).
5. **No se hizo un escaneo con OWASP ZAP** ni una prueba de intrusión externa. Corresponde a la FASE 4, cuando existan cuentas y servidor.

## Para la FASE 4 (pendiente)
Reglas de acceso por fila en todas las tablas y probadas, límite de intentos y CAPTCHA, sesiones que vencen, segundo factor obligatorio para docente y administrador, aviso de privacidad y consentimiento según la Ley 29733 (borrador para que lo revise el colegio), borrado y descarga de datos, copias de la base y escaneo con ZAP.
