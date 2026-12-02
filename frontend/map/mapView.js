import { ESTADOS, infoEstado, infoTipo } from '../catalogos.js';

let map;
let markersLayer;
let marcadorTemporal = null;
let esAdmin = false;
let resolverUrlFoto = () => null;
let callbacksAdmin = {
  onCambiarEstado: async () => {},
  onEliminar: async () => {}
};

const marcadoresPorId = new Map();
const COLOR_MARCADOR_TEMPORAL = '#1565c0';

const formatearFecha = (creadoEn) => {
  if (!creadoEn) {
    return '—';
  }
  const fecha = new Date(creadoEn);
  if (Number.isNaN(fecha.getTime())) {
    return '—';
  }
  return new Intl.DateTimeFormat('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Bogota'
  }).format(fecha);
};

const agregarLineaTexto = (contenedor, etiqueta, valor) => {
  const linea = document.createElement('div');
  const titulo = document.createElement('strong');
  titulo.textContent = `${etiqueta}: `;
  linea.appendChild(titulo);
  linea.appendChild(document.createTextNode(String(valor ?? '')));
  contenedor.appendChild(linea);
};

const crearPuntoEstado = (color) => {
  const punto = document.createElement('span');
  punto.className = 'popup-estado-color';
  punto.style.backgroundColor = color;
  return punto;
};

const tieneFoto = (reporte) => Boolean(reporte.tiene_foto || reporte.foto_url);

const crearMiniatura = (reporte) => {
  const url = resolverUrlFoto(reporte.id);
  if (!url) {
    const respaldo = document.createElement('span');
    respaldo.className = 'popup-foto-respaldo';
    respaldo.textContent = 'Foto no disponible';
    return respaldo;
  }

  const enlace = document.createElement('a');
  enlace.className = 'popup-foto';
  enlace.target = '_blank';
  enlace.rel = 'noopener noreferrer';
  enlace.href = url;

  const imagen = document.createElement('img');
  imagen.loading = 'lazy';
  imagen.decoding = 'async';
  imagen.alt = `Foto del reporte: ${infoTipo(reporte.tipo).etiqueta} (ID ${reporte.id})`;
  imagen.addEventListener('error', () => {
    const respaldo = document.createElement('span');
    respaldo.className = 'popup-foto-respaldo';
    respaldo.textContent = 'Foto no disponible';
    enlace.replaceWith(respaldo);
  });
  imagen.src = url;

  enlace.appendChild(imagen);
  return enlace;
};

const crearControlesAdmin = (reporte) => {
  const contenedor = document.createElement('div');
  contenedor.className = 'popup-admin';

  const label = document.createElement('label');
  label.textContent = 'Cambiar estado';

  const select = document.createElement('select');
  select.className = 'popup-admin-select';
  select.setAttribute('aria-label', 'Cambiar estado');

  if (!ESTADOS[reporte.estado]) {
    const desconocido = document.createElement('option');
    desconocido.value = '';
    desconocido.textContent = 'Desconocido';
    desconocido.disabled = true;
    desconocido.selected = true;
    select.appendChild(desconocido);
  }

  Object.entries(ESTADOS).forEach(([valor, { etiqueta }]) => {
    const opcion = document.createElement('option');
    opcion.value = valor;
    opcion.textContent = etiqueta;
    if (valor === reporte.estado) {
      opcion.selected = true;
    }
    select.appendChild(opcion);
  });

  select.addEventListener('change', () => {
    const estadoAnterior = reporte.estado;
    const nuevoEstado = select.value;
    if (!nuevoEstado || nuevoEstado === estadoAnterior) {
      return;
    }
    select.disabled = true;
    Promise.resolve()
      .then(() => callbacksAdmin.onCambiarEstado(reporte.id, nuevoEstado))
      .catch(() => {
        select.value = estadoAnterior;
        select.disabled = false;
      });
  });

  label.appendChild(select);

  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'popup-admin-eliminar';
  boton.textContent = 'Eliminar';
  boton.addEventListener('click', () => {
    if (!window.confirm('¿Eliminar este reporte? Esta acción no se puede deshacer.')) {
      return;
    }
    boton.disabled = true;
    Promise.resolve()
      .then(() => callbacksAdmin.onEliminar(reporte.id))
      .catch(() => {
        boton.disabled = false;
      });
  });

  contenedor.appendChild(label);
  contenedor.appendChild(boton);
  return contenedor;
};

