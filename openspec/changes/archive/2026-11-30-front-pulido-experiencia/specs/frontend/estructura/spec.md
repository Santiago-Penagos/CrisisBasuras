# Spec Delta

## ADDED Requirements

### Requirement: Avisos visuales claros y no obstructivos
El sistema SHALL mostrar los avisos globales con fondo rojo claro y borde rojo para error, fondo verde claro y borde verde para éxito, y fondo neutro para carga. Los avisos SHALL aparecer arriba al centro, debajo del header, sin tapar los controles de zoom, la leyenda, el botón de ubicación ni el formulario. Los errores SHALL mostrarse sin el prefijo "Error:".

#### Scenario: Aviso de error
- **WHEN** se muestra un error global
- **THEN** el aviso tiene fondo rojo claro y borde rojo, y el texto no empieza con "Error:"

#### Scenario: Aviso de éxito
- **WHEN** se muestra un éxito global
- **THEN** el aviso tiene fondo verde claro y borde verde

#### Scenario: Aviso de carga
- **WHEN** se muestra el estado de carga
- **THEN** el aviso tiene un fondo neutro distinto del rojo y del verde

#### Scenario: Posición en escritorio
- **WHEN** se muestra un aviso en una pantalla de escritorio
- **THEN** aparece arriba al centro, debajo del header, sin cubrir los controles de zoom, la leyenda, el botón de ubicación ni el formulario

#### Scenario: Posición en móvil
- **WHEN** se muestra un aviso en una pantalla de celular
- **THEN** aparece arriba al centro, debajo del header, sin cubrir los controles de zoom, la leyenda, el botón de ubicación ni el formulario

### Requirement: Avisos accesibles
El sistema SHALL exponer los avisos como una región viva con `role="status"`, `aria-live="polite"` y `aria-atomic="true"`. El contenido SHALL actualizarse con `textContent` o `replaceChildren`, nunca con `innerHTML`, y el botón "Reintentar" SHALL ser accesible por teclado.

#### Scenario: Región viva
- **WHEN** se inspecciona el contenedor de avisos
- **THEN** tiene `role="status"`, `aria-live="polite"` y `aria-atomic="true"`

#### Scenario: Anuncio de un aviso nuevo
- **WHEN** se muestra un aviso de carga, éxito o error
- **THEN** el texto del aviso se actualiza dentro de la región viva para que un lector de pantalla lo anuncie

#### Scenario: Reintento por teclado
- **WHEN** el aviso de error incluye el botón "Reintentar"
- **THEN** el botón se puede enfocar y activar con el teclado

### Requirement: Errores de red en español
El sistema SHALL traducir cualquier fallo de red de las llamadas a la API a un mensaje en español entendible para un ciudadano. `getReportes` SHALL usar el mismo tratamiento que las demás llamadas. Nunca se SHALL mostrar "Failed to fetch" ni otro texto técnico de red.

#### Scenario: Fallo de red al cargar reportes
- **WHEN** `getReportes` falla porque no hay conexión con el servidor
- **THEN** se muestra "No hay conexión con el servidor. Revisa tu conexión e intenta de nuevo." y no "Failed to fetch"

#### Scenario: Fallo de red en una acción
- **WHEN** crear un reporte, iniciar sesión, cambiar estado o eliminar falla porque no hay conexión
- **THEN** se muestra un mensaje de red en español entendible para un ciudadano

#### Scenario: Error sin detalle
- **WHEN** ocurre un error que no trae mensaje utilizable
- **THEN** se muestra un mensaje genérico en español que invita a intentar de nuevo

### Requirement: Auto-ocultado de éxito sin borrar avisos nuevos
El sistema SHALL ocultar un aviso de éxito después de 3 segundos y SHALL cancelar ese auto-ocultado cuando se muestra un aviso nuevo, para que un error posterior no sea borrado por un temporizador anterior.

#### Scenario: El éxito se oculta solo
- **WHEN** se muestra un aviso de éxito y no llega otro aviso
- **THEN** el aviso desaparece después de 3 segundos

#### Scenario: Un error reemplaza al éxito
- **WHEN** se muestra un error antes de que terminen los 3 segundos de un éxito anterior
- **THEN** el error permanece visible y el temporizador del éxito anterior no lo borra

#### Scenario: Una carga reemplaza al éxito
- **WHEN** se muestra un estado de carga antes de que terminen los 3 segundos de un éxito anterior
- **THEN** la carga permanece visible y el temporizador del éxito anterior no la borra
