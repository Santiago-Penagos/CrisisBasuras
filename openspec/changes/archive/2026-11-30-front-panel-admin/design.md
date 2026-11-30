# Design

## Context

Ver `proposal.md` — Why. El estado actual que condiciona el diseño:

- `frontend/api/index.js` selecciona el módulo completo (`mockApi` o `reportesApi`) según `USE_MOCK`; ambos deben exponer las mismas funciones para no romper la intercambiabilidad.
- `frontend/map/mapView.js` crea marcadores en `renderReportes` y `agregarReporte` sin guardar referencias por id; `construirPopup` devuelve un string HTML con `escaparHTML`.
- `frontend/ui/formulario.js` ya separa UI y API mediante callbacks; `main.js` es el composition root.
- `frontend/ui/mensajes.js` usa `innerHTML` con `error.detail`/`error.message`, un sumidero XSS existente.
- `frontend/css/styles.css` reutiliza `.modal` y `.modal-contenido`, pero los colores de los botones dependen de IDs (`#btn-cancelar`, `#btn-crear`).
- `docs/api-contract.md` ya define login (punto 6), cambio de estado (punto 7) y eliminación (punto 8). No hay `api/` ni `backend/` en este repo; el frontend se desarrolla contra el mock.
- `frontend/config.js` tiene `USE_MOCK = false`; para verificación manual del panel habrá que activarlo.

## Goals / Non-Goals

**Goals:**

- Sesión de admin en memoria, aislada en un módulo sin DOM ni API.
- Login con modal reutilizando el estilo existente y callbacks.
- API mock/real con firmas idénticas para login, cambio de estado y eliminación.
- Popup seguro con controles de admin construidos como DOM.
- Actualización y eliminación de marcadores por id sin recargar.
- Manejo diferenciado de 401 de login y 401 de sesión vencida.
- Cerrar el hueco XSS de `ui/mensajes.js`.
- Corregir la documentación desactualizada de `frontend/estructura`.

**Non-Goals:**

- Persistir la sesión entre refresh o pestañas.
- Implementar refresh token, recuperación de contraseña o registro de admins.
- Cambiar el contrato, la API o el backend.
- Añadir fotos, filtros o roles adicionales.
- Reemplazar `window.confirm` por un diálogo propio.

## Decisions

