# frontend/panel-admin Specification

## Purpose

Permite que un administrador inicie sesión, cambie el estado de los reportes y elimine reportes falsos desde el popup del mapa, con una sesión en memoria y manejo seguro de errores.

## Requirements

### Requirement: Autenticación de administrador
El sistema SHALL mostrar un botón "Admin" en el header que abre un modal de login con usuario y contraseña. Con credenciales válidas SHALL guardar el token solo en memoria, cerrar el modal y cambiar el botón a "Cerrar sesión". Con credenciales inválidas SHALL mantener el modal abierto y mostrar "Usuario o contraseña incorrectos".

#### Scenario: Login exitoso
- **WHEN** el administrador envía credenciales válidas
- **THEN** el token se guarda en memoria, el modal se cierra y el header muestra "Cerrar sesión"

#### Scenario: Credenciales inválidas
- **WHEN** el login responde 401
- **THEN** el modal sigue abierto y muestra "Usuario o contraseña incorrectos"

#### Scenario: Campos vacíos
- **WHEN** el administrador intenta ingresar sin usuario o sin contraseña
- **THEN** se muestra un error de validación y no se llama a la API

#### Scenario: Cerrar sesión
- **WHEN** el administrador pulsa "Cerrar sesión"
- **THEN** el token se elimina, el header vuelve a "Admin" y los controles de administrador desaparecen de los popups

#### Scenario: La sesión no sobrevive a un refresh
- **WHEN** la página se recarga
- **THEN** no hay token, el header muestra "Admin" y no hay controles de administrador

### Requirement: Controles de administrador en el popup
El sistema SHALL mostrar en el popup de cada reporte un select de estado construido desde `ESTADOS` y un botón Eliminar solo cuando hay una sesión de administrador activa. Sin sesión, los controles no SHALL aparecer.

#### Scenario: Popup con sesión
- **WHEN** un administrador abre el popup de un reporte
- **THEN** ve un select con Reportado, En atención y Limpiado, y un botón Eliminar

#### Scenario: Popup sin sesión
- **WHEN** un ciudadano abre el popup de un reporte
- **THEN** no ve select de estado ni botón Eliminar

#### Scenario: El select refleja el estado actual
- **WHEN** el popup muestra un reporte con estado `en_atencion`
- **THEN** el select tiene seleccionado "En atención"

#### Scenario: Estado desconocido en el select
- **WHEN** el popup muestra un reporte con un estado fuera del catálogo
- **THEN** el select muestra una opción deshabilitada "Desconocido" y permite elegir uno de los tres estados conocidos

### Requirement: Construcción segura del popup
El sistema SHALL construir el contenido del popup como nodos DOM usando `textContent` para los datos del reporte y `addEventListener` para los controles. No SHALL usar `innerHTML` con datos del usuario ni atributos `onclick` inline. Los controles SHALL detener la propagación de clic y scroll hacia el mapa.

#### Scenario: Texto del usuario no se interpreta como HTML
- **WHEN** la descripción de un reporte contiene `<b>hola</b>`
- **THEN** el popup muestra el texto literal `<b>hola</b>` y no ejecuta HTML

#### Scenario: Controles sin onclick inline
- **WHEN** se construye el popup de un reporte
- **THEN** el select y el botón tienen listeners agregados con `addEventListener` y no tienen atributo `onclick`

#### Scenario: Los controles no mueven el mapa
- **WHEN** el administrador interactúa con el select o el botón Eliminar
- **THEN** el mapa no recibe el clic ni el scroll de esos controles

### Requirement: Cambio de estado desde el popup
El sistema SHALL enviar el cambio de estado al endpoint de administración con el id, el nuevo estado y el token. Con éxito SHALL actualizar el marcador y el popup sin recargar. Ante 422 o error de red SHALL restaurar el select y mostrar el error. Ante 404 SHALL quitar el marcador y avisar que el reporte ya no existe.

#### Scenario: Cambio exitoso
- **WHEN** el administrador cambia el estado a `en_atencion`
- **THEN** la API recibe el id, el estado y el token, el marcador se pinta ámbar y el popup muestra "En atención" sin recargar

#### Scenario: Error de validación o red
- **WHEN** la API responde 422 o falla la conexión
- **THEN** el select vuelve al estado anterior, el marcador no cambia y se muestra el mensaje de error

#### Scenario: Reporte inexistente
- **WHEN** la API responde 404 al cambiar el estado
- **THEN** el marcador se elimina del mapa y se avisa que el reporte ya no existe

### Requirement: Eliminación de reporte desde el popup
El sistema SHALL pedir confirmación antes de eliminar un reporte. Con confirmación SHALL enviar la eliminación con el id y el token; con éxito SHALL quitar el marcador. Si se cancela, no SHALL llamar a la API ni quitar el marcador. Ante 404 SHALL quitar el marcador y avisar. Ante error distinto de 401 SHALL mantener el marcador y rehabilitar el botón.

#### Scenario: Eliminación confirmada
- **WHEN** el administrador confirma la eliminación
- **THEN** la API recibe el id y el token y el marcador desaparece del mapa

#### Scenario: Eliminación cancelada
- **WHEN** el administrador cancela la confirmación
- **THEN** no se llama a la API y el marcador permanece

#### Scenario: Reporte ya eliminado
- **WHEN** la API responde 404
- **THEN** el marcador se quita del mapa y se avisa que el reporte ya no existe

#### Scenario: Error al eliminar
- **WHEN** la API falla por red o validación
- **THEN** el marcador permanece, el botón se rehabilita y se muestra el error

