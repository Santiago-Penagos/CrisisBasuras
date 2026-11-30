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

## Arquitectura

El frontend está dividido en módulos ES sin dependencias externas:

- `config.js`: exporta `API_URL` y `USE_MOCK` (solo valores).
- `catalogos.js`: única fuente de tipos y estados. `TIPOS` guarda etiquetas y `ESTADOS` guarda etiqueta y color; `infoTipo` e `infoEstado` devuelven "Desconocido" gris para valores fuera del catálogo.
- `api/index.js`: switch runtime que selecciona entre `mockApi` y `reportesApi` según `USE_MOCK`.
- `main.js`: punto de entrada. Inicializa el mapa, carga reportes y maneja loading/error states.
- `map/mapView.js`: usa `L.geoJSON()` con `pointToLayer` para renderizar reportes como `L.circleMarker` sin conversiones manuales de coordenadas. El color del marcador sale de `infoEstado`; el popup muestra etiquetas legibles y la fecha `creado_en` en `es-CO`/`America/Bogota`; la leyenda superior derecha se construye desde `ESTADOS`.
- `ui/formulario.js`: valida con el catálogo y llena el select de tipos desde `TIPOS`.
- `ui/mensajes.js`: muestra estados "Cargando...", éxito y error.
- `index.html`: estructura con mapa Leaflet y section de mensajes.
- `css/styles.css`: estilos mobile-first, mapa 100% height, overlay de carga.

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
- Con `USE_MOCK=false`: si la API está disponible, se muestran los reportes reales; si no, un mensaje de error claro.
- Probar en desktop y en vista de celular (responsive design a partir de 640px).