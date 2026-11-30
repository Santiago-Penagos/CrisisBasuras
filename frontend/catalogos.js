export const TIPOS = {
  basura: { etiqueta: 'Basura' },
  escombros: { etiqueta: 'Escombros' },
  llantas: { etiqueta: 'Llantas' },
  otro: { etiqueta: 'Otro' }
};

export const ESTADOS = {
  reportado: { etiqueta: 'Reportado', color: '#d32f2f' },
  en_atencion: { etiqueta: 'En atención', color: '#f9a825' },
  limpiado: { etiqueta: 'Limpiado', color: '#2e7d32' }
};

const TIPO_DESCONOCIDO = { etiqueta: 'Desconocido' };
const ESTADO_DESCONOCIDO = { etiqueta: 'Desconocido', color: '#7f8c8d' };

export const TIPOS_VALIDOS = Object.keys(TIPOS);

export const infoTipo = (valor) => TIPOS[valor] ?? TIPO_DESCONOCIDO;

export const infoEstado = (valor) => ESTADOS[valor] ?? ESTADO_DESCONOCIDO;
