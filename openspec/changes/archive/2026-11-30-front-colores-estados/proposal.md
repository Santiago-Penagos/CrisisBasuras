# Proposal

## Why

Hoy todos los reportes se dibujan con el pin azul por defecto de Leaflet y el popup muestra valores crudos (`en_atencion`, `escombros`) y la fecha en ISO/UTC. El ciudadano no puede distinguir de un vistazo el estado de cada punto ni leer el detalle con comodidad. Además, la lista de tipos y estados está repetida entre `index.html`, `ui/formulario.js` y `map/mapView.js`, lo que hace fácil que se desincronicen.

## What Changes

- Nuevo módulo `frontend/catalogos.js` como única fuente de `TIPOS` (valor + etiqueta) y `ESTADOS` (valor + etiqueta + color), con `TIPOS_VALIDOS`, `infoTipo` e `infoEstado` y fallback "Desconocido" gris `#7f8c8d`.
- `ui/formulario.js` usa el catálogo para validar y para llenar el `<select>`; se eliminan las `<option>` escritas a mano en `index.html` (queda solo el placeholder).
- `map/mapView.js` usa un único helper `crearMarcador` (compartido por `renderReportes` y `agregarReporte`) que crea `L.circleMarker` con borde blanco y color según `infoEstado`; el estado crudo nunca se interpola en estilos.
- Marcador temporal pasa de naranja a azul `#1565c0` para no confundirse con el ámbar de `en_atencion`.
- Popup con etiquetas legibles, punto de color del estado y `creado_en` formateada con `Intl.DateTimeFormat` `es-CO` y `timeZone: "America/Bogota"` ("—" si falta o es inválida), conservando el escape de texto (`escaparHTML`).
- Leyenda pequeña arriba a la derecha con `L.control` construida con `L.DomUtil` desde `ESTADOS`, sin `innerHTML`, que no tapa zoom, botón de ubicación ni mensajes.
- Se actualiza `openspec/config.yaml` para aclarar que los identificadores de código del frontend están en español, en coherencia con lo ya implementado.

**BREAKING**: no hay cambios de contrato ni de datos; solo presentación del frontend.

## Pensamiento computacional

- **Descomposición**: catálogo de presentación (datos puros) | formulario (validación + select) | mapa (marcadores + popup + leyenda) | configuración de proyecto.
- **Patrones reutilizados**: módulo de constantes compartido (single source of truth), función de fallback por defecto, helper único de creación de marcador, control de Leaflet para la leyenda.
- **Abstracción**: importan `valor`, `etiqueta` y `color`; se ignoran detalles visuales concretos en el resto de módulos. Un estado/tipo desconocido se reduce a "Desconocido" gris.
- **Algoritmo**:
  1. Cargar catálogo.
  2. Al iniciar el formulario, poblar el `<select>` desde `TIPOS` y validar contra `TIPOS_VALIDOS`.
  3. Al iniciar el mapa, crear la leyenda recorriendo `ESTADOS`.
  4. Al renderizar cada feature, obtener `infoEstado(properties.estado)`, crear un `circleMarker` y enlazar el popup.
  5. En el popup, traducir tipo/estado, formatear `creado_en` a es-CO y escapar todo texto de la API.
  6. Si llega un estado/tipo desconocido, pintar gris y etiquetar "Desconocido" sin romper el render.

## Capabilities

### New Capabilities

- `frontend/visualizacion-estados`: colores de marcadores por estado, leyenda de colores y catálogo único de tipos/estados con fallback para valores desconocidos.

### Modified Capabilities

- `frontend/crear-reporte`: el marcador temporal deja de ser naranja y pasa a azul; el popup incluye etiquetas legibles, punto de color y fecha `creado_en` formateada.
- `frontend/estructura`: el render de reportes deja de usar `L.marker` y pasa a `L.circleMarker` con color según estado.

## Impact

- Código: `frontend/catalogos.js` (nuevo), `frontend/ui/formulario.js`, `frontend/map/mapView.js`, `frontend/index.html`, `frontend/css/styles.css`, `frontend/README.md`.
- Sin cambios en `docs/api-contract.md`, `api/` ni `backend/`: los campos y valores del contrato se respetan.
- Configuración: `openspec/config.yaml` (convención de idioma de identificadores del frontend).

## Fuera de alcance

- Filtros por tipo o estado.
- Subida, visualización o gestión de fotos.
- Panel de administración, login, cambio de estado y eliminación de reportes.
- Cambios en la API o en el contrato.
