# Spec Delta

## ADDED Requirements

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
