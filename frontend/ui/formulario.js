import { TIPOS, TIPOS_VALIDOS } from '../catalogos.js';

let callbacks = { onEnviar: () => {}, onCancelar: () => {} };
let elementos = null;
let elementoFocoOrigen = null;

const obtenerElementos = () => {
  if (elementos) {
    return elementos;
  }
  elementos = {
    modal: document.getElementById('modal-reporte'),
    form: document.getElementById('form-reporte'),
    latitud: document.getElementById('latitud'),
    longitud: document.getElementById('longitud'),
    coordenadas: document.getElementById('coordenadas'),
    tipo: document.getElementById('tipo'),
    descripcion: document.getElementById('descripcion'),
    contador: document.getElementById('contador-descripcion'),
    foto: document.getElementById('foto'),
    fotoCamara: document.getElementById('foto-camara'),
    vistaPrevia: document.getElementById('vista-previa-foto'),
    imgVistaPrevia: document.getElementById('img-vista-previa'),
    btnQuitarFoto: document.getElementById('btn-quitar-foto')
  };
  return elementos;
};

const MENSAJE_TIPO_INVALIDO = `Debe ser uno de: ${TIPOS_VALIDOS.join(', ')}`;
const TIPOS_FOTO_VALIDOS = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FOTO_BYTES = 5 * 1024 * 1024;
const MENSAJE_FOTO_FORMATO = "Formato no compatible. Usa JPG, PNG o WEBP; en iPhone puedes elegir 'Más compatible' en Ajustes > Cámara > Formatos";
const MENSAJE_FOTO_TAMANO = 'La foto no puede superar los 5 MB';

let urlVistaPrevia = null;

const validarFoto = (foto) => {
  if (!foto) {
    return null;
  }
  if (!TIPOS_FOTO_VALIDOS.includes(foto.type)) {
    return MENSAJE_FOTO_FORMATO;
  }
  if (foto.size > MAX_FOTO_BYTES) {
    return MENSAJE_FOTO_TAMANO;
  }
  return null;
};

const revocarVistaPrevia = () => {
  if (urlVistaPrevia) {
    URL.revokeObjectURL(urlVistaPrevia);
    urlVistaPrevia = null;
  }
};

const actualizarVistaPrevia = (foto) => {
  const el = obtenerElementos();
  revocarVistaPrevia();
  if (!foto) {
    el.imgVistaPrevia.removeAttribute('src');
    el.vistaPrevia.hidden = true;
    return;
  }
  urlVistaPrevia = URL.createObjectURL(foto);
  el.imgVistaPrevia.src = urlVistaPrevia;
  el.vistaPrevia.hidden = false;
};

const poblarTipos = (select) => {
  select.querySelectorAll('option[value]:not([value=""])').forEach((option) => option.remove());
  Object.entries(TIPOS).forEach(([valor, { etiqueta }]) => {
    const option = document.createElement('option');
    option.value = valor;
    option.textContent = etiqueta;
    select.appendChild(option);
  });
};

const actualizarTextoCoordenadas = (el, lat, lng) => {
  el.coordenadas.textContent = `Lat: ${Number(lat).toFixed(6)}, Lng: ${Number(lng).toFixed(6)}`;
};

const limpiarErrores = () => {
  document.querySelectorAll('.error-campo').forEach((span) => {
    span.textContent = '';
  });
};

export const validarReporte = (datos) => {
  const errores = {};

  const latitudTexto = String(datos.latitud ?? '').trim();
  const latitud = Number(latitudTexto);
  if (latitudTexto === '' || !Number.isFinite(latitud) || latitud < -90 || latitud > 90) {
    errores.latitud = 'Debe ser un número entre -90 y 90';
  }

  const longitudTexto = String(datos.longitud ?? '').trim();
  const longitud = Number(longitudTexto);
  if (longitudTexto === '' || !Number.isFinite(longitud) || longitud < -180 || longitud > 180) {
    errores.longitud = 'Debe ser un número entre -180 y 180';
  }

  if (!TIPOS_VALIDOS.includes(datos.tipo)) {
    errores.tipo = MENSAJE_TIPO_INVALIDO;
  }

  const descripcion = String(datos.descripcion ?? '').trim();
  if (descripcion.length < 1 || descripcion.length > 300) {
    errores.descripcion = 'Debe tener entre 1 y 300 caracteres';
  }

  const errorFoto = validarFoto(datos.foto);
  if (errorFoto) {
    errores.foto = errorFoto;
  }

  return { valido: Object.keys(errores).length === 0, errores };
};

