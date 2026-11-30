# Design

## Context

Ver `proposal.md` para la motivación. El frontend actual es JavaScript puro con módulos ES y tres piezas relevantes:

- `main.js` es el composition root: inicializa mapa, formulario, login y carga reportes.
- `ui/mensajes.js` presenta avisos globales, pero hoy todo se ve igual y `showError` agrega `"Error: "`.
- `api/reportesApi.js` ya traduce algunos fallos de red, pero `getReportes` no.

La API puede dormirse en Render y tardar hasta un minuto en despertar. No hay framework de pruebas ni cambios permitidos en el contrato.

## Goals / Non-Goals

**Goals:**

- Separar presentación de avisos, estado de carga y traducción de errores.
- Dar una salida clara y reintentable cuando la API tarda o falla.
- Evitar renderizados dobles por respuestas tardías.
- Cumplir accesibilidad básica de avisos y modales sin introducir una librería.
- Permitir pruebas manuales de lentitud con el mock.

**Non-Goals:**

- No se toca `api/`, `backend/` ni `docs/api-contract.md`.
- No se implementa focus trap.
- No se agrega test runner ni pruebas automatizadas.
- No se usa `/health` ni polling adicional.
- No se rediseña el mapa, el formulario ni el panel admin más allá de `Esc` y foco.

## Archivos por capa

| Capa | Archivo | Cambio |
|---|---|---|
| Frontend | `frontend/ui/cargaInicial.js` | Nuevo módulo con la máquina de estados de carga, timers, timeout, reintento y número de intento. |
| Frontend | `frontend/ui/mensajes.js` | Solo presentación: tipos visuales, sin prefijo `"Error: "`, acción de reintento, timer de éxito y región viva. |
| Frontend | `frontend/api/reportesApi.js` | Helper de fetch que traduce fallos de red y se usa también en `getReportes`. |
| Frontend | `frontend/api/mockApi.js` | Constante `RETRASO_GET_REPORTES_MS` para pruebas manuales. |
| Frontend | `frontend/main.js` | Conecta `cargaInicial` con `api.getReportes()` y `renderReportes()`; deja de manejar timers y coordina que solo haya un modal abierto. |
| Frontend | `frontend/ui/formulario.js` | `Esc` ejecuta el mismo camino que Cancelar; guarda y restaura foco. |
| Frontend | `frontend/ui/login.js` | `Esc` cierra login; guarda y restaura foco. |
| Frontend | `frontend/index.html` | Región viva de avisos con `role`, `aria-live` y `aria-atomic`. |
| Frontend | `frontend/css/styles.css` | Avisos arriba al centro, colores por tipo, botón Reintentar y ajuste móvil. |
| Frontend | `frontend/README.md` | Verificación manual de lentitud, timeout, reintento y accesibilidad. |
| API/Backend | — | Sin cambios. |

## Decisions

### 1. Módulo nuevo `ui/cargaInicial.js`

`main.js` seguirá siendo composition root, pero el control del tiempo no vivirá allí. `cargaInicial` recibirá una función `cargar()` y un callback `alCargar(reportes)`; no importará la API ni el mapa.

Responsabilidades:

- Mostrar “Cargando…”.
- Programar el aviso de despertar a los 5 s.
- Competir la carga contra un timeout de 75 s.
- Mostrar error con “Reintentar”.
- Llevar el número de intento y descartar respuestas viejas.

**Alternativa descartada:** poner timers en `main.js`. Es menos código nuevo, pero mezcla composición con una máquina de estados y dificulta la lectura. **Alternativa descartada:** ponerlos en `ui/mensajes.js`; rompería SRP porque mensajes pasaría a conocer la semántica de carga y reintento.

### 2. `Promise.race` y número de intento

La carga se ejecuta así:

1. Se incrementa `intentoActual`.
2. Se crea una promesa de timeout de 75 s.
3. Se hace `Promise.race` entre `cargar()` y el timeout.
4. Al resolver, se comprueba que el número capturado siga siendo `intentoActual`.
5. Si no coincide, se ignora la respuesta o el error.

Esto evita renderizar dos veces aunque el usuario pulse “Reintentar” y la petición anterior responda después.

**Alternativa descartada:** `AbortController` con `signal`. Cancela la petición real, pero obliga a cambiar las firmas de `getReportes` en API y mock, y a manejar `AbortError`. Para KISS y YAGNI, `Promise.race` resuelve el requisito sin tocar la interfaz de la API. Si más adelante importa cancelar la red, se puede agregar sin cambiar el comportamiento observable.

### 3. Mensajes como presentación pura

`ui/mensajes.js` expondrá la misma interfaz pública y agregará opciones internas:

- `showLoading(texto)`.
- `showSuccess(texto)`.
- `showError(error, { onReintentar })`.

Decisiones:

- Un único temporizador de éxito a nivel de módulo; cualquier aviso nuevo lo cancela.
- `showError` no agrega prefijo y usa un mensaje de respaldo en español.
- El aviso se construye con `replaceChildren` y `textContent`; el botón “Reintentar” con `addEventListener`.
- El contenedor `#mensajes` queda siempre en el DOM como región viva; cuando no hay aviso, queda vacío y sin fondo visible.

**Alternativa descartada:** `innerHTML` con plantillas. Aunque el texto viniera de la API, aumentaría el riesgo de XSS y contradice la spec existente.

### 4. Helper de red en `reportesApi.js`

