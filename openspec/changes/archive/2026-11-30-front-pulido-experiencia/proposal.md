# Proposal

## Why

La carga inicial y los avisos globales del frontend no están preparados para el plan gratuito de Render ni para un ciudadano: los errores de red aparecen en inglés, todos los avisos se ven iguales y abajo, y una API dormida puede dejar la pantalla cargando sin explicación ni salida. Además, los modales no se pueden cerrar con `Esc` y el foco no vuelve a un lugar lógico.

## What Changes

- Avisos globales con color y jerarquía: error rojo claro, éxito verde claro y carga neutra; sin prefijo `"Error: "`, arriba al centro y sin tapar zoom, leyenda, botón de ubicación ni formulario.
- Errores de red traducidos al español en la capa API, incluido `getReportes`; nunca se muestra `Failed to fetch`.
- Carga inicial con aviso de “El servidor está despertando…” a los 5 segundos, timeout máximo de 75 segundos y botón “Reintentar”.
- Cada intento de carga lleva un número para ignorar respuestas tardías de intentos anteriores y evitar renderizados dobles.
- Accesibilidad básica: `Esc` cierra el modal de reporte por el mismo camino que “Cancelar” y cierra el login; al cerrar, el foco vuelve al elemento de origen o al mapa. Los avisos usan `role="status"`, `aria-live="polite"` y `aria-atomic="true"`.
- El mock conserva un retraso configurable para pruebas manuales de lentitud, con `RETRASO_GET_REPORTES_MS` por defecto en 500 ms.
- Sin framework de pruebas nuevo: la verificación sigue siendo manual con el mock y el navegador.

### Pensamiento computacional

**Descomposición**

- Presentación de avisos: un solo componente visual para carga, éxito y error.
- Traducción de errores: la capa API convierte fallos de transporte en errores con mensaje ciudadano.
- Carga inicial: una máquina de estados pequeña con tres fases (cargando, despertando, fallo con reintento).
- Accesibilidad: comportamiento de teclado y foco dentro de cada modal.
- Pruebas manuales: el mock simula lentitud sin agregar infraestructura.

**Patrones reutilizados**

- Composición: `main.js` conecta API, carga inicial, mapa y mensajes; los módulos no se conocen entre sí.
- Inyección de dependencia simple: `ui/cargaInicial.js` recibe la función de carga, no importa la API.
- Estado explícito: número de intento para descartar respuestas viejas.
- Presentación segura: nodos DOM y `textContent`, nunca HTML interpolado.

**Abstracción**

- Lo que importa de una carga: si sigue en curso, cuánto tiempo lleva, si terminó bien o falló, y qué intento es el vigente.
- Lo que no importa para la UI: si la respuesta vino del mock o de la API real, o si el error fue de red, timeout o validación; la UI solo recibe un mensaje y una acción opcional.
- Lo que importa de un aviso: tipo visual, texto y acción opcional; no su origen técnico.

**Algoritmo**

1. `main.js` inicia la carga y delega el control del tiempo a `ui/cargaInicial.js`.
2. Se muestra “Cargando…” y se programa el aviso de despertar a los 5 s.
3. Se ejecuta la carga con un número de intento y se compite contra el timeout de 75 s.
4. Si responde el intento vigente, se renderizan los reportes y se muestra el éxito.
5. Si falla o vence el tiempo, se muestra un aviso claro con “Reintentar”; al pulsarlo se repite el ciclo con un intento nuevo.
6. Cualquier respuesta de un intento anterior se ignora.
7. En paralelo, los modales escuchan `Esc` y restauran el foco; los avisos se anuncian por `aria-live`.

## Capabilities

### New Capabilities

- `frontend/carga-inicial`: controla el estado de la carga inicial, el aviso de servidor despertando, el tiempo máximo y el reintento.

### Modified Capabilities

- `frontend/estructura`: cambia la presentación de avisos y la traducción de errores de red; se agrega el comportamiento accesible de los avisos.
- `frontend/crear-reporte`: se agrega el cierre con `Esc` y el retorno de foco del modal de reporte.
- `frontend/panel-admin`: se agrega el cierre con `Esc` y el retorno de foco del modal de login.

## Impact

- Nuevo: `frontend/ui/cargaInicial.js`.
- Modificados: `frontend/ui/mensajes.js`, `frontend/main.js`, `frontend/api/reportesApi.js`, `frontend/api/mockApi.js`, `frontend/ui/formulario.js`, `frontend/ui/login.js`, `frontend/index.html`, `frontend/css/styles.css` y `frontend/README.md`.
- Sin cambios en `api/`, `backend/`, `docs/api-contract.md`, fotos ni despliegue.
- Sin dependencias nuevas ni framework de pruebas.

## Out of Scope

- Fotos.
- Despliegue.
- Focus trap completo en los modales.
- Cambios en el contrato de la API.
- Pruebas automatizadas o incorporación de un test runner.
- Cambios en el backend o en la API.
