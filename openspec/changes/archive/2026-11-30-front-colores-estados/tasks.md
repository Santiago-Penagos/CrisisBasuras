# Tasks

## 1. Catálogo único

- [x] 1.1 Crear `frontend/catalogos.js` con `TIPOS` (solo etiqueta), `ESTADOS` (etiqueta y color `#d32f2f`, `#f9a825`, `#2e7d32`), `TIPOS_VALIDOS`, `infoTipo` e `infoEstado` con fallback "Desconocido" gris `#7f8c8d`. Verificar importando el módulo con `node --input-type=module` y comprobando etiquetas, colores y el fallback de un valor inexistente.

## 2. Formulario alimentado por el catálogo

- [x] 2.1 Quitar de `frontend/index.html` las cuatro `<option>` de tipo y dejar solo el placeholder. Verificar que el HTML no contiene opciones de tipo escritas a mano.
- [x] 2.2 En `frontend/ui/formulario.js`, importar el catálogo, reemplazar `TIPOS_VALIDOS`, poblar el `<select>` una sola vez desde `TIPOS` dentro de `iniciarFormulario` y construir el mensaje de error desde las claves. Verificar en el navegador que el select muestra Basura, Escombros, Llantas y Otro, y que un tipo inválido sigue mostrando "Debe ser uno de: basura, escombros, llantas, otro".

## 3. Marcadores y popup

- [x] 3.1 En `frontend/map/mapView.js`, crear un único helper `crearMarcador(latlng, props)` con `L.circleMarker`, borde blanco, radio 9 y color de `infoEstado(props.estado)`; usarlo en `renderReportes` (vía `pointToLayer`) y en `agregarReporte`. Verificar con `USE_MOCK=true` que los 5 reportes salen rojo, ámbar y verde según su estado, y que un reporte recién creado usa el mismo color que los existentes.
- [x] 3.2 Cambiar el marcador temporal a azul `#1565c0`, manteniendo mover y quitar. Verificar que al hacer click en el mapa aparece un círculo azul distinto de los tres colores de estado y que "Cancelar" lo elimina.
- [x] 3.3 Ampliar `construirPopup` para recibir `{ id, tipo, descripcion, estado, creado_en }`, mostrar etiquetas legibles, un punto con el color del estado y la fecha con `Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Bogota' })`, usando "—" si falta o es inválida, y conservando `escaparHTML`. Verificar que el popup muestra "Escombros" y "En atención", la fecha en hora de Bogotá, y que una descripción con `<b>hola</b>` se ve literal.
- [x] 3.4 Asegurar que un `estado` desconocido o malicioso no se interpola en estilos: el marcador y el punto del popup usan gris `#7f8c8d` y la etiqueta "Desconocido". Verificar modificando temporalmente un reporte del mock con `estado: "en_revision"` y con un valor con comillas, y confirmar que no hay errores ni HTML inyectado.

## 4. Leyenda y documentación

- [x] 4.1 Agregar en `frontend/map/mapView.js` una leyenda con `L.control({ position: 'topright' })` construida con `L.DomUtil.create` recorriendo `ESTADOS`, sin `innerHTML` y con `pointer-events: none`. Verificar que muestra "Reportado", "En atención" y "Limpiado" con sus colores en la esquina superior derecha.
- [x] 4.2 Agregar en `frontend/css/styles.css` los estilos compactos de la leyenda (fondo blanco translúcido, borde redondeado, fuente pequeña) y verificar en vista móvil que no tapa el zoom, el botón de ubicación ni el área de mensajes.
- [x] 4.3 Actualizar `frontend/README.md` con el catálogo, la paleta de estados, el marcador temporal azul y la leyenda. Verificar que las instrucciones y la descripción coinciden con el comportamiento implementado.

## 5. Verificación final

- [x] 5.1 Ejecutar `openspec validate "front-colores-estados" --strict` y confirmar que no hay errores ni advertencias.
- [x] 5.2 Verificación manual en el navegador, en escritorio y en celular: cargar con `USE_MOCK=true`, confirmar "Cargando..." y los 5 marcadores con colores correctos, abrir popups con etiquetas y fecha es-CO, crear un reporte y ver el marcador del color de `reportado`, comprobar el marcador temporal azul, la leyenda sin tapar controles y la ausencia de errores en la consola.
