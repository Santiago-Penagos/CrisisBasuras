# Tasks

No hay tareas de `/backend` ni `/api`: el contrato y el backend real ya soportan la foto. Todo el trabajo es de `frontend/`.

## 1. Capa api de fotos

- [x] 1.1 Agregar `urlFoto(id)` a `frontend/api/reportesApi.js` usando `API_URL` y la ruta `/api/v1/reportes/{id}/foto`; verificar en consola que devuelve una URL absoluta con el host de `API_URL` (por ejemplo `http://localhost:3000/api/v1/reportes/7/foto`).
- [x] 1.2 Agregar a `frontend/api/mockApi.js` un `Map` de fotos por id y `urlFoto(id)`; en `crearReporte`, guardar la foto con `URL.createObjectURL` cuando `formData.get('foto')` exista, marcar `tiene_foto` en el feature y devolver `foto_url` según el contrato; verificar que un reporte creado con foto devuelve `foto_url` no nulo y que `api.urlFoto(id)` abre una imagen válida.
- [x] 1.3 Generar imágenes de muestra en `mockApi` para los reportes sembrados con `tiene_foto: true` (1, 3 y 5), de modo que `urlFoto(id)` devuelva algo que un `img` pueda cargar; verificar que las tres muestran imagen sin backend.
- [x] 1.4 Documentar en `frontend/README.md` cómo se resuelve la URL de la foto y cómo el mock guarda las fotos en memoria; verificar que el texto coincide con el comportamiento observado en `USE_MOCK = true`.

## 2. Formulario de creación con foto

- [x] 2.1 Agregar en `frontend/index.html` el label de foto, el `input type="file"` con `accept="image/jpeg,image/png,image/webp"` (sin `capture`), el contenedor de vista previa, el botón para quitar y `#error-foto`; verificar que el modal se ve completo en escritorio y móvil.
- [x] 2.2 Extender `validarReporte` en `frontend/ui/formulario.js` para validar la foto de forma pura por MIME (`image/jpeg`, `image/png`, `image/webp`) y tamaño (`5 * 1024 * 1024`), con el mensaje de HEIC/formato no compatible y un mensaje de tamaño; verificar que un archivo inválido coloca el error en `#error-foto` y bloquea el envío.
- [x] 2.3 Implementar la vista previa con object URL en `frontend/ui/formulario.js`, revocándolo al reemplazar, al pulsar quitar y al cerrar el formulario; verificar que no queda preview tras cerrar y que reemplazar o quitar actualiza la imagen o la elimina.
- [x] 2.4 Agregar la foto al `FormData` solo cuando exista y mantener el envío multipart sin `Content-Type` manual; verificar en la pestaña Red que el `POST /reportes` incluye la parte `foto` cuando hay imagen y no la incluye cuando no hay.
- [x] 2.5 Estilos de vista previa, botón quitar y error de foto en `frontend/css/styles.css`; verificar que la miniatura de vista previa no desborda el modal en móvil.
- [x] 2.6 Documentar en `frontend/README.md` el campo de foto, los formatos/tamaño aceptados y la nota de HEIC en iPhone; verificar que las indicaciones coinciden con lo que muestra el formulario.

## 3. Miniatura en el popup

- [x] 3.1 Permitir que `mapView` reciba el resolver de URL de foto (inyectado desde `frontend/main.js`) sin importar `api`; verificar que no existe un `import` de `api` en `frontend/map/mapView.js`.
- [x] 3.2 En `construirPopup` de `frontend/map/mapView.js`, detectar foto con `Boolean(reporte.tiene_foto || reporte.foto_url)` y construir con DOM un enlace (`target="_blank"`, `rel="noopener noreferrer"`) con `img` que use `urlFoto(id)`, `loading="lazy"`, `decoding="async"` y `alt` con la etiqueta del tipo y el id; verificar que los reportes del GeoJSON, los recién creados y los actualizados por admin muestran la miniatura.
- [x] 3.3 Manejar el error de carga de la imagen reemplazándola por el texto "Foto no disponible" con `textContent`, sin `innerHTML`; verificar apuntando temporalmente `urlFoto` a una URL inválida que el popup no muestra imagen rota.
- [x] 3.4 Inyectar `api.urlFoto` en `mapView` desde `frontend/main.js`; verificar que al alternar `USE_MOCK` la miniatura sigue apareciendo.
- [x] 3.5 Estilos de miniatura y enlace en `frontend/css/styles.css`; verificar que la imagen respeta el ancho del popup y se ve bien en móvil.
- [x] 3.6 Actualizar `frontend/README.md` con el comportamiento de la miniatura, el enlace a la foto completa y el respaldo ante error; verificar que el texto coincide con lo observado.

## 4. Integración y verificación manual

- [x] 4.1 Con `USE_MOCK = true`, crear un reporte con foto JPG/PNG/WEBP y comprobar vista previa, envío, miniatura en el popup, apertura en pestaña nueva y persistencia en memoria mientras dura la sesión.
- [x] 4.2 Con `USE_MOCK = true`, probar foto con formato no permitido, foto de más de 5 MiB, quitar la foto y reporte sin foto; comprobar mensajes en `#error-foto` y que el reporte sin foto se crea igual.
- [x] 4.3 Con `USE_MOCK = false` y el backend disponible, crear un reporte con foto y verificar que la miniatura carga desde `API_URL`; provocar un 400 de foto para comprobar que el mensaje aparece en el formulario sin cerrarlo.
- [x] 4.4 Verificación manual en el navegador, en escritorio y en celular: seleccionar foto desde galería y cámara, ver preview, crear reporte, abrir la foto completa, administrar el estado de un reporte con foto y confirmar que la miniatura permanece. Verificar que no se usa `innerHTML` con datos del usuario en el popup.
