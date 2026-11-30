# Tasks

## 1. Sesión y API

- [x] 1.1 Crear `frontend/auth/sesion.js` con `iniciarSesion`, `cerrarSesion`, `obtenerToken` y `estaAutenticado`, guardando el token solo en memoria; verificar con un script temporal de Node que se guarda, se lee y se limpia.
- [x] 1.2 Extender `frontend/api/reportesApi.js` con `login`, `cambiarEstado` y `eliminarReporte`, header `Authorization: Bearer`, JSON en login/PATCH, 204 en DELETE y errores con `status`; verificar con un script temporal que simule `fetch` y compruebe URL, método, header y códigos.
- [x] 1.3 Extender `frontend/api/mockApi.js` con las mismas firmas, credenciales de desarrollo, token constante, actualización/eliminación en memoria y errores 401/404/422; verificar con un script temporal que cubra login válido e inválido, cambio, eliminación y token inválido.
- [x] 1.4 Documentar en `frontend/README.md` las credenciales de desarrollo y que solo aplican con `USE_MOCK = true`; verificar que el README las menciona y que `config.js` sigue siendo el único interruptor.

## 2. Mapa y popup

- [x] 2.1 Agregar en `frontend/map/mapView.js` el índice `Map` por id y registrar/limpiar marcadores en `crearMarcador`, `renderReportes` y `agregarReporte`; verificar que tras renderizar hay 5 entradas y que `agregarReporte` suma una.
- [x] 2.2 Convertir `construirPopup` a nodo DOM con `textContent`, `addEventListener`, select de `ESTADOS` y botón Eliminar condicionados a admin; verificar en navegador que la descripción `<b>hola</b>` se ve literal y que no hay `onclick` inline.
- [x] 2.3 Implementar `actualizarReporte`, `quitarReporte` y `configurarAdmin`; verificar que el marcador cambia de color, el popup se actualiza y el marcador desaparece al quitar.
- [x] 2.4 Agregar estilos `.popup-admin`, select y botón; verificar en escritorio y móvil que los controles son usables y no mueven el mapa.

## 3. Login y header

- [x] 3.1 Agregar `#btn-admin` al header y `#modal-login` con usuario/contraseña, errores y acciones en `frontend/index.html`; verificar que los IDs existen y que el botón es `type="button"`.
- [x] 3.2 Crear `frontend/ui/login.js` con apertura/cierre, validación de campos, `onIngresar` y `mostrarError`; verificar en navegador que campos vacíos no llaman a la API y que el modal se abre y cierra.
- [x] 3.3 Actualizar `frontend/css/styles.css` con header flex, botón de mínimo 44px, estilos de `input` y clases `.btn-primario`/`.btn-secundario`; aplicar las clases a los botones del formulario existente y verificar que ambos modales se ven consistentes.
- [x] 3.4 Integrar en `frontend/main.js` el botón Admin/Cerrar sesión, el login con `api.login`, la sesión y `mapView.configurarAdmin`; verificar manualmente login exitoso, credenciales malas y cierre de sesión.

## 4. Acciones de administración y errores

- [x] 4.1 Implementar en `main.js` el callback de cambio de estado con token, `mapView.actualizarReporte`, rollback del select y mensajes para 422/red/404; verificar cambiando estado y simulando un fallo.
- [x] 4.2 Implementar en `main.js` el callback de eliminación con `window.confirm`, `api.eliminarReporte`, `mapView.quitarReporte` y manejo de 404/error; verificar confirmar, cancelar y simular 404.
- [x] 4.3 Implementar el manejo diferenciado de 401 (login vs admin) y el cierre de sesión; verificar con el mock usando un token inválido y con credenciales malas.
- [x] 4.4 Reemplazar `innerHTML` por `textContent` en `frontend/ui/mensajes.js`; verificar en navegador que un mensaje con `<b>hola</b>` se muestra literal y que no se ejecuta HTML.

## 5. Limpieza de specs y documentación

- [x] 5.1 Eliminar la sección no parseada `Requirements coordination in ES modules` de `openspec/specs/frontend/estructura/spec.md` y dejar los escenarios corregidos en el requerimiento; verificar con `openspec show "frontend/estructura" --type spec --json` que el requerimiento y sus escenarios son los actuales.
- [x] 5.2 Actualizar `frontend/README.md` con el flujo de administrador y la verificación manual; verificar que las instrucciones coinciden con los comandos y la UI.
- [x] 5.3 Ejecutar `openspec validate --all --strict` y verificar que no hay errores.

## 6. Verificación manual en navegador

- [x] 6.1 Con `USE_MOCK = true`, verificar en escritorio: login, controles del popup, cambio de estado, eliminación, logout, 401 y texto con HTML literal.
- [x] 6.2 Verificar en viewport de celular: header, login, popup y controles táctiles; confirmar que no se solapan con la leyenda, zoom, ubicación ni mensajes.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Sync the delta specs and verify the archived result.