- **Token en memoria en `frontend/auth/sesion.js`.** Expone `iniciarSesion`, `cerrarSesion`, `obtenerToken` y `estaAutenticado`; no importa DOM, Leaflet ni API. Alternativas: `sessionStorage` (sobrevive refresh pero es legible por XSS y añade restauración) y `localStorage` (mayor exposición y persistencia innecesaria). KISS y menor superficie de ataque favorecen memoria; si el refresh se vuelve requisito, el cambio a `sessionStorage` queda localizado en este módulo.
- **Login en `frontend/ui/login.js` con callbacks.** El módulo gestiona su modal, valida campos y notifica `onIngresar({ usuario, password })`; no guarda el token ni llama a la API. `main.js` compone `api.login` → `sesion.iniciarSesion` → header → `mapView.configurarAdmin`. Se descarta que `ui/login.js` hable con la API: rompería el patrón de `ui/formulario.js` y mezclaría responsabilidades.
- **Extender `mockApi.js` y `reportesApi.js`.** Se agregan `login`, `cambiarEstado` y `eliminarReporte` a ambos módulos; `api/index.js` sigue eligiendo el módulo completo. Se descarta crear `authApi.js`/`adminApi.js` porque obligaría a componer dos switches y duplicar la selección mock/real para tres funciones.
- **Token como parámetro explícito.** `api.cambiarEstado(id, estado, token)` y `api.eliminarReporte(id, token)`; `api.login(usuario, password)` no recibe token. La API queda sin dependencia de `auth/sesion.js`, es fácil de probar y mock/real mantienen la misma firma y forma de retorno (Liskov). Se descarta que la API lea la sesión internamente: esconde la dependencia y acopla capas.
- **Errores con `error.status`.** `reportesApi` y `mockApi` adjuntan el código HTTP al `Error`; `main.js` distingue 401 de login, 401 de admin, 404, 422 y red. El mock usa un token de desarrollo constante y responde 401 si no coincide; las credenciales quedan documentadas en el README y solo tienen sentido con `USE_MOCK = true`.
- **Popup como nodo DOM.** `construirPopup(reporte)` devuelve un elemento construido con `createElement` y `textContent`; los controles usan `addEventListener`. Se elimina el string HTML para datos de usuario y se mantiene el escape como defensa adicional si queda algún texto estático. Se llama `L.DomEvent.disableClickPropagation` y `disableScrollPropagation` sobre el contenedor para que el select y el botón no interactúen con el mapa. Alternativa descartada: string HTML + `popupopen` con event delegation; funciona, pero mantiene `innerHTML` y es más fácil de romper.
- **Índice `Map<id, marker>` en `mapView`.** `crearMarcador` registra el marcador y guarda el reporte; `renderReportes` limpia capa e índice; `agregarReporte` registra el nuevo id. `actualizarReporte(reporte)` busca por id, actualiza `setStyle` y `setPopupContent`; `quitarReporte(id)` lo elimina de la capa y del índice. `configurarAdmin({ esAdmin, onCambiarEstado, onEliminar })` guarda el estado y los callbacks y reconstruye los popups existentes. Se descarta recorrer `eachLayer` en cada operación: el `Map` es O(1) y más explícito.
- **Rollback del select en el popup.** El handler captura el estado anterior, deshabilita el control mientras espera y lo restaura si la promesa falla. Así un 422 o un error de red no dejan el select mostrando un estado que no se guardó. En éxito, `actualizarReporte` reconstruye el popup con el estado nuevo.
- **Confirmación nativa para eliminar.** `window.confirm` con un mensaje estático es suficiente para el MVP; se descarta un modal de confirmación propio por el código y los estados adicionales. El botón se deshabilita tras confirmar y se rehabilita si la API falla.
- **Reutilizar el modal existente.** `#modal-login` usa `.modal`, `.modal-contenido`, `.acciones` y `.error-campo`. Se agregan estilos de `input` y clases `.btn-primario` / `.btn-secundario` para que ambos modales compartan botones sin duplicar IDs. El header pasa a flex con un botón de mínimo 44 px; el botón alterna "Admin" / "Cerrar sesión".
- **Mensajes sin HTML.** `ui/mensajes.js` crea los mensajes con `textContent` (o nodos equivalentes) en lugar de `innerHTML`. Es un cambio pequeño y directamente relacionado con la seguridad del token.
- **Limpieza de la spec `frontend/estructura`.** La sección `Requirements coordination in ES modules` no la parsea OpenSpec y quedó desactualizada. El delta corrige los escenarios dentro del requerimiento modular; además, la tarea de cierre elimina esa sección no parseada de la spec maestra para no dejar documentación contradictoria.

## Archivos por capa

| Capa | Archivo | Por qué |
|---|---|---|
| frontend | `frontend/auth/sesion.js` (nuevo) | Único dueño del token en memoria |
| frontend | `frontend/ui/login.js` (nuevo) | Modal de login, validación y callbacks |
| frontend | `frontend/index.html` | Botón Admin/Cerrar sesión y modal de login |
| frontend | `frontend/css/styles.css` | Header flex, inputs del login, botones genéricos y controles del popup |
| frontend | `frontend/api/mockApi.js` | Login, cambio de estado y eliminación en memoria; 401/404/422 |
| frontend | `frontend/api/reportesApi.js` | Login, PATCH/DELETE con Bearer; errores con `status` |
| frontend | `frontend/map/mapView.js` | Índice por id, popup DOM, controles de admin, actualizar/quitar |
| frontend | `frontend/main.js` | Composición, header, callbacks y manejo de errores |
| frontend | `frontend/ui/mensajes.js` | Reemplazar `innerHTML` por texto seguro |
| frontend | `frontend/README.md` | Credenciales de desarrollo y verificación del panel |
| specs | `openspec/specs/frontend/estructura/spec.md` | Eliminar la sección no parseada y desactualizada al cerrar el cambio |
| api / backend | — | Sin cambios; se implementan los puntos 6, 7 y 8 del contrato |

## SOLID y regla de dependencias

