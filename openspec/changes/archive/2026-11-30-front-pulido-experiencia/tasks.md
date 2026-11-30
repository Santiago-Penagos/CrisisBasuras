# Tasks

## 1. Red y mock

- [x] 1.1 Agregar en `frontend/api/reportesApi.js` un helper de fetch que traduzca fallos de red a español y usarlo en `getReportes`, conservando `status` en errores HTTP; verificar con `node --check frontend/api/reportesApi.js` y con `USE_MOCK=false` sin API para confirmar que no aparece "Failed to fetch".
- [x] 1.2 Agregar `RETRASO_GET_REPORTES_MS = 500` en `frontend/api/mockApi.js` y usarlo en `getReportes`; verificar con `node --check frontend/api/mockApi.js` y que el mock sigue devolviendo 5 reportes.

## 2. Avisos

- [x] 2.1 Refactorizar `frontend/ui/mensajes.js` para separar tipos visuales, quitar el prefijo "Error: ", cancelar el auto-ocultado anterior al mostrar un aviso nuevo y aceptar un callback opcional de reintento; verificar con `node --check frontend/ui/mensajes.js` y mostrando error, éxito y carga desde la consola del navegador.
- [x] 2.2 Agregar `role="status"`, `aria-live="polite"` y `aria-atomic="true"` a `#mensajes` en `frontend/index.html`; verificar en el árbol de accesibilidad del navegador que la región existe y se mantiene en el DOM.
- [x] 2.3 Actualizar `frontend/css/styles.css` para avisos arriba al centro, colores de error/éxito/carga y botón "Reintentar"; verificar en escritorio y en 320 px que no tapa zoom, leyenda, botón de ubicación ni formulario.
- [x] 2.4 Documentar en `frontend/README.md` los tipos de aviso y su posición; verificar que los pasos descritos coinciden con lo observado en el navegador.

## 3. Carga inicial

- [x] 3.1 Crear `frontend/ui/cargaInicial.js` con aviso de despertar a los 5 s, timeout de 75 s, `Promise.race`, número de intento y reintento; verificar con `node --check frontend/ui/cargaInicial.js` y con un mock temporal de 6 s para ver el cambio de mensaje.
- [x] 3.2 Conectar `frontend/main.js` a `ui/cargaInicial.js` y retirar de allí el manejo directo de timers; verificar con `USE_MOCK=true` que la carga normal renderiza una sola vez y que el reintento funciona.
- [x] 3.3 Probar respuestas tardías bajando temporalmente el timeout y usando un mock lento; verificar que una respuesta de un intento anterior no renderiza reportes ni reemplaza el estado del intento vigente, y revertir los tiempos temporales.
- [x] 3.4 Documentar en `frontend/README.md` cómo simular lentitud con `RETRASO_GET_REPORTES_MS` y cómo probar timeout/reintento; verificar que las instrucciones se pueden seguir tal cual.

## 4. Modales accesibles

- [x] 4.1 Agregar en `frontend/ui/formulario.js` el cierre con `Esc` por el mismo camino que "Cancelar" y la restauración de foco al abrir/cerrar; verificar con teclado que `Esc` cierra, limpia el formulario, quita el marcador temporal y devuelve el foco al mapa o al botón de ubicación.
- [x] 4.2 Agregar en `frontend/ui/login.js` el cierre con `Esc` y la restauración de foco al botón del header; verificar con teclado que `Esc` cierra el login y que el foco vuelve a "Admin" o "Cerrar sesión".
- [x] 4.3 Documentar en `frontend/README.md` el comportamiento de `Esc` y foco en ambos modales; verificar que el texto coincide con la prueba manual.

## 5. Verificación final

- [x] 5.1 Ejecutar la verificación manual completa en escritorio y celular: avisos con colores y sin prefijo, posición sin tapar controles ni leyenda, error de red en español, aviso de despertar a los 5 s, timeout de 75 s, reintento, respuesta tardía ignorada, `Esc` en ambos modales, foco restaurado, un solo modal abierto (Admin con formulario abierto y clics en el mapa con login abierto) y anuncios en el árbol de accesibilidad; confirmar que no quedan tiempos temporales modificados ni cambios en `api/`, `backend/` o `docs/api-contract.md`.