Se agrega un helper interno que envuelve `fetch` y convierte un rechazo de transporte en un `Error` con mensaje ciudadano. `getReportes` lo usa y, para respuestas no exitosas, reutiliza `extraerMensajeError` y conserva `status`.

Mensaje base: “No hay conexión con el servidor. Revisa tu conexión e intenta de nuevo.”

**Alternativa descartada:** traducir `"Failed to fetch"` en `ui/mensajes.js`. Funcionaría como parche, pero dejaría la traducción fuera de la capa que conoce el transporte y repetiría lógica.

### 5. Avisos arriba al centro

`#mensajes` dejará de estar en `bottom: 0`. Se ubicará arriba al centro, debajo del header, con ancho máximo y `pointer-events: none` en el contenedor; cada aviso tendrá `pointer-events: auto` para permitir el botón.

Colores:

- Error: fondo rojo claro, borde rojo, texto oscuro.
- Éxito: fondo verde claro, borde verde, texto oscuro.
- Carga: fondo neutro azul/gris, borde azul.

En móvil se ajustará el `top` y el ancho para no chocar con zoom ni leyenda. La validación visual en 320 px forma parte de las tareas.

**Alternativa descartada:** mantener los avisos abajo con un offset. El formulario es un bottom sheet y el botón de ubicación vive abajo; cualquier offset sigue compitiendo con ambos.

### 6. `Esc` y foco en cada modal

Cada módulo es dueño de su modal:

- `ui/formulario.js` escucha `keydown` una vez, comprueba que el modal esté abierto y, ante `Esc`, llama al callback `onCancelar()` para reutilizar el camino de Cancelar (incluido quitar el marcador temporal).
- `ui/login.js` escucha `keydown` y cierra con `Esc`.
- Al abrir, cada módulo guarda `document.activeElement`.
- Al cerrar, restaura el foco si el elemento sigue conectado; si no, usa `#map` para el formulario y el botón del header para login.

**Alternativa descartada:** centralizar `Esc` en `main.js`. Obligaría a exponer más estado y a duplicar el conocimiento de qué hacer al cancelar el formulario.

### 7. Un solo modal abierto coordinado desde `main.js`

`main.js` es el único que conoce ambos modales. Al pulsar "Admin" con el formulario de reporte abierto, ejecuta primero el mismo cierre que "Cancelar" (`cerrarFormulario()` y `quitarMarcadorTemporal()`) y después abre el login; antes de abrir el login devuelve el foco al botón "Admin" para que el origen del foco sea correcto. Mientras `login.estaAbierto()` sea verdadero, `main.js` ignora los clics en el mapa y la apertura del formulario desde el botón de ubicación, incluida una respuesta tardía de geolocalización. `formulario.js` y `login.js` no se importan ni se conocen entre sí.

### 8. Mock configurable

`mockApi.js` tendrá `RETRASO_GET_REPORTES_MS = 500`. Para probar lentitud se cambia temporalmente a 6000 o más; para probar timeout se baja temporalmente el máximo en `cargaInicial.js` y se restaura después. No se agrega un parámetro de URL ni un panel de pruebas.

### 9. Verificación manual

No se agrega framework de pruebas. La verificación se hace con `USE_MOCK=true`, cambios temporales de tiempos, `USE_MOCK=false` con la API apagada y revisión en escritorio/celular. Cualquier cambio temporal de tiempos se revierte antes de terminar.

## SOLID y regla de dependencias

- **SRP:** mensajes solo presenta; carga inicial solo controla el ciclo de carga; API solo traduce transporte; cada modal maneja su teclado y foco; `main.js` solo compone.
- **OCP:** `cargaInicial` recibe una función de carga; cambiar mock por API real no requiere tocar el módulo.
- **DIP:** `main.js` depende de la abstracción `cargar()` y de `renderReportes()`, no de `reportesApi` directamente.
- **LSP:** `mockApi.getReportes` y `reportesApi.getReportes` mantienen la misma firma y forma de retorno.
- **ISP:** las interfaces siguen siendo pequeñas; no se agregan métodos nuevos a la API.
- **Regla de dependencias:** todo queda en `frontend/`; no se importa nada de `api/` ni `backend/`. El flujo sigue siendo `frontend -> API HTTP`.

## Risks / Trade-offs

- [El aviso superior puede chocar con zoom o leyenda en móvil] → En pantallas de hasta 640 px el aviso se baja a `top: 11rem` para quedar debajo de la leyenda; validar en 320 px que tampoco tapa zoom, ubicación ni formulario.
- [`Promise.race` no cancela la petición real] → El número de intento evita efectos en UI; si el costo de red importa, se puede migrar a `AbortController` en otro cambio.
- [Un lector de pantalla puede no anunciar si la región viva se oculta] → Mantener `#mensajes` siempre en el DOM y vaciarlo, no usar `display: none`.
- [El foco no puede volver a un elemento que ya no existe] → Fallback a `#map` o al botón del header.
- [Dos modales abiertos a la vez] → `main.js` garantiza la exclusión: al abrir el login cierra el formulario por el camino de "Cancelar" y, mientras el login está abierto, ignora clics del mapa y aperturas del formulario. Cada modal sigue siendo dueño de su `Esc` y foco.
- [Timers duplicados tras varios reintentos] → Limpiar timeout y aviso de despertar al iniciar cada intento y al terminar.
- [El éxito anterior borra un error nuevo] → Cancelar el timer de éxito en cada llamada a `mostrar`.
