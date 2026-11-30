# Spec Delta

## ADDED Requirements

### Requirement: Cierre del formulario de reporte con Esc
El sistema SHALL cerrar el modal de reporte cuando el usuario pulse `Esc` y el modal esté abierto. El cierre por `Esc` SHALL ejecutar el mismo camino que el botón "Cancelar": cerrar el modal, limpiar el formulario y quitar el marcador temporal. Si el modal está cerrado, `Esc` SHALL NOT tener efecto sobre el formulario.

#### Scenario: Esc con el formulario abierto
- **WHEN** el modal de reporte está abierto y el usuario pulsa `Esc`
- **THEN** el modal se cierra, el formulario se limpia y el marcador temporal desaparece

#### Scenario: Esc con foco en un campo
- **WHEN** el foco está en el select o en la descripción y el usuario pulsa `Esc`
- **THEN** el modal se cierra por el mismo camino que "Cancelar"

#### Scenario: Esc con el formulario cerrado
- **WHEN** el modal de reporte está cerrado y el usuario pulsa `Esc`
- **THEN** no ocurre ningún cambio en el formulario ni en el marcador temporal

### Requirement: Retorno de foco del formulario de reporte
El sistema SHALL devolver el foco a un lugar lógico cuando se cierre el modal de reporte, tanto por "Cancelar", por `Esc` como después de crear un reporte. Si el modal se abrió desde un elemento de la interfaz, el foco SHALL volver a ese elemento; si se abrió desde un clic en el mapa, SHALL volver al mapa.

#### Scenario: Foco devuelto al botón de ubicación
- **WHEN** el formulario se abrió con el botón "Usar mi ubicación" y se cierra
- **THEN** el foco vuelve al botón "Usar mi ubicación"

#### Scenario: Foco devuelto al mapa
- **WHEN** el formulario se abrió con un clic en el mapa y se cierra
- **THEN** el foco vuelve al contenedor del mapa

#### Scenario: Foco después de crear
- **WHEN** el reporte se crea correctamente y el modal se cierra
- **THEN** el foco vuelve al lugar lógico de origen y no queda dentro del modal oculto
