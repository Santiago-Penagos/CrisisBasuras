# Design

## Context

Ver `proposal.md - Why`. El contrato ya soporta la foto (`docs/api-contract.md`, puntos 2–5) y el backend real ya cumple: multipart con campo `foto`, MIME `image/jpeg`, `image/png`, `image/webp`, máximo `5 * 1024 * 1024` bytes, `400` si es inválida, `GET /reportes/{id}/foto`, `tiene_foto` en el GeoJSON y `foto_url` relativo en el detalle.

El frontend actual tiene tres caminos que alimentan el popup con formas distintas de reporte: `renderReportes` usa `feature.properties` (con `tiene_foto`), mientras `agregarReporte` y `actualizarReporte` usan el objeto detalle (con `foto_url`). `config.js` ya expone `API_URL` resuelta por hostname, y `api/index.js` ya intercambia mock y real con la misma interfaz.

## Goals / Non-Goals

**Goals:**
- Capturar una foto opcional, validarla en cliente con la misma regla que el servidor y enviarla en el `FormData`.
- Resolver la URL de la foto mediante una interfaz única mock/real e inyectarla en la capa de mapa.
- Mostrar la miniatura en el popup para las tres formas de reporte, con respaldo ante error de carga.
- Mantener `mapView` sin dependencia de `api` y todo el popup construido con DOM.

**Non-Goals:**
- Editar o borrar solo la foto, varias fotos por reporte y despliegue.
- Cambios de contrato, api o backend.
- Lightbox propio, recorte, compresión o rotación en cliente.

## Decisions

### 1. `urlFoto(id)` en la capa api, inyectada en `mapView`

`reportesApi.urlFoto(id)` devuelve `${API_URL}/api/v1/reportes/${id}/foto`; `mockApi.urlFoto(id)` devuelve el object URL en memoria o la imagen de muestra. Misma firma `(id) -> string` en ambos módulos: Liskov. `main.js` pasa `api.urlFoto` a `mapView`; `mapView` no importa `api`.

- Por qué: en producción frontend y API están en dominios distintos, y `foto_url` es relativo. Construir con `API_URL` evita URLs rotas y mantiene el mock intercambiable.
- Alternativa descartada: resolver `foto_url` con `new URL(foto_url, API_URL)` dentro de `mapView`. Falla porque el GeoJSON no trae `foto_url`; obligaría a pedir el detalle al abrir cada popup (más peticiones y estados).
- Alternativa descartada: que `mapView` importe `api` directamente. Funciona, pero acopla presentación con el switch mock/real y rompe la inyección de dependencias ya usada en el resto del código.

### 2. Normalización de "tiene foto"

El popup decide con `Boolean(reporte.tiene_foto || reporte.foto_url)` y siempre usa `urlFoto(reporte.id)`, ignorando el valor de `foto_url` para construir la URL. Así funciona en los tres caminos: GeoJSON (`tiene_foto`), recién creado y actualizado por admin (`foto_url`).

- Alternativa descartada: unificar todas las fuentes a un solo campo. Requeriría tocar la api o normalizar en varios puntos; con una expresión booleana en el popup es suficiente (KISS).

### 3. Fotos en memoria en el mock

`mockApi` mantiene `fotosPorId = new Map()` con el object URL de cada foto subida (`URL.createObjectURL(formData.get('foto'))`), marca `tiene_foto` en el feature y devuelve `foto_url` con la ruta del contrato. Para los reportes sembrados con `tiene_foto: true` genera imágenes de muestra (Blob/data URI) al inicializar, de modo que la miniatura se pueda probar sin backend.

- Por qué: el mock debe respetar el contrato y ser indistinguible para el consumidor.
- Alternativa descartada: dejar los sembrados con `tiene_foto: true` pero sin imagen. Mostraría siempre "Foto no disponible" y no permitiría probar el caso feliz.

### 4. Validación y vista previa en el formulario

`validarReporte(datos)` sigue pura: recibe también `foto` y valida solo MIME (`image/jpeg`, `image/png`, `image/webp`) y tamaño (`5 * 1024 * 1024`), sin respaldo por extensión. HEIC se rechaza con el mensaje acordado. Los errores van a `#error-foto` reutilizando `mostrarErrores`. La vista previa crea su propio object URL y lo revoca al reemplazar, quitar o cerrar el formulario.

