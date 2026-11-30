# Design

## Context

Ver `proposal.md` para la motivación. El estado actual relevante:

- `frontend/map/mapView.js` crea marcadores en dos rutas distintas: `renderReportes` usa `L.marker` (`mapView.js:33-35`) y `agregarReporte` también (`mapView.js:69-72`). El marcador temporal es `L.circleMarker` naranja (`mapView.js:50-54`).
- `construirPopup` (`mapView.js:12-17`) muestra valores crudos y no incluye `creado_en`, aunque el GeoJSON del contrato sí lo trae en `properties` (`docs/api-contract.md:31-38`).
- `ui/formulario.js:21` define `TIPOS_VALIDOS` a mano y `index.html:32-35` repite las opciones del select.
- Frontend sin build: módulos ES nativos, Leaflet por CDN, mock/real con `USE_MOCK`. No hay framework ni test runner configurado.
- Restricción de capas: este cambio toca solo `/frontend`; `api/`, `backend/` y `docs/api-contract.md` no cambian.

## Goals / Non-Goals

**Goals:**
- Una sola definición de tipos/estados usada por formulario y mapa.
- Marcadores circulares coloreados por estado y un marcador temporal claramente distinto.
- Popup legible con fecha local de Colombia y texto escapado.
- Leyenda no intrusiva generada desde la misma definición de estados.

**Non-Goals:**
- Filtros, fotos y panel de administración.
- Íconos por tipo de residuo o `L.divIcon`.
- Cambiar el contrato de la API o los datos del mock.

## Decisions

- **`frontend/catalogos.js` como módulo de datos puros.** `TIPOS` guarda solo `{ etiqueta }`; `ESTADOS` guarda `{ etiqueta, color }`. Se exportan `TIPOS_VALIDOS = Object.keys(TIPOS)`, `infoTipo(valor)` e `infoEstado(valor)`. `infoEstado` devuelve `{ etiqueta: 'Desconocido', color: '#7f8c8d' }` para valores ausentes. Se descarta dar color a `TIPOS`: hoy no se pinta por tipo (YAGNI) y sería un dato sin consumidor. Alternativa descartada: una clase `Catalogo`; un objeto plano es suficiente (KISS) y cumple SRP.
- **`L.circleMarker` en lugar de `L.divIcon`.** Es vectorial, no necesita imágenes ni CSS de íconos, permite `fillColor`/`color` directos y un futuro `setStyle` si el admin cambia estados. `divIcon` se descarta para este cambio porque solo se requiere color y añadiría HTML/CSS y riesgo de escape. Se usa `radius: 9`, `weight: 2`, `color: '#ffffff'` y `fillOpacity: 0.9`.
- **Un único helper `crearMarcador(latlng, props)`.** Lo usan `renderReportes` (vía `pointToLayer`) y `agregarReporte`, eliminando la divergencia actual entre reportes cargados y el recién creado. El helper toma el color de `infoEstado(props.estado)`; nunca del valor crudo.
- **Marcador temporal azul `#1565c0`.** La paleta de estados es rojo/ámbar/verde; el azul queda fuera de ese eje y no se confunde con `en_atencion` (`#f9a825`). Se mantiene `L.circleMarker` y el comportamiento de mover/quitar existente.
- **Popup con etiquetas, punto de color y fecha.** `construirPopup` recibe `{ id, tipo, descripcion, estado, creado_en }`, traduce con `infoTipo`/`infoEstado`, agrega un punto con el color del estado y formatea la fecha con `Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Bogota' })`. Si la fecha falta o es inválida muestra "—". Se conserva `escaparHTML` para todo texto de la API. El color se obtiene del catálogo, así que un `estado` malicioso no se interpola en `style` (evita inyección de atributos).
- **Leyenda como `L.control({ position: 'topright' })`.** Se construye con `L.DomUtil.create` recorriendo `ESTADOS`; sin `innerHTML` y con `pointer-events: none`. Arriba a la derecha no choca con el zoom (arriba-izquierda), el botón de ubicación (abajo-derecha), la atribución (abajo-derecha) ni `#mensajes` (abajo al centro). Alternativa descartada: HTML estático en `index.html`, que duplicaría colores y etiquetas.
- **Select poblado desde el catálogo.** `iniciarFormulario` agrega las opciones desde `TIPOS` una sola vez; `index.html` deja solo el placeholder. `form.reset()` sigue volviendo al placeholder. La validación usa `TIPOS_VALIDOS` y construye el mensaje con las mismas claves, conservando el texto exigido por la spec.
- **`openspec/config.yaml`:** se ajusta la convención para indicar que los identificadores del frontend están en español, coherente con `formulario.js`, `mapView.js`, `mensajes.js` y `reportesApi.js`.

