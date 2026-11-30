let token = null;

export const iniciarSesion = (nuevoToken) => {
  token = nuevoToken || null;
};

export const cerrarSesion = () => {
  token = null;
};

export const obtenerToken = () => token;

export const estaAutenticado = () => Boolean(token);