### Requirement: Manejo de sesión vencida
El sistema SHALL distinguir un 401 de login de un 401 de una acción de administrador. Ante un 401 de login SHALL mostrar "Usuario o contraseña incorrectos" y mantener el modal. Ante un 401 en cambio de estado o eliminación SHALL cerrar la sesión, restaurar el header a "Admin", quitar los controles de los popups y mostrar "Tu sesión expiró. Inicia sesión de nuevo."

#### Scenario: 401 en login
- **WHEN** el login responde 401
- **THEN** se muestra "Usuario o contraseña incorrectos" y no se cierra el modal

#### Scenario: 401 en cambio de estado
- **WHEN** el cambio de estado responde 401
- **THEN** la sesión se cierra, el header muestra "Admin", los controles desaparecen y se muestra "Tu sesión expiró. Inicia sesión de nuevo."

#### Scenario: 401 al eliminar
- **WHEN** la eliminación responde 401
- **THEN** la sesión se cierra, los controles desaparecen y el marcador permanece

### Requirement: Mock de administración
Con `USE_MOCK` activo, el sistema SHALL ofrecer login, cambio de estado y eliminación en memoria con las mismas firmas y formas de retorno que la API real. Las credenciales de desarrollo SHALL estar documentadas en el README y solo existir en modo mock. El mock SHALL responder 401 si el token no coincide, 404 si el reporte no existe y 422 si el estado no es válido.

#### Scenario: Login mock válido
- **WHEN** `USE_MOCK` es `true` y se envían las credenciales de desarrollo
- **THEN** se devuelve un token y la sesión queda activa

#### Scenario: Login mock inválido
- **WHEN** `USE_MOCK` es `true` y las credenciales son incorrectas
- **THEN** se lanza un error con `status` 401

#### Scenario: Cambio de estado mock
- **WHEN** `USE_MOCK` es `true`, el token es válido y el estado existe
- **THEN** se actualiza el reporte en memoria y se devuelve el objeto completo del reporte actualizado

#### Scenario: Token inválido en el mock
- **WHEN** `USE_MOCK` es `true` y el token no coincide
- **THEN** el cambio de estado y la eliminación lanzan un error con `status` 401

#### Scenario: Eliminación mock
- **WHEN** `USE_MOCK` es `true`, el token es válido y el reporte existe
- **THEN** el reporte se elimina de la memoria y deja de aparecer en `getReportes`

#### Scenario: Reporte inexistente en el mock
- **WHEN** `USE_MOCK` es `true` y el id no existe
- **THEN** se lanza un error con `status` 404

#### Scenario: Estado inválido en el mock
- **WHEN** `USE_MOCK` es `true` y el estado no es uno de los tres permitidos
- **THEN** se lanza un error con `status` 422

### Requirement: Cierre del modal de login con Esc
El sistema SHALL cerrar el modal de login cuando el usuario pulse `Esc` y el modal esté abierto. El cierre por `Esc` SHALL ejecutar el mismo camino que el botón "Cancelar": cerrar el modal, limpiar el formulario y limpiar el error. Si el modal está cerrado, `Esc` SHALL NOT tener efecto sobre el login.

#### Scenario: Esc con el login abierto
- **WHEN** el modal de login está abierto y el usuario pulsa `Esc`
- **THEN** el modal se cierra, el formulario se limpia y el error desaparece

#### Scenario: Esc con foco en un campo
- **WHEN** el foco está en el usuario o en la contraseña y el usuario pulsa `Esc`
- **THEN** el modal se cierra por el mismo camino que "Cancelar"

#### Scenario: Esc con el login cerrado
- **WHEN** el modal de login está cerrado y el usuario pulsa `Esc`
- **THEN** no ocurre ningún cambio en el formulario ni en la sesión

### Requirement: Retorno de foco del modal de login
El sistema SHALL devolver el foco al botón del header que abrió el login cuando el modal se cierre, tanto por "Cancelar", por `Esc` como después de iniciar sesión correctamente.

#### Scenario: Foco devuelto al botón Admin
- **WHEN** el login se abre desde el botón "Admin" y se cierra sin iniciar sesión
- **THEN** el foco vuelve al botón "Admin"

#### Scenario: Foco devuelto después de iniciar sesión
- **WHEN** el login termina correctamente y el modal se cierra
- **THEN** el foco vuelve al botón del header, que ahora muestra "Cerrar sesión"

#### Scenario: El foco no queda en el modal oculto
- **WHEN** el modal de login se cierra por cualquier vía
- **THEN** el foco no permanece en un campo del modal oculto

### Requirement: Un solo modal abierto a la vez
El sistema SHALL garantizar que no haya dos modales abiertos simultáneamente. Al abrir el login desde el botón "Admin" con el formulario de reporte abierto, SHALL ejecutar primero el mismo camino que "Cancelar" (cerrar el formulario, limpiarlo y quitar el marcador temporal) y después abrir el login. Mientras el login esté abierto, SHALL ignorar los clics en el mapa y no abrir el formulario ni crear un marcador temporal.

#### Scenario: Admin con el formulario de reporte abierto
- **WHEN** el formulario de reporte está abierto y el usuario pulsa "Admin"
- **THEN** el formulario se cierra, el marcador temporal desaparece y luego se abre el login, sin dos modales visibles a la vez

#### Scenario: Clic en el mapa con el login abierto
- **WHEN** el login está abierto y el usuario hace clic en el mapa
- **THEN** no se abre el formulario ni se crea un marcador temporal