## Archivos por capa

| Capa | Archivo | Por qué |
|---|---|---|
| frontend | `frontend/catalogos.js` (nuevo) | Única fuente de tipos, estados, etiquetas y colores |
| frontend | `frontend/ui/formulario.js` | Validar y poblar el select desde el catálogo |
| frontend | `frontend/map/mapView.js` | Helper de marcador, colores, popup, fecha y leyenda |
| frontend | `frontend/index.html` | Quitar las opciones escritas a mano |
| frontend | `frontend/css/styles.css` | Estilos de la leyenda y ajuste del marcador si aplica |
| frontend | `frontend/README.md` | Documentar el catálogo y la leyenda |
| configuración | `openspec/config.yaml` | Convención de idioma de identificadores del frontend |
| api / backend | — | Sin cambios; el contrato se respeta |

## SOLID y regla de dependencias

- **SRP:** `catalogos.js` solo define datos y accesores; `formulario.js` solo gestiona el formulario; `mapView.js` solo el mapa.
- **OCP:** agregar un estado o tipo nuevo se hace en `catalogos.js`; los consumidores ya manejan etiqueta y fallback sin cambios.
- **DRY:** una fuente para validación, opciones del select, colores, etiquetas, popup y leyenda.
- **KISS:** objeto plano + funciones cortas, sin clases ni librerías nuevas.
- **Regla de dependencias:** todo el cambio vive en `/frontend` y no importa nada de `api/` ni `backend/`; se mantiene frontend -> API por HTTP/JSON.

## Risks / Trade-offs

- [Riesgo] El color es el único canal visual para el estado. Mitigación: la leyenda y el popup muestran la etiqueta textual ("En atención"), lo que cubre daltonismo sin agregar formas.
- [Riesgo] `Intl` puede variar el texto exacto de la fecha entre navegadores. Mitigación: la spec verifica formato `es-CO` y zona `America/Bogota`, no una cadena byte a byte.
- [Riesgo] Un estado desconocido podría ocultar información. Mitigación: se dibuja en gris con "Desconocido"; nunca se descarta el marcador.
- [Riesgo] La leyenda podría tapar controles en pantallas muy pequeñas. Mitigación: `topright` + caja compacta + `pointer-events: none`; se verifica en móvil.
- [Riesgo] Duplicar opciones del select al re-inicializar el formulario. Mitigación: poblar una sola vez dentro de `iniciarFormulario`, que se llama una vez al cargar.
- [Trade-off] Se descarta `divIcon` con íconos por tipo: más expresivo, pero más código y fuera de alcance.
- [Fuera de alcance] `ui/mensajes.js` sigue usando `innerHTML` para mensajes de error; no se toca en este cambio.

## Migration Plan

- Frontend estático: desplegar los archivos modificados; no hay migración de datos ni de API.
- Rollback: revertir los archivos de `frontend/` a la versión anterior; el mock y la API no cambian.

## Open Questions

Ninguna. Las decisiones de alcance (color solo en estados, `circleMarker`, leyenda arriba-derecha, fallback gris) quedaron resueltas antes de proponer.
