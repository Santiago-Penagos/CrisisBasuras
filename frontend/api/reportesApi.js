import { API_URL } from '../config.js';

const crearError = (mensaje, status) => {
  const error = new Error(mensaje);
  error.status = status;
  return error;
};

const extraerMensajeError = async (response, mensajePorDefecto) => {
  try {
    const data = await response.json();
    if (Array.isArray(data.detail)) {
      return data.detail[0]?.msg || mensajePorDefecto;
    }
    if (data.detail) {
      return data.detail;
    }
  } catch (_) {
    // La respuesta no traía JSON; se usa el mensaje por defecto
  }
  return mensajePorDefecto;
};

export const getReportes = async () => {
  const response = await fetch(`${API_URL}/api/v1/reportes`);
  if (!response.ok) {
    throw new Error(`Error ${response.status}: No se pudieron cargar los reportes`);
  }
  const data = await response.json();
  return data;
};

export const crearReporte = async (formData) => {
  let response;
  try {
    response = await fetch(`${API_URL}/api/v1/reportes`, {
      method: 'POST',
      body: formData
    });
  } catch (_) {
    throw new Error('No hay conexión con el servidor, intenta de nuevo');
  }

  if (!response.ok) {
    const mensaje = await extraerMensajeError(response, 'No se pudo crear el reporte');
    throw crearError(mensaje, response.status);
  }

  return response.json();
};

export const login = async (usuario, password) => {
  let response;
  try {
    response = await fetch(`${API_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, password })
    });
  } catch (_) {
    throw new Error('No hay conexión con el servidor, intenta de nuevo');
  }

  if (!response.ok) {
    const mensaje = await extraerMensajeError(response, 'Usuario o contraseña incorrectos');
    throw crearError(mensaje, response.status);
  }

  return response.json();
};

export const cambiarEstado = async (id, estado, token) => {
  let response;
  try {
    response = await fetch(`${API_URL}/api/v1/reportes/${id}/estado`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ estado })
    });
  } catch (_) {
    throw new Error('No hay conexión con el servidor, intenta de nuevo');
  }

  if (!response.ok) {
    const mensaje = await extraerMensajeError(response, 'No se pudo actualizar el estado');
    throw crearError(mensaje, response.status);
  }

  return response.json();
};

export const eliminarReporte = async (id, token) => {
  let response;
  try {
    response = await fetch(`${API_URL}/api/v1/reportes/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
  } catch (_) {
    throw new Error('No hay conexión con el servidor, intenta de nuevo');
  }

  if (!response.ok) {
    const mensaje = await extraerMensajeError(response, 'No se pudo eliminar el reporte');
    throw crearError(mensaje, response.status);
  }

  if (response.status === 204) {
    return;
  }

  return response.json();
};
