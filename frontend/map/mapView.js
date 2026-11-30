import { ESTADOS, infoEstado, infoTipo } from '../catalogos.js';

let map;
let markersLayer;
let marcadorTemporal = null;

const COLOR_MARCADOR_TEMPORAL = '#1565c0';

const escaparHTML = (texto) => String(texto ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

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

const construirPopup = ({ id, tipo, descripcion, estado, creado_en }) => {
  const tipoInfo = infoTipo(tipo);
  const estadoInfo = infoEstado(estado);
  return `
  <strong>ID: ${escaparHTML(id)}</strong><br/>
  <strong>Tipo: ${escaparHTML(tipoInfo.etiqueta)}</strong><br/>
  <strong>Descripción: ${escaparHTML(descripcion)}</strong><br/>
  <strong>Estado: <span class="popup-estado-color" style="background-color:${estadoInfo.color};"></span>${escaparHTML(estadoInfo.etiqueta)}</strong><br/>
  <strong>Creado: ${escaparHTML(formatearFecha(creado_en))}</strong>
`;
};

const crearMarcador = (latlng, props) => {
  const estadoInfo = infoEstado(props.estado);
  return L.circleMarker(latlng, {
    radius: 9,
    weight: 2,
    color: '#ffffff',
    fillColor: estadoInfo.color,
    fillOpacity: 0.9
  }).bindPopup(construirPopup(props));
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

export const initMap = () => {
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

  L.geoJSON(featureCollection, {
    pointToLayer: (feature, latlng) => crearMarcador(latlng, feature.properties)
  }).addTo(layer);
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
