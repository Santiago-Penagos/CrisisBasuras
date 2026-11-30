# Spec Delta

## MODIFIED Requirements

### Requirement: Mostrar marcador temporal al hacer click en el mapa
The system SHALL display a temporary blue `L.circleMarker` at the map click location, removable by cancelling or submitting the form. `mapView.js` SHALL export `onMapClick`, `mostrarMarcadorTemporal`, `quitarMarcadorTemporal`, `centrarMapa` y `agregarReporte`.

#### Scenario: Click en mapa muestra marcador temporal
- **WHEN** el usuario hace click en el mapa
- **THEN** se muestra un `L.circleMarker` azul `#1565c0` en la posición clickada
- **Y** `onMapClick(callback)` entrega `{lat, lng}`

#### Scenario: Tocar otro punto mueve el marcador temporal
- **WHEN** el usuario hace click en otro lugar del mapa
- **THEN** `mostrarMarcadorTemporal({lat, lng})` mueve el marcador existente a la nueva posición y se actualizan las coordenadas en el formulario

#### Scenario: Cancelar quita el marcador temporal
- **WHEN** el usuario pulsa "Cancelar"
- **THEN** `onCancelar()` se invoca y `quitarMarcadorTemporal()` elimina el círculo azul

#### Scenario: El marcador temporal no se confunde con un estado
- **WHEN** el marcador temporal está visible junto a reportes en el mapa
- **THEN** su color azul `#1565c0` es distinto de los colores rojo, ámbar y verde usados por los estados

### Requirement: Popup reutilizable para reportes
The system SHALL use a single internal `construirPopup(reporte)` function in `mapView.js` that generates popup content from a reporte object, reusable for existing and new reportes. It SHALL show readable type and state labels, a dot with the state color, and `creado_en` formatted in Colombian Spanish, escaping all user-provided text to prevent XSS.

#### Scenario: Popup reutilizable
- **WHEN** `construirPopup(reporte)` es llamado con un objeto `{id, tipo, descripcion, estado, creado_en}`
- **THEN** retorna el HTML del popup con `id`, el tipo legible, la descripción, la etiqueta del estado y la fecha
- **Y** este mismo contenido se usa para los marcadores existentes (`renderReportes`) y el nuevo reporte creado

#### Scenario: Popup usa etiquetas legibles
- **WHEN** el popup muestra un reporte con `tipo: "escombros"` y `estado: "en_atencion"`
- **THEN** se lee "Escombros" y "En atención", no los valores crudos

#### Scenario: Popup muestra el color del estado
- **WHEN** el popup muestra un reporte con estado `reportado`
- **THEN** incluye un punto de color rojo `#d32f2f` junto a la etiqueta "Reportado"

#### Scenario: Fecha en formato colombiano
- **WHEN** `creado_en` es `"2026-11-24T20:30:00Z"`
- **THEN** el popup muestra la fecha y hora en formato `es-CO` correspondiente a `America/Bogota` (por ejemplo, "24 nov 2026, 3:30 p. m.")

#### Scenario: Fecha ausente o inválida
- **WHEN** `creado_en` falta, está vacío o no es una fecha válida
- **THEN** el popup muestra "—" en el campo de fecha y no falla

#### Scenario: Texto del usuario escapado (XSS)
- **WHEN** la `descripcion` de un reporte contiene `<b>hola</b>`
- **THEN** el popup muestra el texto literal `<b>hola</b>` sin interpretarlo como HTML (no aparece en negrita)

#### Scenario: Estado crudo no se interpola en estilos
- **WHEN** un reporte llega con un `estado` que contiene caracteres de HTML o comillas
- **THEN** el popup y el marcador usan la etiqueta "Desconocido" y el color gris `#7f8c8d`, sin inyectar el valor crudo en atributos de estilo