const construirPopup = (reporte) => {
  const tipoInfo = infoTipo(reporte.tipo);
  const estadoInfo = infoEstado(reporte.estado);
  const contenedor = document.createElement('div');
  contenedor.className = 'popup-reporte';

  agregarLineaTexto(contenedor, 'ID', reporte.id);
  agregarLineaTexto(contenedor, 'Tipo', tipoInfo.etiqueta);
  agregarLineaTexto(contenedor, 'Descripción', reporte.descripcion);

  const lineaEstado = document.createElement('div');
  const tituloEstado = document.createElement('strong');
  tituloEstado.textContent = 'Estado: ';
  lineaEstado.appendChild(tituloEstado);
  lineaEstado.appendChild(crearPuntoEstado(estadoInfo.color));
  lineaEstado.appendChild(document.createTextNode(estadoInfo.etiqueta));
  contenedor.appendChild(lineaEstado);

  agregarLineaTexto(contenedor, 'Creado', formatearFecha(reporte.creado_en));

  if (tieneFoto(reporte)) {
    contenedor.appendChild(crearMiniatura(reporte));
  }

  if (esAdmin) {
    contenedor.appendChild(crearControlesAdmin(reporte));
  }

  L.DomEvent.disableClickPropagation(contenedor);
  L.DomEvent.disableScrollPropagation(contenedor);
  return contenedor;
};

const crearMarcador = (latlng, props) => {
  const estadoInfo = infoEstado(props.estado);
  const marker = L.circleMarker(latlng, {
    radius: 9,
    weight: 2,
    color: '#ffffff',
    fillColor: estadoInfo.color,
    fillOpacity: 0.9,
    bubblingMouseEvents: false
  }).bindPopup(construirPopup(props));
  marker.reporte = props;
  marcadoresPorId.set(String(props.id), marker);
  return marker;
};

const crearLeyenda = () => {
  const leyenda = L.control({ position: 'topright' });
  leyenda.onAdd = () => {
    const contenedor = L.DomUtil.create('div', 'leyenda');
    const titulo = L.DomUtil.create('div', 'leyenda-titulo', contenedor);
    titulo.textContent = 'Estado';
    Object.values(ESTADOS).forEach(({ etiqueta, color }) => {
      const fila = L.DomUtil.create('div', 'leyenda-fila', contenedor);
      const punto = L.DomUtil.create('span', 'leyenda-color', fila);
      punto.style.backgroundColor = color;
      const texto = L.DomUtil.create('span', 'leyenda-etiqueta', fila);
      texto.textContent = etiqueta;
    });
    return contenedor;
  };
  return leyenda;
};

export const initMap = ({ urlFoto } = {}) => {
  resolverUrlFoto = typeof urlFoto === 'function' ? urlFoto : () => null;
  map = L.map('map').setView([4.6097, -74.0817], 12); // Bogotá, zoom 12

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  markersLayer = L.layerGroup().addTo(map);
  crearLeyenda().addTo(map);
  return { map, markersLayer };
};

export const renderReportes = (featureCollection, layer) => {
  layer.clearLayers();
  marcadoresPorId.clear();

  const geoJsonLayer = L.geoJSON(featureCollection, {
    pointToLayer: (feature, latlng) => crearMarcador(latlng, feature.properties)
  });

  geoJsonLayer.eachLayer((marker) => {
    markersLayer.addLayer(marker);
  });
};

export const onMapClick = (callback) => {
  map.on('click', (event) => {
    callback({ lat: event.latlng.lat, lng: event.latlng.lng });
  });
};

export const mostrarMarcadorTemporal = ({ lat, lng }) => {
  if (marcadorTemporal) {
    marcadorTemporal.setLatLng([lat, lng]);
    return;
  }

  marcadorTemporal = L.circleMarker([lat, lng], {
    radius: 10,
    color: COLOR_MARCADOR_TEMPORAL,
    fillColor: COLOR_MARCADOR_TEMPORAL,
    fillOpacity: 0.9
  }).addTo(map);
};

export const quitarMarcadorTemporal = () => {
  if (marcadorTemporal) {
    map.removeLayer(marcadorTemporal);
    marcadorTemporal = null;
  }
};

export const centrarMapa = ({ lat, lng }) => {
  map.setView([lat, lng], map.getZoom());
};

export const agregarReporte = (reporte) => {
  const marker = crearMarcador([reporte.latitud, reporte.longitud], reporte);
  marker.addTo(markersLayer);
  return marker;
};

export const actualizarReporte = (reporte) => {
  const marker = marcadoresPorId.get(String(reporte.id));
  if (!marker) {
    return;
  }
  marker.reporte = reporte;
  marker.setStyle({ fillColor: infoEstado(reporte.estado).color });
  marker.setPopupContent(construirPopup(reporte));
  return marker;
};

export const quitarReporte = (id) => {
  const clave = String(id);
  const marker = marcadoresPorId.get(clave);
  if (!marker || !markersLayer.hasLayer(marker)) {
    return;
  }
  markersLayer.removeLayer(marker);
  marcadoresPorId.delete(clave);
};

export const configurarAdmin = ({ esAdmin: activo, onCambiarEstado, onEliminar } = {}) => {
  esAdmin = Boolean(activo);
  callbacksAdmin = {
    onCambiarEstado: onCambiarEstado || (async () => {}),
    onEliminar: onEliminar || (async () => {})
  };

  marcadoresPorId.forEach((marker) => {
    marker.setPopupContent(construirPopup(marker.reporte));
  });
};
