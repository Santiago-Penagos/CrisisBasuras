const USUARIO_MOCK = 'admin';
const PASSWORD_MOCK = 'admin123';
const TOKEN_MOCK = 'mock-token';
const ESTADOS_VALIDOS = ['reportado', 'en_atencion', 'limpiado'];
const RETRASO_GET_REPORTES_MS = 500;

const crearError = (mensaje, status) => {
  const error = new Error(mensaje);
  error.status = status;
  return error;
};

const validarToken = (token) => {
  if (token !== TOKEN_MOCK) {
    throw crearError('Sesión inválida o vencida', 401);
  }
};

const fotosPorId = new Map();

const crearImagenMuestra = (id) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="220"><rect width="320" height="220" fill="#dfe6e9"/><text x="160" y="105" text-anchor="middle" font-family="sans-serif" font-size="20" fill="#2c3e50">Foto de muestra</text><text x="160" y="135" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#636e72">Reporte #${id}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const buscarReporte = (id) => reportes.find(
  (feature) => feature.properties.id === Number(id)
);

const construirReporte = (feature, actualizadoEn = feature.properties.creado_en) => {
  const [longitud, latitud] = feature.geometry.coordinates;
  return {
    id: feature.properties.id,
    latitud,
    longitud,
    tipo: feature.properties.tipo,
    descripcion: feature.properties.descripcion,
    estado: feature.properties.estado,
    foto_url: feature.properties.tiene_foto
      ? `/api/v1/reportes/${feature.properties.id}/foto`
      : null,
    creado_en: feature.properties.creado_en,
    actualizado_en: actualizadoEn
  };
};

const reportes = [
  {
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [-74.0817, 4.6097] },
    properties: {
      id: 1,
      tipo: 'escombros',
      descripcion: 'Escombros en el andén frente al parque',
      estado: 'reportado',
      tiene_foto: true,
      creado_en: '2026-11-24T20:30:00Z'
    }
  },
  {
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [-74.05, 4.62] },
    properties: {
      id: 2,
      tipo: 'basura',
      descripcion: 'Basura en la calle 50 cerca de la tienda',
      estado: 'en_atencion',
      tiene_foto: false,
      creado_en: '2026-11-24T21:00:00Z'
    }
  },
  {
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [-74.09, 4.58] },
    properties: {
      id: 3,
      tipo: 'llantas',
      descripcion: 'Llantas abandonadas en el barrio',
      estado: 'limpiado',
      tiene_foto: true,
      creado_en: '2026-11-24T21:30:00Z'
    }
  },
  {
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [-74.07, 4.61] },
    properties: {
      id: 4,
      tipo: 'otro',
      descripcion: 'Residuos electrónicos en el contenedor',
      estado: 'reportado',
      tiene_foto: false,
      creado_en: '2026-11-24T22:00:00Z'
    }
  },
  {
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [-74.06, 4.63] },
    properties: {
      id: 5,
      tipo: 'escombros',
      descripcion: 'Escombros en la entrada del colegio',
      estado: 'en_atencion',
      tiene_foto: true,
      creado_en: '2026-11-24T22:30:00Z'
    }
  }
];

reportes
  .filter((feature) => feature.properties.tiene_foto)
  .forEach((feature) => {
    fotosPorId.set(String(feature.properties.id), crearImagenMuestra(feature.properties.id));
  });

export const urlFoto = (id) => fotosPorId.get(String(id)) ?? null;

export const getReportes = async () => {
  await new Promise(resolve => setTimeout(resolve, RETRASO_GET_REPORTES_MS));
  return {
    type: 'FeatureCollection',
    features: reportes
  };
};

export const crearReporte = async (formData) => {
  // Simulate network delay of 500ms
  await new Promise(resolve => setTimeout(resolve, 500));

  const latitud = Number(formData.get('latitud'));
  const longitud = Number(formData.get('longitud'));
  const tipo = formData.get('tipo');
  const descripcion = formData.get('descripcion');
  const foto = formData.get('foto');
  const tieneFoto = foto instanceof Blob && foto.size > 0;

  const nuevoId = reportes.reduce(
    (max, feature) => Math.max(max, feature.properties.id),
    0
  ) + 1;
  const creadoEn = new Date().toISOString();

  if (tieneFoto) {
    fotosPorId.set(String(nuevoId), URL.createObjectURL(foto));
  }

  const reporte = {
    id: nuevoId,
    latitud,
    longitud,
    tipo,
    descripcion,
    estado: 'reportado',
    foto_url: tieneFoto ? `/api/v1/reportes/${nuevoId}/foto` : null,
    creado_en: creadoEn,
    actualizado_en: creadoEn
  };

  reportes.push({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [longitud, latitud] },
    properties: {
      id: reporte.id,
      tipo: reporte.tipo,
      descripcion: reporte.descripcion,
      estado: reporte.estado,
      tiene_foto: tieneFoto,
      creado_en: reporte.creado_en
    }
  });

  return reporte;
};

export const login = async (usuario, password) => {
  if (usuario !== USUARIO_MOCK || password !== PASSWORD_MOCK) {
    throw crearError('Usuario o contraseña incorrectos', 401);
  }

  return {
    access_token: TOKEN_MOCK,
    token_type: 'bearer'
  };
};

export const cambiarEstado = async (id, estado, token) => {
  validarToken(token);

  if (!ESTADOS_VALIDOS.includes(estado)) {
    throw crearError('Estado inválido', 422);
  }

  const feature = buscarReporte(id);
  if (!feature) {
    throw crearError('El reporte no existe', 404);
  }

  feature.properties.estado = estado;
  return construirReporte(feature, new Date().toISOString());
};

export const eliminarReporte = async (id, token) => {
  validarToken(token);

  const indice = reportes.findIndex(
    (feature) => feature.properties.id === Number(id)
  );
  if (indice === -1) {
    throw crearError('El reporte no existe', 404);
  }

  reportes.splice(indice, 1);
};
