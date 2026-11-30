# Proposal

## Why

El contrato ya define login, cambio de estado y eliminación (puntos 6, 7 y 8), pero el frontend no tiene forma de autenticarse ni de gestionar reportes: el administrador no puede marcar un punto como "en atención" o "limpiado", ni retirar reportes falsos. Sin este panel, la aplicación solo cubre el flujo ciudadano y el rol de administrador descrito en el proyecto queda sin interfaz.

## What Changes

- Nuevo módulo `frontend/auth/sesion.js` que guarda el token **solo en memoria** y expone `iniciarSesion`, `cerrarSesion`, `obtenerToken` y `estaAutenticado`; no toca DOM ni API.
- Nuevo `frontend/ui/login.js` con modal propio, validación de usuario/contraseña y callbacks; no guarda el token ni llama a la API.
- Botón "Admin" en el header que abre el login; con sesión activa cambia a "Cerrar sesión" y se muestra con un objetivo táctil mínimo de 44 px.
- La API del frontend expone `login(usuario, password)`, `cambiarEstado(id, estado, token)` y `eliminarReporte(id, token)` con la **misma firma en `mockApi` y `reportesApi`** (Liskov). El token viaja como parámetro explícito y como `Authorization: Bearer`; los errores llevan `error.status`.
- `mockApi` incorpora credenciales de desarrollo documentadas en el README (solo con `USE_MOCK = true`), cambio de estado y eliminación en memoria, y responde 401 si el token no coincide.
- El popup de cada reporte se construye como **nodo DOM** con `textContent` y `addEventListener`, sin `innerHTML` con datos de usuario ni `onclick` inline. Si hay sesión de admin, incluye un select de estado basado en `ESTADOS` y un botón Eliminar con `window.confirm`.
- `mapView` mantiene un índice `Map` por id y expone `actualizarReporte(reporte)`, `quitarReporte(id)` y `configurarAdmin({ esAdmin, onCambiarEstado, onEliminar })`. Al cambiar el estado se actualizan color y popup sin recargar; al eliminar desaparece el marcador.
- `main.js` compone el flujo: login, sesión, header, callbacks del popup y manejo de 401 (login: credenciales incorrectas; admin: cerrar sesión y avisar), 404, 422 y error de red.
- `index.html` y `css/styles.css` agregan el modal de login, el botón del header y clases genéricas `.btn-primario` / `.btn-secundario` reutilizadas por ambos modales.
- `ui/mensajes.js` deja de usar `innerHTML` para mensajes dinámicos y pasa a `textContent`, cerrando el hueco XSS existente.
- Se corrige la sección desactualizada `Requirements coordination in ES modules` de la spec `frontend/estructura` y se actualiza su requerimiento modular con los métodos nuevos de la API y el módulo de sesión.

**BREAKING**: no hay cambios en `docs/api-contract.md`, `api/` ni `backend/`; se implementan los puntos 6, 7 y 8 tal como están.

## Pensamiento computacional

- **Descomposición**: sesión (token) | login (DOM y validación) | API admin (HTTP, token y errores) | mapa (índice de marcadores, popup y controles) | composición en `main.js`.
- **Patrones reutilizados**: composition root, callbacks como en `ui/formulario.js`, switch mock/real existente, índice `Map` para búsqueda por id y construcción de DOM sin `innerHTML`.
- **Abstracción**: al resto del código solo le importan "hay token o no", "el reporte actualizado" y "el id"; se ignoran detalles de JWT, headers y transporte. El catálogo `ESTADOS` sigue siendo la única fuente de etiquetas y colores.
- **Algoritmo**:
  1. El admin pulsa "Admin", completa el login y `api.login` devuelve el token.
  2. `sesion.iniciarSesion(token)` actualiza el header y `mapView.configurarAdmin` habilita los controles del popup.
  3. Al cambiar el select, `main.js` llama `api.cambiarEstado(id, estado, token)`; con éxito, `mapView.actualizarReporte` cambia el color y reconstruye el popup.
  4. Al pulsar Eliminar y confirmar, `api.eliminarReporte(id, token)` y `mapView.quitarReporte(id)` retiran el marcador.
  5. Ante 401 de admin se cierra la sesión, se quitan los controles y se avisa; ante 401 de login se muestra "Usuario o contraseña incorrectos".

## Capabilities

### New Capabilities

- `frontend/panel-admin`: autenticación del administrador, sesión en memoria, controles de cambio de estado y eliminación en el popup, y manejo de sesión vencida.

### Modified Capabilities

- `frontend/estructura`: la API expone `login`, `cambiarEstado` y `eliminarReporte`; se incorpora `auth/sesion.js`; se corrigen los escenarios de coordinación de módulos que quedaron desactualizados.
- `frontend/visualizacion-estados`: el color del marcador y el contenido del popup reflejan el estado actual también después de un cambio hecho por el administrador, sin recargar.

## Impact

- Código: `frontend/index.html`, `frontend/css/styles.css`, `frontend/auth/sesion.js` (nuevo), `frontend/ui/login.js` (nuevo), `frontend/ui/mensajes.js`, `frontend/api/mockApi.js`, `frontend/api/reportesApi.js`, `frontend/map/mapView.js`, `frontend/main.js`, `frontend/README.md`.
- Specs: nueva `frontend/panel-admin`; deltas de `frontend/estructura` y `frontend/visualizacion-estados`; limpieza de la sección no parseada de `frontend/estructura`.
- Sin cambios en `docs/api-contract.md`, `api/` ni `backend/`; se respetan los puntos 6, 7 y 8 del contrato.
- Sin dependencias nuevas: JavaScript puro, Leaflet y el mock existente.

## Fuera de alcance

- Subida, visualización o gestión de fotos.
- Registro público de administradores, recuperación de contraseña y refresh token.
- Roles adicionales, auditoría de acciones o historial de cambios.
- Filtros por tipo/estado y cambios en el contrato de la API.
