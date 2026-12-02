# Spec Delta

## ADDED Requirements

### Requirement: URL de foto resuelta por la capa api
La capa api SHALL exponer `urlFoto(id)` con la misma firma en `mockApi` y `reportesApi`, devolviendo una cadena lista para usar en `img.src`. `reportesApi` SHALL construirla con `API_URL` y la ruta `/api/v1/reportes/{id}/foto`; `mockApi` SHALL devolver la URL en memoria de la foto o una imagen de muestra. El resto del frontend SHALL NOT construir la URL a partir de `foto_url`.

#### Scenario: URL real con API_URL
- **WHEN** `USE_MOCK = false` y se llama `reportesApi.urlFoto(7)`
- **THEN** devuelve `${API_URL}/api/v1/reportes/7/foto`

#### Scenario: URL del mock para una foto subida
- **WHEN** `USE_MOCK = true` y se crea un reporte con foto
- **THEN** `mockApi.urlFoto(id)` devuelve el object URL creado con `URL.createObjectURL` para esa foto

#### Scenario: Imagen de muestra para reportes sembrados
- **WHEN** `USE_MOCK = true` y se pide `mockApi.urlFoto(id)` para un reporte sembrado con `tiene_foto: true`
- **THEN** devuelve una imagen de muestra válida para que la miniatura se pueda probar sin backend

#### Scenario: Misma firma en mock y API real
- **WHEN** cambia `USE_MOCK`
- **THEN** el código que consume `api.urlFoto(id)` sigue funcionando sin cambios
