# frontend/estructura Specification

## Purpose

Capacidad `frontend/estructura`: frontend en JavaScript puro con módulos ES donde config, API real/mock, mapView y mensajes están separados por capas, y mock/real son intercambiables mediante `USE_MOCK` sin tocar el resto del código. Cumple SOLID (DIP) y KISS "la solución más simple que funcione".

## Requirements

### Requirement: Estructura modular en JavaScript puro
The system SHALL provide a frontend structure using vanilla JavaScript ES modules where each module has a single responsibility.

#### Scenario: Config module exports only values
- **WHEN** `config.js` is imported
- **THEN** it provides `{ API_URL, USE_MOCK }` without importing any other modules

#### Scenario: api/index.js switches between mock and real API
- **WHEN** `USE_MOCK` is `true`
- **THEN** `api/index.js` imports `* as mockApi` from `./mockApi.js` and `* as reportesApi` from `./reportesApi.js` completely (sin import condicional) and exports `api = USE_MOCK ? mockApi : reportesApi`
- **THEN** `api` expone `getReportes`, `crearReporte`, `login`, `cambiarEstado` y `eliminarReporte`
- **WHEN** `USE_MOCK` is `false`
- **THEN** `api` es `reportesApi` con `getReportes`, `crearReporte`, `login`, `cambiarEstado` y `eliminarReporte`

#### Scenario: main.js imports only from api/index.js
- **WHEN** `main.js` starts
- **THEN** it imports `{ api } from './api/index.js'` and calls `api.getReportes()` to load reports

#### Scenario: main.js has single entry point
- **WHEN** `main.js` runs
- **THEN** it imports `{ api } from './api/index.js'`, `{ initMap, renderReportes } from './map/mapView.js'` and `{ showLoading, showError, showSuccess } from './ui/mensajes.js'`
- **THEN** it initializes the map and calls `api.getReportes()` to load reports

#### Scenario: auth/sesion.js only manages token state
- **WHEN** `auth/sesion.js` is imported
- **THEN** it exports `iniciarSesion`, `cerrarSesion`, `obtenerToken` and `estaAutenticado` without importing DOM, Leaflet or API modules

#### Scenario: mapView renders GeoJSON with Leaflet
- **WHEN** `mapView.js` receives `FeatureCollection` reportes
- **THEN** it uses `L.geoJSON(reportes, { pointToLayer: (f, l) => L.circleMarker(l, opciones) })` with the fill color from the report state and adds to map without manual coordinate conversion
- **THEN** Leaflet correctly places markers respecting GeoJSON `[lng, lat]` order

#### Scenario: mensajes.js shows loading and error states
- **WHEN** API request is in progress
- **THEN** `ui/mensajes.js` displays "Cargando..." message
- **WHEN** API returns error
- **THEN** `ui/mensajes.js` displays error message with appropriate detail

#### Scenario: mockApi returns FeatureCollection with 5 Bogotá reportes
- **WHEN** `mockApi.getReportes()` is called
- **THEN** it returns a `FeatureCollection` with exactly 5 features, each with `id`, `tipo`, `descripcion`, `estado`, `tiene_foto`, `creado_en` fields matching `docs/api-contract.md`
- **WHEN** `mockApi.getReportes()` is called
- **THEN** it simulates a 500ms delay with `await new Promise(r => setTimeout(r, 500))` before resolving

### Requirement: URL de foto resuelta por la capa api
La capa api SHALL exponer `urlFoto(id)` con la misma firma en `mockApi` y `reportesApi`, devolviendo una cadena lista para usar en `img.src`. `reportesApi` SHALL construirla con `API_URL` y la ruta `/api/v1/reportes/{id}/foto`; `mockApi` SHALL devolver la URL en memoria de la foto o una imagen de muestra. El resto del frontend SHALL NOT construir la URL a partir de `foto_url`.

#### Scenario: URL real con API_URL
- **WHEN** `USE_MOCK = false` y se llama `reportesApi.urlFoto(7)`
- **THEN** devuelve `${API_URL}/api/v1/reportes/7/foto`

#### Scenario: URL del mock para una foto subida
- **WHEN** `USE_MOCK = true` y se crea un reporte con foto
- **THEN** `mockApi.urlFoto(id)` devuelve el object URL creado con `URL.createObjectURL` para esa foto

#### Scenario: Imagen de muestra para reportes sembrados
- **WHEN** `USE_MOCK = true` y se pide `mockApi.urlFoto(id)` para un reporte sembrado con `tiene_foto: true`
- **THEN** devuelve una imagen de muestra válida para que la miniatura se pueda probar sin backend

#### Scenario: Misma firma en mock y API real
- **WHEN** cambia `USE_MOCK`
- **THEN** el código que consume `api.urlFoto(id)` sigue funcionando sin cambios

