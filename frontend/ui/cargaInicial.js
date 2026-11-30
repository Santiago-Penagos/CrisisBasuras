const MS_AVISO_DESPERTAR = 5000;
const MS_TIMEOUT = 75000;
const MENSAJE_CARGANDO = 'Cargando...';
const MENSAJE_DESPERTAR = 'El servidor está despertando, puede tardar hasta un minuto…';
const MENSAJE_TIMEOUT = 'El servidor está tardando demasiado. Revisa tu conexión e intenta de nuevo.';

export const crearCargaInicial = ({
  cargar,
  alCargar,
  mostrarCarga,
  mostrarError,
  mostrarExito,
  msAvisoDespertar = MS_AVISO_DESPERTAR,
  msTimeout = MS_TIMEOUT
}) => {
  let intentoActual = 0;
  let temporizadorDespertar = null;
  let temporizadorTimeout = null;

  const limpiarTemporizadores = () => {
    if (temporizadorDespertar) {
      clearTimeout(temporizadorDespertar);
      temporizadorDespertar = null;
    }
    if (temporizadorTimeout) {
      clearTimeout(temporizadorTimeout);
      temporizadorTimeout = null;
    }
  };

  const iniciar = () => {
    intentoActual += 1;
    const intento = intentoActual;
    let finalizado = false;

    limpiarTemporizadores();
    mostrarCarga(MENSAJE_CARGANDO);

    temporizadorDespertar = setTimeout(() => {
      if (!finalizado && intento === intentoActual) {
        mostrarCarga(MENSAJE_DESPERTAR);
      }
    }, msAvisoDespertar);

    const timeout = new Promise((_, rechazar) => {
      temporizadorTimeout = setTimeout(() => {
        rechazar(new Error(MENSAJE_TIMEOUT));
      }, msTimeout);
    });

    Promise.race([cargar(), timeout])
      .then((reportes) => {
        if (finalizado || intento !== intentoActual) {
          return;
        }
        finalizado = true;
        limpiarTemporizadores();
        alCargar(reportes);
        mostrarExito('Reportes cargados exitosamente');
      })
      .catch((error) => {
        if (finalizado || intento !== intentoActual) {
          return;
        }
        finalizado = true;
        limpiarTemporizadores();
        mostrarError(error, { onReintentar: iniciar });
      });
  };

  return { iniciar };
};
