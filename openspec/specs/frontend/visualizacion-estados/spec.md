# frontend/visualizacion-estados Specification

## Purpose

La visualización de estados permite que cualquier persona entienda de un vistazo el estado de cada reporte mediante colores, etiquetas legibles y una leyenda, con un comportamiento predecible ante valores desconocidos.

## Requirements

### Requirement: Color de marcador según estado
The system SHALL render each report marker as a circular marker with a white border and a fill color determined by its state: `reportado` rojo `#d32f2f`, `en_atencion` ámbar `#f9a825`, `limpiado` verde `#2e7d32`. Both existing and newly created reports SHALL use the same marker creation behavior.

#### Scenario: Reporte reportado se pinta rojo
- **WHEN** un reporte tiene estado `reportado`
- **THEN** su marcador circular usa relleno `#d32f2f` con borde blanco

#### Scenario: Reporte en atención se pinta ámbar
- **WHEN** un reporte tiene estado `en_atencion`
- **THEN** su marcador circular usa relleno `#f9a825` con borde blanco

#### Scenario: Reporte limpiado se pinta verde
- **WHEN** un reporte tiene estado `limpiado`
- **THEN** su marcador circular usa relleno `#2e7d32` con borde blanco

#### Scenario: Reporte recién creado usa el mismo color
- **WHEN** se crea un reporte con estado `reportado`
- **THEN** el marcador agregado al mapa usa el mismo color y el mismo comportamiento que los reportes existentes

### Requirement: Etiquetas legibles de tipo y estado
The system SHALL display type and state as human-readable Spanish labels ("Basura", "Escombros", "Llantas", "Otro"; "Reportado", "En atención", "Limpiado") instead of the raw API values.

#### Scenario: Estado se muestra como "En atención"
- **WHEN** un reporte tiene estado `en_atencion`
- **THEN** la interfaz muestra "En atención" y nunca el valor crudo `en_atencion`

#### Scenario: Tipo se muestra como "Escombros"
- **WHEN** un reporte tiene tipo `escombros`
- **THEN** la interfaz muestra "Escombros" y nunca el valor crudo `escombros`

### Requirement: Valores desconocidos no rompen la visualización
The system SHALL render a report whose state or type is not in the known catalog using a gray marker `#7f8c8d` and the label "Desconocido", without discarding the report or failing.

#### Scenario: Estado desconocido
- **WHEN** un reporte llega con un estado que no es `reportado`, `en_atencion` ni `limpiado`
- **THEN** su marcador se pinta gris `#7f8c8d` y la etiqueta visible del estado es "Desconocido"

#### Scenario: Tipo desconocido
- **WHEN** un reporte llega con un tipo que no es `basura`, `escombros`, `llantas` ni `otro`
- **THEN** la etiqueta visible del tipo es "Desconocido"

#### Scenario: El reporte desconocido sigue visible
- **WHEN** un reporte tiene un estado o tipo desconocido
- **THEN** el marcador se agrega al mapa y su popup se puede abrir

### Requirement: Leyenda de colores
The system SHALL show a small legend in the top-right corner of the map listing the three known states with their colors and labels, built from the same state definitions, without covering the zoom controls, the location button or the messages area.

#### Scenario: Leyenda muestra los tres estados
- **WHEN** el mapa termina de inicializarse
- **THEN** la leyenda muestra "Reportado" rojo, "En atención" ámbar y "Limpiado" verde en la esquina superior derecha

#### Scenario: Leyenda no interfiere con el mapa
- **WHEN** el usuario interactúa con el mapa
- **THEN** la leyenda no captura clics ni tapa los controles de zoom, el botón de ubicación ni el área de mensajes

#### Scenario: Leyenda ignora estados desconocidos
- **WHEN** la API envía un estado desconocido
- **THEN** la leyenda sigue mostrando solo los tres estados conocidos

### Requirement: Tipos y estados consistentes entre formulario y mapa
The system SHALL use a single authoritative definition of allowed types and states so the form options, the validation and the map labels stay consistent.

#### Scenario: Opciones del formulario coinciden con los tipos permitidos
- **WHEN** el formulario de reporte se abre
- **THEN** el select ofrece exactamente Basura, Escombros, Llantas y Otro, además del placeholder

#### Scenario: Validación rechaza tipos fuera del catálogo
- **WHEN** se envía un tipo que no está en el catálogo
- **THEN** la validación lo rechaza con el mensaje que lista los cuatro tipos permitidos

### Requirement: Actualización del estado en el mapa
El sistema SHALL actualizar el color del marcador y el contenido del popup para reflejar el estado actual de un reporte después de un cambio hecho por el administrador, sin recargar la página.

#### Scenario: El marcador cambia de color sin recargar
- **WHEN** el administrador cambia un reporte de `reportado` a `limpiado`
- **THEN** el marcador cambia a verde `#2e7d32` sin recargar la página

#### Scenario: El popup refleja el estado nuevo
- **WHEN** el administrador cambia el estado de un reporte
- **THEN** el popup muestra la etiqueta y el punto de color del nuevo estado y el select queda con ese valor

#### Scenario: El color y la etiqueta siguen el catálogo
- **WHEN** el nuevo estado es `en_atencion`
- **THEN** el marcador usa ámbar `#f9a825` y el popup muestra "En atención"