export const mostrarErrores = (errores) => {
  Object.entries(errores).forEach(([campo, mensaje]) => {
    const span = document.getElementById(`error-${campo}`);
    if (span) {
      span.textContent = mensaje;
    }
  });
};

export const estaAbierto = () => !obtenerElementos().modal.classList.contains('oculto');

const guardarFocoOrigen = () => {
  const activo = document.activeElement;
  if (activo && activo !== document.body && activo !== document.documentElement) {
    elementoFocoOrigen = activo;
    return;
  }
  elementoFocoOrigen = document.getElementById('map');
};

const restaurarFoco = () => {
  const el = obtenerElementos();
  const origen = elementoFocoOrigen;
  if (origen && origen.isConnected && !el.modal.contains(origen)) {
    origen.focus();
  } else {
    const mapa = document.getElementById('map');
    if (mapa) {
      if (!mapa.hasAttribute('tabindex')) {
        mapa.setAttribute('tabindex', '-1');
      }
      mapa.focus();
    }
  }
  elementoFocoOrigen = null;
};

export const abrirFormulario = ({ lat, lng }) => {
  const el = obtenerElementos();
  if (!estaAbierto()) {
    guardarFocoOrigen();
  }
  el.latitud.value = String(lat);
  el.longitud.value = String(lng);
  actualizarTextoCoordenadas(el, lat, lng);
  el.modal.classList.remove('oculto');
  el.tipo.focus();
};

export const actualizarCoordenadas = ({ lat, lng }) => {
  const el = obtenerElementos();
  if (el.modal.classList.contains('oculto')) {
    return;
  }
  el.latitud.value = String(lat);
  el.longitud.value = String(lng);
  actualizarTextoCoordenadas(el, lat, lng);
};

export const cerrarFormulario = () => {
  const el = obtenerElementos();
  const estabaAbierto = !el.modal.classList.contains('oculto');
  el.modal.classList.add('oculto');
  el.form.reset();
  actualizarVistaPrevia(null);
  el.latitud.value = '';
  el.longitud.value = '';
  el.coordenadas.textContent = '';
  el.contador.textContent = '0';
  limpiarErrores();
  if (estabaAbierto) {
    restaurarFoco();
  }
};

export const iniciarFormulario = ({ onEnviar, onCancelar }) => {
  callbacks = { onEnviar, onCancelar };
  const el = obtenerElementos();
  poblarTipos(el.tipo);

  el.form.addEventListener('submit', (event) => {
    event.preventDefault();
    limpiarErrores();

    const datos = {
      latitud: el.latitud.value,
      longitud: el.longitud.value,
      tipo: el.tipo.value,
      descripcion: el.descripcion.value,
      foto: el.foto.files?.[0] ?? null
    };

    const { valido, errores } = validarReporte(datos);
    if (!valido) {
      mostrarErrores(errores);
      return;
    }

    const formData = new FormData();
    formData.append('latitud', datos.latitud);
    formData.append('longitud', datos.longitud);
    formData.append('tipo', datos.tipo);
    formData.append('descripcion', datos.descripcion.trim());
    if (datos.foto) {
      formData.append('foto', datos.foto);
    }
    callbacks.onEnviar(formData);
  });

  el.form.querySelector('#btn-cancelar').addEventListener('click', () => {
    callbacks.onCancelar();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !estaAbierto()) {
      return;
    }
    event.preventDefault();
    callbacks.onCancelar();
  });

  el.descripcion.addEventListener('input', () => {
    el.contador.textContent = String(el.descripcion.value.length);
  });

  el.foto.addEventListener('change', () => {
    const archivo = el.foto.files?.[0] ?? null;
    const errorFoto = validarFoto(archivo);
    const span = document.getElementById('error-foto');
    if (span) {
      span.textContent = errorFoto ?? '';
    }
    actualizarVistaPrevia(errorFoto ? null : archivo);
  });
  // La foto tomada con la camara se pasa al input principal (#foto),
  // asi la validacion, la vista previa y el envio siguen igual.
  el.fotoCamara.addEventListener('change', () => {
    const archivo = el.fotoCamara.files?.[0];
    if (!archivo) {
      return;
    }
    const transferencia = new DataTransfer();
    transferencia.items.add(archivo);
    el.foto.files = transferencia.files;
    el.fotoCamara.value = '';
    el.foto.dispatchEvent(new Event('change'));
  });
  el.btnQuitarFoto.addEventListener('click', () => {
    el.foto.value = '';
    const span = document.getElementById('error-foto');
    if (span) {
      span.textContent = '';
    }
    actualizarVistaPrevia(null);
  });
};
