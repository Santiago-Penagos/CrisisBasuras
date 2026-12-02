import { api } from './api/index.js';
import {
  initMap,
  renderReportes,
  onMapClick,
  mostrarMarcadorTemporal,
  quitarMarcadorTemporal,
  centrarMapa,
  agregarReporte,
  actualizarReporte,
  quitarReporte,
  configurarAdmin
} from './map/mapView.js';
import {
  iniciarFormulario,
  abrirFormulario,
  actualizarCoordenadas,
  cerrarFormulario,
  mostrarErrores,
  estaAbierto as estaFormularioAbierto
} from './ui/formulario.js';
import {
  iniciarLogin,
  abrirLogin,
  cerrarLogin,
  estaAbierto as estaLoginAbierto,
  mostrarError as mostrarErrorLogin
} from './ui/login.js';
import {
  iniciarSesion,
  cerrarSesion,
  obtenerToken,
  estaAutenticado
} from './auth/sesion.js';
import { showLoading, showError, showSuccess } from './ui/mensajes.js';
import { crearCargaInicial } from './ui/cargaInicial.js';

document.addEventListener('DOMContentLoaded', async () => {
  // Inicializar mapa y obtener la capa de marcadores
  const { markersLayer } = initMap({ urlFoto: api.urlFoto });
  const btnAdmin = document.getElementById('btn-admin');

  function actualizarBotonAdmin() {
    if (!btnAdmin) {
      return;
    }
    btnAdmin.textContent = estaAutenticado() ? 'Cerrar sesión' : 'Admin';
  }

  function configurarModoAdmin() {
    configurarAdmin({
      esAdmin: estaAutenticado(),
      onCambiarEstado: manejarCambioEstado,
      onEliminar: manejarEliminarReporte
    });
  }

  function finalizarSesion(mensaje) {
    cerrarSesion();
    actualizarBotonAdmin();
    configurarModoAdmin();
    if (mensaje) {
      showError({ message: mensaje });
    }
  }

  function manejarErrorSesion(error) {
    if (error && error.status === 401) {
      finalizarSesion('Tu sesión expiró. Inicia sesión de nuevo.');
      return true;
    }
    return false;
  }

  async function manejarCambioEstado(id, estado) {
    try {
      const reporte = await api.cambiarEstado(id, estado, obtenerToken());
      actualizarReporte(reporte);
      showSuccess('Estado actualizado');
    } catch (error) {
      if (manejarErrorSesion(error)) {
        throw error;
      }
      if (error.status === 404) {
        quitarReporte(id);
        showError({ message: 'El reporte ya no existe' });
        throw error;
      }
      showError(error);
      throw error;
    }
  }

  async function manejarEliminarReporte(id) {
    try {
      await api.eliminarReporte(id, obtenerToken());
      quitarReporte(id);
      showSuccess('Reporte eliminado');
    } catch (error) {
      if (manejarErrorSesion(error)) {
        throw error;
      }
      if (error.status === 404) {
        quitarReporte(id);
        showError({ message: 'El reporte ya no existe' });
        throw error;
      }
      showError(error);
      throw error;
    }
  }

  function cerrarFormularioYMarcador() {
    cerrarFormulario();
    quitarMarcadorTemporal();
  }

  iniciarLogin({
    onIngresar: async ({ usuario, password }) => {
      const boton = document.getElementById('btn-ingresar-login');
      if (boton) {
        boton.disabled = true;
      }

      try {
        const { access_token } = await api.login(usuario, password);
        iniciarSesion(access_token);
        actualizarBotonAdmin();
        configurarModoAdmin();
        cerrarLogin();
        showSuccess('Sesión iniciada');
      } catch (error) {
        if (error.status === 401) {
          mostrarErrorLogin('Usuario o contraseña incorrectos');
        } else {
          mostrarErrorLogin(error.message || 'No se pudo iniciar sesión');
        }
      } finally {
        if (boton) {
          boton.disabled = false;
        }
      }
    }
  });

  if (btnAdmin) {
    btnAdmin.addEventListener('click', () => {
      if (estaAutenticado()) {
        finalizarSesion(null);
        showSuccess('Sesión cerrada');
      } else {
        if (estaFormularioAbierto()) {
          cerrarFormularioYMarcador();
        }
        btnAdmin.focus();
        abrirLogin();
      }
    });
  }

  actualizarBotonAdmin();
  configurarModoAdmin();

  iniciarFormulario({
    onEnviar: async (formData) => {
      const boton = document.getElementById('btn-crear');
      if (boton) {
        boton.disabled = true;
      }

      try {
        const reporte = await api.crearReporte(formData);
        cerrarFormularioYMarcador();
        agregarReporte(reporte);
        showSuccess('Reporte creado');
      } catch (error) {
        mostrarErrores({ general: error.message || 'No se pudo crear el reporte' });
      } finally {
        if (boton) {
          boton.disabled = false;
        }
      }
    },
    onCancelar: () => {
      cerrarFormularioYMarcador();
    }
  });

  onMapClick((coords) => {
    if (estaLoginAbierto()) {
      return;
    }
    mostrarMarcadorTemporal(coords);
    if (estaFormularioAbierto()) {
      actualizarCoordenadas(coords);
    } else {
      abrirFormulario(coords);
    }
  });

  document.getElementById('btn-ubicacion').addEventListener('click', () => {
    if (estaLoginAbierto()) {
      return;
    }
    if (!navigator.geolocation) {
      showError({ message: 'No se pudo obtener tu ubicación. Toca el mapa para marcar el punto.' });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (estaLoginAbierto()) {
          return;
        }
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        centrarMapa(coords);
        mostrarMarcadorTemporal(coords);
        abrirFormulario(coords);
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          showError({ message: 'No se pudo acceder a la ubicación. Toca el mapa para marcar el punto.' });
        } else {
          showError({ message: 'No se pudo obtener tu ubicación. Toca el mapa para marcar el punto.' });
        }
      },
      { timeout: 10000 }
    );
  });

  const cargaInicial = crearCargaInicial({
    cargar: () => api.getReportes(),
    alCargar: (reportes) => renderReportes(reportes, markersLayer),
    mostrarCarga: showLoading,
    mostrarError: showError,
    mostrarExito: showSuccess
  });

  cargaInicial.iniciar();
});
