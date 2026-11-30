# Spec Delta

## MODIFIED Requirements

### Requirement: Estructura modular en JavaScript puro
The system SHALL provide a frontend structure using vanilla JavaScript ES modules where each module has a single responsibility.

#### Scenario: Config module exports only values
- **WHEN** `config.js` is imported
- **THEN** it provides `{ API_URL, USE_MOCK }` without importing any other modules

#### Scenario: api/index.js switches between mock and real API
- **WHEN** `USE_MOCK` is `true`
- **THEN** `api/index.js` imports `* as mockApi` from `./mockApi.js` and `* as reportesApi` from `./reportesApi.js` completely (sin import condicional) and exports `api = USE_MOCK ? mockApi : reportesApi`
- **THEN** `api` expone tanto `getReportes` como `crearReporte`
- **WHEN** `USE_MOCK` is `false`
- **THEN** `api` es `reportesApi` con `getReportes` y `crearReporte`

#### Scenario: main.js imports only from api/index.js
- **WHEN** `main.js` starts
- **THEN** it imports `{ api } from './api/index.js'` and calls `api.getReportes()` to load reports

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
