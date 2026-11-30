# Spec Delta

## ADDED Requirements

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
