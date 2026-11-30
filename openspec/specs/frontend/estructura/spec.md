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

### Requirement: Mensajes sin interpretación de HTML
`ui/mensajes.js` SHALL mostrar los mensajes de carga, éxito y error como texto, sin interpretar HTML. Los datos de la API o del usuario SHALL NOT inyectarse como HTML.

#### Scenario: Mensaje con etiquetas HTML
- **WHEN** un mensaje contiene `<b>hola</b>`
- **THEN** la interfaz muestra el texto literal `<b>hola</b>` y no lo interpreta como HTML

#### Scenario: Error con contenido malicioso
- **WHEN** el detalle de un error de la API contiene `<img src=x onerror=alert(1)>`
- **THEN** la interfaz muestra el texto literal y no ejecuta el script
