# frontend/carga-inicial Specification

## Purpose

Controla la experiencia de la carga inicial de reportes: aviso de servidor despertando, tiempo máximo de espera, reintento manual y descarte de respuestas tardías de intentos anteriores.

## Requirements

### Requirement: Aviso de servidor despertando
El sistema SHALL mostrar "Cargando..." al iniciar la carga de reportes y, si la carga sigue en curso después de 5 segundos, SHALL reemplazarlo por "El servidor está despertando, puede tardar hasta un minuto…".

#### Scenario: Aviso antes de los 5 segundos
- **WHEN** la carga inicial lleva menos de 5 segundos en curso
- **THEN** el aviso visible es "Cargando..."

#### Scenario: Aviso después de los 5 segundos
- **WHEN** la carga inicial sigue en curso después de 5 segundos
- **THEN** el aviso cambia a "El servidor está despertando, puede tardar hasta un minuto…"

#### Scenario: La carga termina antes del aviso
- **WHEN** la carga inicial termina antes de 5 segundos
- **THEN** nunca se muestra el aviso de servidor despertando

### Requirement: Tiempo máximo y reintento
El sistema SHALL esperar como máximo 75 segundos la carga inicial. Si vence el tiempo o la carga falla, SHALL mostrar un aviso de error claro con un botón "Reintentar" que inicia un nuevo intento sin recargar la página.

#### Scenario: Tiempo máximo agotado
- **WHEN** la carga inicial no termina en 75 segundos
- **THEN** se muestra un aviso de error con el botón "Reintentar" y se deja de esperar la respuesta anterior

#### Scenario: Reintento manual
- **WHEN** el usuario pulsa "Reintentar" después de un fallo o timeout
- **THEN** se inicia un nuevo intento de carga y se vuelve a mostrar "Cargando..."

#### Scenario: Fallo de red en la carga inicial
- **WHEN** la carga inicial falla por falta de conexión
- **THEN** se muestra un aviso de error en español con el botón "Reintentar"

### Requirement: Intentos vigentes
El sistema SHALL identificar cada intento de carga con un número y SHALL ignorar cualquier respuesta o error de un intento anterior cuando ya existe un intento más reciente.

#### Scenario: Respuesta tardía de un intento anterior
- **WHEN** un intento anterior responde después de que el usuario ya inició un reintento
- **THEN** la respuesta anterior se ignora y no se renderizan reportes dos veces

#### Scenario: Error tardío de un intento anterior
- **WHEN** un intento anterior falla después de que el usuario ya inició un reintento
- **THEN** el error anterior se ignora y no reemplaza el estado del intento vigente

#### Scenario: Éxito del intento vigente
- **WHEN** el intento vigente termina correctamente antes del tiempo máximo
- **THEN** se renderizan los reportes una sola vez y se cancela el aviso de carga