- Por qué: una sola fuente de validación y mensajes por campo, coherente con el backend, que sigue siendo la autoridad.
- Alternativa descartada: validar por extensión cuando `file.type` viene vacío. El usuario confirmó validación solo por MIME; se documenta el riesgo en el README.
- El `FormData` agrega `foto` solo si existe; no se toca el `Content-Type` en `reportesApi`, así el navegador pone el boundary del multipart.

### 5. Popup con DOM, sin `innerHTML`

La miniatura se construye como `div` contenedor → `a` (`href` y `target`/`rel` asignados como propiedades) → `img` (`src` como propiedad, `loading="lazy"`, `decoding="async"`). El `alt` usa la etiqueta del tipo del catálogo y el id, nunca la descripción. En `error` se oculta la imagen y se agrega un texto con `textContent`: "Foto no disponible".

- Por qué: cumple la regla de seguridad existente (nada de datos de usuario en HTML/atributos interpolados) y la accesibilidad de la miniatura.
- Alternativa descartada: plantilla HTML con `innerHTML`. Prohibida por las specs y abriría XSS.
- Alternativa descartada: lightbox modal. Añade DOM, foco y teclado; una pestaña nueva con `rel="noopener noreferrer"` es suficiente (KISS).

### 6. Archivos tocados por capa

- `frontend/index.html`: label, `input type="file"` con `accept` y sin `capture`, contenedor de vista previa, botón quitar y `#error-foto`.
- `frontend/ui/formulario.js`: referencias al campo, validación de foto, vista previa y ciclo de object URL, `FormData`.
- `frontend/api/reportesApi.js`: `urlFoto` con `API_URL`.
- `frontend/api/mockApi.js`: `urlFoto`, `Map` de fotos, imágenes de muestra y `crearReporte` con foto.
- `frontend/map/mapView.js`: resolver de URL inyectado y miniatura segura en `construirPopup`.
- `frontend/main.js`: inyección de `api.urlFoto` en `mapView`.
- `frontend/css/styles.css`: estilos de vista previa y miniatura.
- `frontend/README.md`: uso del campo de foto y diferencias mock/real.
- `/api` y `/backend`: sin cambios; el contrato ya cubre el comportamiento.

### 7. SOLID y regla de dependencias

- **SRP**: formulario valida y previsualiza; `mockApi`/`reportesApi` resuelven la URL; `mapView` solo presenta.
- **LSP**: `urlFoto(id)` y `crearReporte(formData)` mantienen la misma firma y forma de retorno en mock y real.
- **DIP**: `mapView` depende del resolver inyectado, no de la implementación de api.
- **Regla de capas**: todo el cambio vive en `frontend/`; no se importa `api` ni `backend` desde el frontend, y `mapView` no importa `api`.

## Risks / Trade-offs

- [Imágenes en popups cerrados] → El nodo se crea con `bindPopup` pero queda desconectado del documento; `loading="lazy"` evita cargar todas las fotos al pintar el mapa. Si algún navegador cargara de más, se puede diferir `src` en `popupopen`, pero no se implementa por KISS.
- [HEIC en iPhone] → Se rechaza por MIME con mensaje claro que indica elegir "Más compatible"; documentado en README y en el mensaje.
- [`file.type` vacío] → Se rechaza por no coincidir con los MIME permitidos; el backend también lo rechazaría con 400, cuyo mensaje se muestra en el formulario.
- [Fuga de object URLs] → Se revoca la vista previa al reemplazar, quitar y cerrar. Las del mock viven lo que dura la sesión, aceptable para un mock.
- [Render dormido o foto eliminada] → El `GET` de la imagen puede fallar; `onerror` muestra "Foto no disponible" sin romper el popup.
- [Peso del archivo en memoria] → El límite de 5 MiB se valida antes de crear la vista previa; no se procesa la imagen en cliente.
- [Diferencias de redondeo del límite] → Cliente y backend usan `5 * 1024 * 1024`; el servidor sigue siendo la autoridad y un 400 se muestra en el formulario.

## Migration Plan

Sin migración de datos ni despliegue: cambio solo de frontend. Revertir consiste en volver a los archivos anteriores; el mock y la API real no cambian de contrato.

## Open Questions

Ninguna pendiente que afecte specs, enfoque o tareas.
