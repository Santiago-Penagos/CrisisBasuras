let callbacks = {
  onIngresar: async () => {}
};
let elementos = null;

const obtenerElementos = () => {
  if (!elementos) {
    elementos = {
      modal: document.getElementById('modal-login'),
      form: document.getElementById('form-login'),
      usuario: document.getElementById('login-usuario'),
      password: document.getElementById('login-password'),
      error: document.getElementById('error-login'),
      btnCancelar: document.getElementById('btn-cancelar-login')
    };
  }
  return elementos;
};

const limpiarError = () => {
  const { error } = obtenerElementos();
  if (error) {
    error.textContent = '';
  }
};

export const mostrarError = (mensaje) => {
  const { error } = obtenerElementos();
  if (error) {
    error.textContent = mensaje;
  }
};

export const estaAbierto = () => {
  const { modal } = obtenerElementos();
  return Boolean(modal) && !modal.classList.contains('oculto');
};

export const abrirLogin = () => {
  const { modal, usuario } = obtenerElementos();
  if (!modal) {
    return;
  }
  limpiarError();
  modal.classList.remove('oculto');
  if (usuario) {
    usuario.focus();
  }
};

export const cerrarLogin = () => {
  const { modal, form } = obtenerElementos();
  if (!modal) {
    return;
  }
  modal.classList.add('oculto');
  if (form) {
    form.reset();
  }
  limpiarError();
};

export const iniciarLogin = ({ onIngresar }) => {
  callbacks = { onIngresar };
  const { form, usuario, password, btnCancelar } = obtenerElementos();
  if (!form) {
    return;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    limpiarError();

    const nombreUsuario = usuario ? usuario.value.trim() : '';
    const clave = password ? password.value : '';

    if (!nombreUsuario || !clave) {
      mostrarError('Ingresa usuario y contraseña');
      return;
    }

    callbacks.onIngresar({ usuario: nombreUsuario, password: clave });
  });

  if (btnCancelar) {
    btnCancelar.addEventListener('click', () => cerrarLogin());
  }
};