- **SRP:** `auth/sesion.js` solo posee el token; `ui/login.js` solo gestiona el modal; `mapView` solo dibuja y actualiza el mapa; `main.js` compone; la API solo transporta HTTP.
- **OCP:** agregar un estado nuevo sigue siendo un cambio en `catalogos.js`; los controles del popup y la leyenda lo consumen sin cambios.
- **LSP:** `mockApi` y `reportesApi` exponen las mismas firmas y devuelven las mismas formas para login, cambio de estado y eliminación; ambos lanzan `Error` con `status`.
- **DIP:** `api/` no importa `auth/sesion.js`; recibe el token como parámetro. `main.js` depende de la abstracción de la API, no de su implementación.
- **Regla de dependencias:** todo el cambio vive en `/frontend`; no se importa nada de `api/` ni `backend/` y la comunicación sigue siendo HTTP/JSON. No se toca el contrato.

## Risks / Trade-offs

- **[Riesgo] La sesión se pierde al recargar.** Es el comportamiento elegido (memoria). Mitigación: el header vuelve a "Admin" y el admin puede iniciar sesión de nuevo; si el refresh se vuelve crítico, se cambia a `sessionStorage` solo en `auth/sesion.js`.
- **[Riesgo] XSS residual.** `textContent` en el popup y en mensajes reduce la superficie, pero cualquier XSS que ejecute código podría invocar funciones de la app. Mitigación: no persistir el token, no interpolar datos en HTML y revisar que no queden `innerHTML` con datos dinámicos.
- **[Riesgo] Reconstruir el popup mientras está abierto.** `setPopupContent` puede cerrar o redibujar el popup según la versión de Leaflet. Mitigación: verificar en navegador que el popup abierto se actualiza sin cerrarse; si se cierra, reabrirlo con el marcador.
- **[Hallazgo] Marcadores anidados en la capa GeoJSON.** `renderReportes` agregaba la capa `L.geoJSON` completa a `markersLayer`, así que los `circleMarker` eran hijos indirectos y `markersLayer.removeLayer(marker)` no los quitaba del mapa; aun así el índice se borraba, dejando el popup con controles viejos al cerrar sesión. Se corrigió agregando cada marcador directo a `markersLayer` con `eachLayer` y sin agregar la capa GeoJSON al mapa; además, `quitarReporte` solo borra el índice si `markersLayer.hasLayer(marker)` confirma que el marcador estaba en la capa. La prueba con Leaflet simulado no detectó el bug porque el stub de `L.geoJSON(...).addTo(layer)` agregaba cada marcador directamente a `markersLayer`, sin reproducir el grupo intermedio real de Leaflet; por eso `removeLayer(marker)` parecía funcionar. La verificación manual con Leaflet real lo expuso.
- **[Hallazgo] El clic en un marcador abría el formulario.** Por defecto `L.circleMarker` propaga los eventos de ratón al mapa, así que el clic del marcador también disparaba el `click` del mapa y abría el formulario de creación. Se corrigió con `bubblingMouseEvents: false` en las opciones de `crearMarcador`.
- **[Riesgo] El select muestra un estado no guardado si la API falla.** Mitigación: deshabilitar mientras se espera y restaurar el valor anterior en el error; el marcador no se actualiza hasta el éxito.
- **[Riesgo] Credenciales de desarrollo visibles en el frontend.** Mitigación: son solo para `USE_MOCK = true`, están documentadas como tales y no coinciden con credenciales reales.
- **[Riesgo] Controles del popup apretados en móvil.** Mitigación: popup compacto, estilos táctiles y verificación manual en viewport de celular.
- **[Riesgo] `USE_MOCK = false` por defecto.** Mitigación: documentar en el README que el panel se prueba con `USE_MOCK = true`; la API real aún no está en este repo.
- **[Trade-off] `window.confirm` no es estilizable.** Se acepta por KISS; un modal propio se puede agregar después sin cambiar la API.

## Migration Plan

- Frontend estático: desplegar los archivos modificados; no hay migración de datos ni de contrato.
- Para desarrollo, activar `USE_MOCK = true` y usar las credenciales de prueba del README.
- Rollback: revertir los archivos de `frontend/` a la versión anterior; el mock y la API no cambian.
