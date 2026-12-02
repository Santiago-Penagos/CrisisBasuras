// Produccion: reemplaza con la URL real de tu backend en Render.
// Ejemplo: 'https://backend-crisis-basura.onrender.com'
const API_URL_PRODUCCION = 'https://backend-crisis-basura.onrender.com';

const esLocal =
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1';

export const API_URL = esLocal ? 'http://localhost:3000' : API_URL_PRODUCCION;
export const USE_MOCK = false;
