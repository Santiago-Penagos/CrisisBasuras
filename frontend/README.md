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

## Arquitectura

El frontend está dividido en módulos ES sin dependencias externas:

- `config.js`: exporta `API_URL` y `USE_MOCK` (solo valores).
- `catalogos.js`: única fuente de tipos y estados. `TIPOS` guarda etiquetas y `ESTADOS` guarda etiqueta y color; `infoTipo` e `infoEstado` devuelven "Desconocido" gris para valores fuera del catálogo.
- `api/index.js`: switch runtime que selecciona entre `mockApi` y `reportesApi` según `USE_MOCK`. Ambos exponen `getReportes`, `crearReporte`, `login`, `cambiarEstado` y `eliminarReporte`.
- `auth/sesion.js`: único dueño del token en memoria; expone `iniciarSesion`, `cerrarSesion`, `obtenerToken` y `estaAutenticado` sin tocar DOM, Leaflet ni API.
- `main.js`: punto de entrada y composition root. Inicializa el mapa, carga reportes, compone login/sesión con la API y maneja loading/error states y acciones de administrador.
- `map/mapView.js`: usa `L.geoJSON()` con `pointToLayer` para renderizar reportes como `L.circleMarker` sin conversiones manuales de coordenadas. Mantiene un índice `Map` por id para actualizar o quitar marcadores. El color sale de `infoEstado`; el popup se construye como nodos DOM con `textContent` y, en modo admin, incluye select de estado y botón Eliminar; la leyenda superior derecha se construye desde `ESTADOS`.
- `ui/formulario.js`: valida con el catálogo y llena el select de tipos desde `TIPOS`.
- `ui/login.js`: modal de acceso, validación de campos y callback `onIngresar`; no llama a la API ni guarda el token.
- `ui/mensajes.js`: muestra estados "Cargando...", éxito y error con `textContent`, sin interpretar HTML.
- `index.html`: estructura con mapa Leaflet, header con botón Admin/Cerrar sesión, modal de reporte y modal de login.
- `css/styles.css`: estilos mobile-first, header flex, mapa 100% height, overlay de carga, modales y controles del popup.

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
- Con `USE_MOCK=false`: si la API está disponible, se muestran los reportes reales; si no, un mensaje de error claro.
- Probar en desktop y en vista de celular (responsive design a partir de 640px), revisando header, modal de login, popup y controles táctiles.