# Spec Delta

## ADDED Requirements

### Requirement: Foto opcional en el formulario de reporte
El formulario de creación SHALL ofrecer un campo de foto opcional de tipo archivo con `accept="image/jpeg,image/png,image/webp"` y sin `capture`. La validación SHALL seguir siendo pura en `validarReporte(datos)`, validar la foto solo por MIME (JPG, PNG o WEBP) y por tamaño máximo de `5 * 1024 * 1024` bytes, mostrar los errores por campo en `#error-foto`, y agregar `foto` al `FormData` solo cuando exista.

#### Scenario: Reporte sin foto
- **WHEN** el usuario completa los demás campos y no selecciona foto
- **THEN** `validarReporte` retorna válido y el `FormData` no incluye el campo `foto`

#### Scenario: Foto válida agregada al FormData
- **WHEN** el usuario selecciona un archivo JPG, PNG o WEBP de hasta 5 MiB y envía el formulario
- **THEN** la validación pasa y el `FormData` incluye la foto en el campo `foto`

#### Scenario: Formato no permitido
- **WHEN** el usuario selecciona un archivo cuyo MIME no es JPG, PNG ni WEBP, por ejemplo HEIC
- **THEN** se muestra en `#error-foto` "Formato no compatible. Usa JPG, PNG o WEBP; en iPhone puedes elegir 'Más compatible' en Ajustes > Cámara > Formatos" y no se envía el formulario

#### Scenario: Foto demasiado grande
- **WHEN** el usuario selecciona una foto de más de `5 * 1024 * 1024` bytes
- **THEN** se muestra en `#error-foto` un mensaje que indica que la foto no puede superar los 5 MB y no se envía el formulario

#### Scenario: Vista previa antes de enviar
- **WHEN** el usuario selecciona una foto válida
- **THEN** el formulario muestra una vista previa local de la imagen antes de enviarla

#### Scenario: Quitar la foto seleccionada
- **WHEN** el usuario pulsa el botón para quitar la foto
- **THEN** la vista previa desaparece, el campo archivo queda vacío, el error de foto se limpia y el `FormData` ya no incluye `foto`

#### Scenario: La vista previa libera su object URL
- **WHEN** el usuario reemplaza la foto, la quita o se cierra el formulario
- **THEN** el object URL usado para la vista previa se revoca

#### Scenario: Error del backend por la foto
- **WHEN** el backend responde 400 por una foto inválida
- **THEN** el mensaje de error se muestra en el formulario y el modal se mantiene abierto conservando los datos

### Requirement: Miniatura de foto en el popup
El popup SHALL mostrar una miniatura cuando el reporte tenga foto, entendido como `tiene_foto` verdadero o `foto_url` no nulo, para cubrir los reportes que vienen del GeoJSON, los recién creados y los actualizados por el administrador. La imagen SHALL obtener su URL con `urlFoto(id)`.

#### Scenario: Reporte del GeoJSON con foto
- **WHEN** un reporte de `renderReportes` tiene `tiene_foto: true`
- **THEN** su popup muestra una miniatura cargada desde `urlFoto(id)`

#### Scenario: Reporte creado o actualizado con foto
- **WHEN** un reporte de `agregarReporte` o `actualizarReporte` tiene `foto_url` no nulo
- **THEN** su popup muestra una miniatura cargada desde `urlFoto(id)`

#### Scenario: Reporte sin foto
- **WHEN** un reporte no tiene `tiene_foto` verdadero ni `foto_url`
- **THEN** su popup no muestra imagen ni enlace de foto

### Requirement: Acceso seguro a la foto completa
La miniatura SHALL construirse con DOM y `textContent`, sin `innerHTML`, asignando `src` y `href` como propiedades. La imagen SHALL usar `loading="lazy"`, `decoding="async"` y un `alt` con la etiqueta del tipo y el id, nunca con la descripción del usuario. Al tocarla SHALL abrir la foto completa en una pestaña nueva; si falla la carga SHALL mostrar un texto de respaldo.

#### Scenario: Abrir la foto completa
- **WHEN** el usuario toca la miniatura
- **THEN** la foto se abre en una pestaña nueva mediante un enlace con `target="_blank"` y `rel="noopener noreferrer"`

#### Scenario: Error al cargar la imagen
- **WHEN** la imagen de la miniatura no carga
- **THEN** el popup reemplaza la imagen por el texto "Foto no disponible" sin `innerHTML`

#### Scenario: Texto alternativo seguro
- **WHEN** se construye el `alt` de la miniatura de un reporte con descripción `<b>hola</b>`
- **THEN** el `alt` usa la etiqueta del tipo y el id, y no incluye la descripción del usuario

## MODIFIED Requirements

### Requirement: Submit del formulario crea reporte
The system SHALL send the form data to the API and, on success, close the modal, clear the form, and add the new marker to the map.

#### Scenario: Éxito al crear reporte
- **WHEN** `api.crearReporte(formData)` retorna éxito (201)
- **THEN** el modal se cierra, los campos se limpian, `quitarMarcadorTemporal()` se llama y `agregarReporte(reporte)` se llama con el objeto del punto 3 del contrato

#### Scenario: Éxito con mockApi
- **WHEN** `USE_MOCK = true` y `mockApi.crearReporte(formData)` es llamado, con o sin foto
- **THEN** lee los campos con `formData.get()`, guarda el reporte y la foto en memoria, asigna ID consecutivo y devuelve el objeto del punto 3 con `foto_url` igual a `/api/v1/reportes/{id}/foto` si hay foto o `null` si no la hay

#### Scenario: Éxito con API real
- **WHEN** `USE_MOCK = false` y `reportesApi.crearReporte(formData)` es llamado
- **THEN** hace `fetch` `POST /reportes` con `multipart/form-data` (sin poner el header `Content-Type` manualmente) y retorna 201 con el objeto del punto 3

#### Scenario: Error de validación (400/422)
- **WHEN** la API retorna 400 o 422
- **THEN** `reportesApi.crearReporte` lee el JSON de error: si `detail` es texto lo usa, si `detail` es lista (422 de FastAPI) usa `detail[0].msg`, y lanza `new Error(mensaje)`; el mensaje se muestra en el formulario, que se mantiene abierto y conserva los datos

#### Scenario: Error de red
- **WHEN** falla la conexión con el servidor (fetch lanza `TypeError`)
- **THEN** se muestra "No hay conexión con el servidor. Revisa tu conexión e intenta de nuevo." y el formulario se mantiene abierto
