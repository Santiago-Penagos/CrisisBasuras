const obtenerSeccion = () => document.getElementById('mensajes');

const mostrar = (mensaje, clase) => {
  const section = obtenerSeccion();
  if (!section) {
    return;
  }

  section.textContent = '';

  const div = document.createElement('div');
  div.className = clase;
  div.textContent = mensaje;

  section.appendChild(div);
  section.classList.add('visible');
};

export const showLoading = (mensaje = 'Cargando...') => {
  mostrar(mensaje, 'loading');
};

export const showSuccess = (mensaje) => {
  mostrar(mensaje, 'success');
  setTimeout(() => {
    const section = obtenerSeccion();
    if (!section) {
      return;
    }
    section.classList.remove('visible');
    section.textContent = '';
  }, 3000);
};

export const showError = (error) => {
  const detalle = Array.isArray(error?.detail) ? error.detail[0]?.msg : error?.detail;
  const mensaje = detalle || error?.message || 'Error desconocido';
  mostrar(`Error: ${mensaje}`, 'error');
};
