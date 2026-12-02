# Proposal

## Why

El contrato de la API ya permite adjuntar una foto opcional al crear un reporte y servirla en `GET /reportes/{id}/foto`, pero el frontend todavía no la captura ni la muestra. Sin foto, un ciudadano no puede evidenciar el punto y un administrador pierde contexto para priorizar. Aprovechamos que el backend real ya cumple el contrato para cerrar esa brecha solo en `frontend/`.

## What Changes

- El formulario de creación agrega un campo de foto opcional (`input type="file"`, `accept="image/jpeg,image/png,image/webp"`, sin `capture`), con vista previa, botón para quitarla y errores por campo en `#error-foto`.
- `validarReporte` sigue siendo pura e incluye la foto: valida solo por MIME (JPG/PNG/WEBP) y tamaño máximo de `5 * 1024 * 1024` bytes, rechazando HEIC con un mensaje claro en español.
- El `FormData` incluye `foto` solo cuando existe; un 400 del backend por foto inválida se muestra en el formulario sin cerrarlo.
- La vista previa revoca su object URL al reemplazar, quitar y cerrar el formulario.
- La capa api expone `urlFoto(id)`: `reportesApi` devuelve `${API_URL}/api/v1/reportes/{id}/foto`; `mockApi` devuelve el object URL guardado en un `Map` o una imagen de muestra. Misma firma en ambos (Liskov).
- `mockApi` guarda las fotos nuevas en memoria con `URL.createObjectURL` y genera imágenes de muestra para los reportes sembrados con `tiene_foto`.
- El popup muestra una miniatura cuando `tiene_foto || foto_url` (cubre `renderReportes`, `agregarReporte` y `actualizarReporte`): `img` con `loading="lazy"`, `decoding="async"`, `alt` construido con la etiqueta del tipo e id, y un enlace `target="_blank" rel="noopener noreferrer"` para abrir la foto completa.
- Si la imagen falla, se reemplaza por el texto "Foto no disponible". Todo se construye con DOM y `textContent`; sin `innerHTML`.
- `main.js` inyecta `urlFoto` en `mapView`, que no importa `api`.

## Pensamiento computacional

- **Descomposición**: (1) selección y validación del archivo en el formulario; (2) transporte multipart; (3) resolución de la URL de la foto según mock o API real; (4) render de la miniatura en el popup; (5) manejo de fallos de carga.
- **Patrones reutilizados**: función pura de validación existente (`validarReporte`), `FormData` existente, switch mock/real de `api/index.js`, construcción de popup con DOM ya usada en `mapView.js`.
- **Abstracción**: el popup solo necesita `id` y un booleano "tiene foto"; ignora si la imagen viene de un blob local o de HTTP. `urlFoto(id) -> string` oculta esa diferencia.
- **Algoritmo**: al elegir archivo → validar MIME y tamaño → si es válido, crear object URL y mostrar vista previa; si no, mostrar error y bloquear submit. Al enviar → validar todo → agregar `foto` al `FormData` solo si existe → enviar. Al pintar el popup → si `tiene_foto || foto_url`, crear enlace e imagen con `src = urlFoto(id)`; en `error`, reemplazar por texto de respaldo.

## Fuera del alcance

- Editar o borrar solo la foto de un reporte existente.
- Varias fotos por reporte.
- Cambios de despliegue, backend o contrato de la API.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `frontend/crear-reporte`: el formulario incorpora foto opcional con validación, vista previa y envío multipart; el popup muestra miniatura con respaldo ante error; el mock guarda y devuelve la foto creada.
- `frontend/estructura`: la interfaz api expone `urlFoto(id)` con la misma firma en `mockApi` y `reportesApi`, y el mock mantiene las fotos en memoria.

## Impact

- `frontend/index.html`: campo de foto, vista previa y contenedor de error.
- `frontend/ui/formulario.js`: validación de foto, vista previa, ciclo de object URL y `FormData`.
- `frontend/api/reportesApi.js`: `urlFoto`.
- `frontend/api/mockApi.js`: `urlFoto`, `Map` de fotos, imágenes de muestra y `crearReporte` con foto.
- `frontend/map/mapView.js`: resolución inyectada de URL y miniatura segura en el popup.
- `frontend/main.js`: inyección de `api.urlFoto` en `mapView`.
- `frontend/css/styles.css`: estilos de vista previa y miniatura.
- `frontend/README.md`: documentación del campo de foto y del comportamiento mock/real.
