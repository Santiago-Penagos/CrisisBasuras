# Mapa de Basuras y Escombros - Frontend

## Correr en desarrollo local

1.  Iniciar un servidor HTTP simple en la carpeta `frontend/`:
    ```bash
    python -m http.server 5500
    ```
    Luego abrir `http://localhost:5500` en el navegador.

2.  Para cambiar entre datos simulados y la API real, edite `config.js`:
    - `USE_MOCK = true`: usa datos simulados en memoria (5 reportes de Bogotá). Ideal para desarrollo sin necesidad de la API levantada.
    - `USE_MOCK = false`: consume la API real en `/api/v1/reportes`.

## URL del backend

`config.js` elige la URL de la API según dónde corre la página:

- Si `window.location.hostname` es `localhost` o `127.0.0.1`, usa `http://localhost:3000`.
- En cualquier otro caso, usa la constante `API_URL_PRODUCCION`, que por ahora conserva el valor de ejemplo `https://TU-BACKEND.onrender.com` hasta tener la URL real de Render.

Para producción, solo reemplace `API_URL_PRODUCCION` por la URL real del backend. `config.js` debe seguir exportando únicamente los valores `API_URL` y `USE_MOCK`, sin importar otros módulos.

## Fotos de los reportes

- El formulario de crear reporte tiene un campo de foto opcional (`input type="file"` con `accept="image/jpeg,image/png,image/webp"`). Acepta JPG, PNG y WEBP de hasta 5 MB (`5 * 1024 * 1024` bytes) y valida solo por MIME, igual que el backend.
- Si el archivo no es JPG/PNG/WEBP, `#error-foto` muestra "Formato no compatible. Usa JPG, PNG o WEBP; en iPhone puedes elegir 'Más compatible' en Ajustes > Cámara > Formatos". Si supera 5 MB, muestra que la foto no puede superar los 5 MB.
- Al elegir una foto válida se muestra una vista previa local y un botón "Quitar foto". La vista previa revoca su object URL al reemplazar, al quitar y al cerrar el formulario.
- La foto se envía en el `FormData` solo cuando existe; el navegador construye el `multipart/form-data` sin que el código fije `Content-Type`.
- La URL de la foto se resuelve con `api.urlFoto(id)`, no con `foto_url`. Con `USE_MOCK = false`, `reportesApi.urlFoto` devuelve `${API_URL}/api/v1/reportes/{id}/foto`, para que funcione aunque el frontend y la API estén en dominios distintos. Con `USE_MOCK = true`, `mockApi.urlFoto` devuelve el object URL de la foto subida (guardado en un `Map` en memoria) o una imagen de muestra para los reportes sembrados con `tiene_foto`.
- En el popup, si el reporte tiene `tiene_foto` o `foto_url`, se muestra una miniatura con `loading="lazy"`, `decoding="async"` y `alt` con la etiqueta del tipo y el id. Al tocarla se abre la foto completa en una pestaña nueva. Si la imagen no carga, el popup muestra "Foto no disponible".

## Credenciales de desarrollo del panel administrador

Estas credenciales solo existen en el mock y solo funcionan con `USE_MOCK = true`:

- Usuario: `admin`
- Contraseña: `admin123`

`config.js` sigue siendo el único interruptor entre mock y API real. No use estas credenciales en producción.

## Flujo de administrador

1. Ajuste `USE_MOCK = true` en `config.js` (este repo no incluye backend).
2. Abra la página y pulse "Admin" en el header.
3. Ingrese `admin` / `admin123`.
4. Abra el popup de un reporte: verá el select de estado y el botón Eliminar.
5. Cambie el estado: el marcador y el popup se actualizan sin recargar.
6. Elimine un reporte: se pide confirmación y el marcador desaparece.
7. Pulse "Cerrar sesión": el token se borra y los controles desaparecen.

La sesión vive solo en memoria: al recargar la página se pierde. Un 401 en una acción de administrador cierra la sesión y muestra "Tu sesión expiró. Inicia sesión de nuevo."; un 401 en el login muestra "Usuario o contraseña incorrectos." y mantiene el modal abierto.