### Requirement: Mensajes sin interpretación de HTML
`ui/mensajes.js` SHALL mostrar los mensajes de carga, éxito y error como texto, sin interpretar HTML. Los datos de la API o del usuario SHALL NOT inyectarse como HTML.

#### Scenario: Mensaje con etiquetas HTML
- **WHEN** un mensaje contiene `<b>hola</b>`
- **THEN** la interfaz muestra el texto literal `<b>hola</b>` y no lo interpreta como HTML

#### Scenario: Error con contenido malicioso
- **WHEN** el detalle de un error de la API contiene `<img src=x onerror=alert(1)>`
- **THEN** la interfaz muestra el texto literal y no ejecuta el script

### Requirement: Avisos visuales claros y no obstructivos
El sistema SHALL mostrar los avisos globales con fondo rojo claro y borde rojo para error, fondo verde claro y borde verde para éxito, y fondo neutro para carga. Los avisos SHALL aparecer arriba al centro, debajo del header, sin tapar los controles de zoom, la leyenda, el botón de ubicación ni el formulario. Los errores SHALL mostrarse sin el prefijo "Error:".

#### Scenario: Aviso de error
- **WHEN** se muestra un error global
- **THEN** el aviso tiene fondo rojo claro y borde rojo, y el texto no empieza con "Error:"

#### Scenario: Aviso de éxito
- **WHEN** se muestra un éxito global
- **THEN** el aviso tiene fondo verde claro y borde verde

#### Scenario: Aviso de carga
- **WHEN** se muestra el estado de carga
- **THEN** el aviso tiene un fondo neutro distinto del rojo y del verde

#### Scenario: Posición en escritorio
- **WHEN** se muestra un aviso en una pantalla de escritorio
- **THEN** aparece arriba al centro, debajo del header, sin cubrir los controles de zoom, la leyenda, el botón de ubicación ni el formulario

#### Scenario: Posición en móvil
- **WHEN** se muestra un aviso en una pantalla de celular
- **THEN** aparece arriba al centro, debajo del header, sin cubrir los controles de zoom, la leyenda, el botón de ubicación ni el formulario

### Requirement: Avisos accesibles
El sistema SHALL exponer los avisos como una región viva con `role="status"`, `aria-live="polite"` y `aria-atomic="true"`. El contenido SHALL actualizarse con `textContent` o `replaceChildren`, nunca con `innerHTML`, y el botón "Reintentar" SHALL ser accesible por teclado.

#### Scenario: Región viva
- **WHEN** se inspecciona el contenedor de avisos
- **THEN** tiene `role="status"`, `aria-live="polite"` y `aria-atomic="true"`

#### Scenario: Anuncio de un aviso nuevo
- **WHEN** se muestra un aviso de carga, éxito o error
- **THEN** el texto del aviso se actualiza dentro de la región viva para que un lector de pantalla lo anuncie

#### Scenario: Reintento por teclado
- **WHEN** el aviso de error incluye el botón "Reintentar"
- **THEN** el botón se puede enfocar y activar con el teclado

### Requirement: Errores de red en español
El sistema SHALL traducir cualquier fallo de red de las llamadas a la API a un mensaje en español entendible para un ciudadano. `getReportes` SHALL usar el mismo tratamiento que las demás llamadas. Nunca se SHALL mostrar "Failed to fetch" ni otro texto técnico de red.

#### Scenario: Fallo de red al cargar reportes
- **WHEN** `getReportes` falla porque no hay conexión con el servidor
- **THEN** se muestra "No hay conexión con el servidor. Revisa tu conexión e intenta de nuevo." y no "Failed to fetch"

#### Scenario: Fallo de red en una acción
- **WHEN** crear un reporte, iniciar sesión, cambiar estado o eliminar falla porque no hay conexión
- **THEN** se muestra un mensaje de red en español entendible para un ciudadano

#### Scenario: Error sin detalle
- **WHEN** ocurre un error que no trae mensaje utilizable
- **THEN** se muestra un mensaje genérico en español que invita a intentar de nuevo

### Requirement: Auto-ocultado de éxito sin borrar avisos nuevos
El sistema SHALL ocultar un aviso de éxito después de 3 segundos y SHALL cancelar ese auto-ocultado cuando se muestra un aviso nuevo, para que un error posterior no sea borrado por un temporizador anterior.

#### Scenario: El éxito se oculta solo
- **WHEN** se muestra un aviso de éxito y no llega otro aviso
- **THEN** el aviso desaparece después de 3 segundos

#### Scenario: Un error reemplaza al éxito
- **WHEN** se muestra un error antes de que terminen los 3 segundos de un éxito anterior
- **THEN** el error permanece visible y el temporizador del éxito anterior no lo borra

#### Scenario: Una carga reemplaza al éxito
- **WHEN** se muestra un estado de carga antes de que terminen los 3 segundos de un éxito anterior
- **THEN** la carga permanece visible y el temporizador del éxito anterior no la borra
