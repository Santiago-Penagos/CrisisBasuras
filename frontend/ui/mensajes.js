const obtenerSeccion = () => document.getElementById('mensajes');

let temporizadorExito = null;

const cancelarAutoOcultado = () => {
  if (temporizadorExito) {
    clearTimeout(temporizadorExito);
    temporizadorExito = null;
  }
};

const limpiar = () => {
  cancelarAutoOcultado();
  const section = obtenerSeccion();
  if (section) {
    section.replaceChildren();
  }
};

const mostrar = (mensaje, clase, { onReintentar } = {}) => {
  const section = obtenerSeccion();
  if (!section) {
    return;
  }

  cancelarAutoOcultado();

  const aviso = document.createElement('div');
  aviso.className = `aviso ${clase}`;

  const texto = document.createElement('span');
  texto.className = 'aviso-texto';
  texto.textContent = mensaje;
  aviso.appendChild(texto);

  if (typeof onReintentar === 'function') {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'aviso-reintentar';
    boton.textContent = 'Reintentar';
    boton.addEventListener('click', () => {
      limpiar();
      onReintentar();
    });
    aviso.appendChild(boton);
  }

  section.replaceChildren(aviso);
};

export const showLoading = (mensaje = 'Cargando...') => {
  mostrar(mensaje, 'loading');
};

export const showSuccess = (mensaje) => {
  mostrar(mensaje, 'success');
  temporizadorExito = setTimeout(limpiar, 3000);
};

export const showError = (error, opciones = {}) => {
  const detalle = Array.isArray(error?.detail) ? error.detail[0]?.msg : error?.detail;
  const mensaje = detalle
    || error?.message
    || (typeof error === 'string' ? error : '')
    || 'Ocurrió un error inesperado. Intenta de nuevo.';
  mostrar(mensaje, 'error', opciones);
};