Para simular un token inválido con el mock, abra la consola del navegador y ejecute:

```js
const sesion = await import('./auth/sesion.js');
sesion.iniciarSesion('token-invalido');
```

Luego intente cambiar un estado o eliminar; el mock responderá 401.

## Avisos globales

- Carga: fondo neutro; muestra "Cargando..." y, si la API tarda, el aviso de servidor despertando.
- Éxito: fondo verde claro; se oculta solo después de 3 segundos.
- Error: fondo rojo claro, sin el prefijo "Error:"; puede incluir el botón "Reintentar".
- Los avisos aparecen arriba al centro, debajo del header, sin tapar los controles de zoom, la leyenda, el botón de ubicación ni el formulario.
- El contenedor `#mensajes` es una región viva con `role="status"`, `aria-live="polite"` y `aria-atomic="true"`.

## Teclado y foco en los modales

- Con el modal de reporte abierto, `Esc` ejecuta el mismo camino que "Cancelar": cierra el modal, limpia el formulario y quita el marcador temporal.
- Al cerrar el formulario por "Cancelar", por `Esc` o después de crear un reporte, el foco vuelve al elemento que lo abrió o al contenedor del mapa.
- Con el login abierto, `Esc` cierra el modal, limpia el formulario y borra el error; el foco vuelve al botón "Admin" o "Cerrar sesión" del header.
- Si el modal correspondiente está cerrado, `Esc` no tiene efecto.
- Solo puede haber un modal abierto a la vez: al pulsar "Admin" con el formulario abierto, primero se cierra el formulario y se quita el marcador temporal; mientras el login está abierto, los clics en el mapa no abren el formulario ni crean marcador.

## Simular lentitud, timeout y reintento

- El mock espera `RETRASO_GET_REPORTES_MS = 500` en `api/mockApi.js`. Para ver el aviso de servidor despertando, súbalo temporalmente a `6000` y recargue; a los 5 segundos debe aparecer "El servidor está despertando, puede tardar hasta un minuto…". Restaure `500` al terminar.
- Para probar el timeout sin esperar 75 segundos, baje temporalmente `MS_TIMEOUT` en `ui/cargaInicial.js` (por ejemplo a `6000`), mantenga el mock lento y recargue. Debe aparecer un error con "Reintentar"; al pulsarlo se inicia un nuevo intento sin recargar la página. Restaure `75000` al terminar.
- Para probar una respuesta tardía, inicie un intento lento, deje que venza el timeout y pulse "Reintentar"; la respuesta del primer intento no debe renderizar reportes ni reemplazar el estado del intento vigente.
- Los valores finales del repositorio son `RETRASO_GET_REPORTES_MS = 500` y `MS_TIMEOUT = 75000`.

## Arquitectura

El frontend está dividido en módulos ES sin dependencias externas:

- `config.js`: elige `API_URL` según el hostname (`localhost`/`127.0.0.1` → backend local, otro → `API_URL_PRODUCCION`) y exporta `API_URL` y `USE_MOCK` (solo valores, sin importar otros módulos).
- `catalogos.js`: única fuente de tipos y estados. `TIPOS` guarda etiquetas y `ESTADOS` guarda etiqueta y color; `infoTipo` e `infoEstado` devuelven "Desconocido" gris para valores fuera del catálogo.
- `api/index.js`: switch runtime que selecciona entre `mockApi` y `reportesApi` según `USE_MOCK`. Ambos exponen `getReportes`, `crearReporte`, `urlFoto`, `login`, `cambiarEstado` y `eliminarReporte`.
- `auth/sesion.js`: único dueño del token en memoria; expone `iniciarSesion`, `cerrarSesion`, `obtenerToken` y `estaAutenticado` sin tocar DOM, Leaflet ni API.
- `main.js`: punto de entrada y composition root. Inicializa el mapa con `initMap({ urlFoto: api.urlFoto })`, conecta `ui/cargaInicial.js` con la API y el mapa, compone login/sesión y maneja las acciones de administrador.
- `ui/cargaInicial.js`: controla el aviso de carga, el aviso de servidor despertando a los 5 s, el timeout de 75 s, el número de intento y el reintento; recibe la función de carga y callbacks de presentación.
- `map/mapView.js`: usa `L.geoJSON()` con `pointToLayer` para renderizar reportes como `L.circleMarker` sin conversiones manuales de coordenadas. Mantiene un índice `Map` por id para actualizar o quitar marcadores. El color sale de `infoEstado`; el popup se construye como nodos DOM con `textContent` e incluye la miniatura de la foto usando el resolver `urlFoto` inyectado (no importa `api`); en modo admin agrega select de estado y botón Eliminar; la leyenda superior derecha se construye desde `ESTADOS`.
- `ui/formulario.js`: valida con el catálogo, llena el select de tipos desde `TIPOS`, valida la foto por MIME y tamaño, gestiona la vista previa con object URL, cierra con `Esc` y restaura el foco al cerrar.
- `ui/login.js`: modal de acceso, validación de campos, cierre con `Esc`, restauración de foco y callback `onIngresar`; no llama a la API ni guarda el token.
- `ui/mensajes.js`: presenta avisos de carga, éxito y error con tipos visuales, `textContent` y reintento opcional; nunca interpreta HTML.
- `index.html`: estructura con mapa Leaflet, header con botón Admin/Cerrar sesión, modal de reporte y modal de login.
- `css/styles.css`: estilos mobile-first, header flex, mapa 100% height, avisos por tipo, modales y controles del popup.

## Colores de estado

- `reportado`: rojo `#d32f2f`
- `en_atencion`: ámbar `#f9a825`
- `limpiado`: verde `#2e7d32`
- Marcador temporal (punto elegido antes de crear el reporte): azul `#1565c0`
- Estado o tipo desconocido: gris `#7f8c8d` con etiqueta "Desconocido"

## Verificación

- Con `USE_MOCK=true`: debe verse "Cargando..." y luego 5 marcadores en Bogotá, con colores rojo, ámbar y verde según su estado.
- Cada popup debe mostrar etiquetas legibles ("Escombros", "En atención") y la fecha en formato colombiano.
- La leyenda de la esquina superior derecha debe explicar los tres colores sin tapar el zoom ni el botón de ubicación.
- Al tocar el mapa, el marcador temporal debe ser azul; "Cancelar" lo elimina.
- Sin sesión, el header muestra "Admin" y los popups no tienen select ni botón Eliminar.
- Con credenciales válidas, el header cambia a "Cerrar sesión", el modal se cierra y los popups muestran los controles de administrador.
- Con credenciales inválidas, el modal sigue abierto y muestra "Usuario o contraseña incorrectos".
- Al cambiar el estado, el marcador y el popup cambian de color/etiqueta sin recargar; si la API falla, el select vuelve al estado anterior.
- Al eliminar, se pide confirmación; si se cancela no pasa nada y, si se confirma, el marcador desaparece.
- Un 401 en una acción de administrador cierra la sesión y quita los controles; el token no sobrevive a un refresh.
- Una descripción con `<b>hola</b>` debe verse literal en el popup y en los mensajes, sin ejecutar HTML.
- Con `USE_MOCK=true`, los reportes 1, 3 y 5 muestran miniatura de muestra; un reporte creado con foto muestra vista previa, se envía con la parte `foto` y conserva la miniatura mientras dura la sesión.
- Una foto con formato no permitido (por ejemplo HEIC) o de más de 5 MB debe mostrar el error en `#error-foto` y bloquear el envío; "Quitar foto" limpia la selección y la vista previa.
- Al tocar una miniatura se abre la foto completa en una pestaña nueva; si la imagen falla, el popup muestra "Foto no disponible".
- Con `USE_MOCK=false`: si la API está disponible, se muestran los reportes reales; si no, un mensaje de error claro.
- Probar en desktop y en vista de celular (responsive design a partir de 640px), revisando header, modal de login, popup y controles táctiles.