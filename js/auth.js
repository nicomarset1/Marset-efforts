function showLogin() {
  document.getElementById("register-section").style.display = "none";
  document.getElementById("login-section").style.display = "";
  document.getElementById("login-error").textContent = "";
  document.getElementById("register-error").textContent = "";
}

function showRegister() {
  document.getElementById("register-section").style.display = "";
  document.getElementById("login-section").style.display = "none";
  document.getElementById("login-error").textContent = "";
  document.getElementById("register-error").textContent = "";
}

function notificar(mensaje, tipo = "success") {
  if (typeof mostrarNotificacion === "function") {
    mostrarNotificacion(mensaje, tipo);
    return;
  }

  if (typeof mostrarToast === "function") {
    mostrarToast(mensaje, tipo);
    return;
  }

  if (tipo === "error") {
    alert(mensaje);
    return;
  }

  console.log(mensaje);
}

function login() {
  const email = document.getElementById("login-email").value.trim();
  const pass = document.getElementById("login-pass").value;
  const errorElem = document.getElementById("login-error");

  errorElem.textContent = "";

  if (!email || !pass) {
    errorElem.textContent = "Ingresá tu email y contraseña.";
    return;
  }

  window.modoInvitado = false;

  auth.signInWithEmailAndPassword(email, pass)
    .catch(e => {
      errorElem.textContent = traducirErrorFirebase(e.message);
    });
}

function loginGoogle() {
  const provider = new firebase.auth.GoogleAuthProvider();

  window.modoInvitado = false;

  auth.signInWithPopup(provider).catch(e => {
    document.getElementById("login-error").textContent =
      traducirErrorFirebase(e.message);
  });
}

function register() {
  const nombre = document.getElementById("register-nombre").value.trim();
  const negocio = document.getElementById("register-negocio").value.trim();
  const tel = document.getElementById("register-tel").value.trim();
  const direccion = document.getElementById("register-direccion").value.trim();
  const email = document.getElementById("register-email").value.trim();
  const pass = document.getElementById("register-pass").value;
  const errorElem = document.getElementById("register-error");

  errorElem.textContent = "";

  if (!nombre || !negocio || !tel || !direccion || !email || !pass) {
    errorElem.textContent = "Por favor, completá todos los campos.";
    return;
  }

  window.modoInvitado = false;

  auth.createUserWithEmailAndPassword(email, pass)
    .then(cred => {
      return db.collection("usuarios").doc(cred.user.uid).set({
        info: {
          nombre,
          negocio,
          telefono: tel,
          direccion,
          email,
          proveedor: "email",
          perfilCompleto: true,
          creadoEn: new Date().toISOString()
        },
        clientes: [],
        ordenes: [],
        serviciosFrecuentes: []
      });
    })
    .then(() => {
      notificar("Cuenta creada correctamente. Ya podés iniciar sesión.", "success");
      showLogin();
    })
    .catch(e => {
      errorElem.textContent = traducirErrorFirebase(e.message);
    });
}

function logout() {
  if (window.modoInvitado) {
    salirModoInvitado();
    return;
  }

  auth.signOut();
}

function traducirErrorFirebase(mensaje) {
  if (!mensaje) return "Ocurrió un error.";

  if (mensaje.includes("auth/user-not-found")) {
    return "No existe una cuenta con ese email.";
  }

  if (mensaje.includes("auth/wrong-password")) {
    return "La contraseña es incorrecta.";
  }

  if (mensaje.includes("auth/email-already-in-use")) {
    return "Ya existe una cuenta con ese email.";
  }

  if (mensaje.includes("auth/weak-password")) {
    return "La contraseña debe tener al menos 6 caracteres.";
  }

  if (mensaje.includes("auth/invalid-email")) {
    return "El email no es válido.";
  }

  if (mensaje.includes("auth/popup-closed-by-user")) {
    return "Cerraste la ventana de Google antes de terminar.";
  }

  if (mensaje.includes("auth/unauthorized-domain")) {
    return "Este dominio no está autorizado en Firebase para iniciar sesión.";
  }

  return mensaje;
}

// ================= MODO INVITADO =================

function entrarComoInvitado() {
  window.modoInvitado = true;
  currentUser = null;

  window.currentUserInfo = {
    nombre: "Invitado",
    negocio: "Negocio de prueba",
    telefono: "Sin teléfono",
    direccion: "Modo demostración",
    email: "invitado@demo.com",
    proveedor: "invitado",
    perfilCompleto: true
  };

  cargarDatosDemoInvitado();

  document.getElementById("auth-card").style.display = "none";
  document.getElementById("app-section").style.display = "";

  actualizarHeaderInvitado();

  if (typeof renderTodo === "function") {
    renderTodo();
  }

  notificar("Entraste en modo invitado. Los datos son de prueba y no se guardan.", "info");
}

function cargarDatosDemoInvitado() {
  clientes = [
    {
      nombre: "Juan Pérez",
      telefono: "223 555-0101"
    },
    {
      nombre: "María Gómez",
      telefono: "223 555-0202"
    },
    {
      nombre: "Carlos Rodríguez",
      telefono: "223 555-0303"
    }
  ];

  ordenes = [
    {
      numeroOrden: 1,
      cliente: "Juan Pérez",
      servicios: [
        {
          descripcion: "Pulido de ópticas",
          costo: 50000
        }
      ],
      costo: 50000,
      estado: "pendiente",
      estadoPago: "parcial",
      metodoPago: "mercado_pago",
      montoPagado: 20000,
      pendientePago: 30000,
      observaciones: "Ejemplo de orden pendiente con pago parcial.",
      fecha: new Date().toISOString()
    },
    {
      numeroOrden: 2,
      cliente: "María Gómez",
      servicios: [
        {
          descripcion: "Cambio de frenos",
          costo: 80000
        }
      ],
      costo: 80000,
      estado: "terminado",
      estadoPago: "pagado",
      metodoPago: "transferencia",
      montoPagado: 80000,
      pendientePago: 0,
      observaciones: "Trabajo finalizado y cobrado.",
      fecha: new Date().toISOString()
    },
    {
      numeroOrden: 3,
      cliente: "Carlos Rodríguez",
      servicios: [
        {
          descripcion: "Diagnóstico general",
          costo: 25000
        }
      ],
      costo: 25000,
      estado: "cancelado",
      estadoPago: "no_pagado",
      metodoPago: "sin_especificar",
      montoPagado: 0,
      pendientePago: 0,
      observaciones: "Orden cancelada de ejemplo.",
      fecha: new Date().toISOString()
    }
  ];

  serviciosFrecuentes = [
    {
      nombre: "Pulido de ópticas",
      precio: 50000,
      incluirPrecio: true
    },
    {
      nombre: "Diagnóstico general",
      precio: 25000,
      incluirPrecio: true
    },
    {
      nombre: "Mano de obra",
      precio: 0,
      incluirPrecio: false
    }
  ];

  if (typeof normalizarOrdenes === "function") {
    normalizarOrdenes();
  }

  if (typeof normalizarServiciosFrecuentes === "function") {
    normalizarServiciosFrecuentes();
  }
}

function actualizarHeaderInvitado() {
  const bienvenida =
    document.getElementById("bienvenida-usuario");

  if (bienvenida) {
    bienvenida.innerText =
      "Modo invitado: los datos son de prueba y no se guardan.";
  }

  const headerNegocio =
    document.getElementById("headerNegocio");

  if (headerNegocio) {
    headerNegocio.innerText = "Negocio de prueba";
  }

  const headerUsuario =
    document.getElementById("headerUsuario");

  if (headerUsuario) {
    headerUsuario.innerText = "Modo invitado";
  }

  const logoutBtn =
    document.getElementById("logout-btn");

  if (logoutBtn) {
    logoutBtn.innerText = "Iniciar sesión";
  }

  const crearCuentaBtn =
  document.querySelector(".menu-crear-cuenta");

if (crearCuentaBtn) {
  crearCuentaBtn.style.display = "flex";
}

document.body.classList.add("modo-invitado");
}

function salirModoInvitado() {
  window.modoInvitado = false;
  currentUser = null;
  window.currentUserInfo = undefined;

  clientes = [];
  ordenes = [];
  serviciosFrecuentes = [];

  document.getElementById("app-section").style.display = "none";
  document.getElementById("auth-card").style.display = "";

  const logoutBtn =
    document.getElementById("logout-btn");

  if (logoutBtn) {
    logoutBtn.innerText = "Cerrar sesión";
  }

  showLogin();

  const crearCuentaBtn =
  document.querySelector(".menu-crear-cuenta");

if (crearCuentaBtn) {
  crearCuentaBtn.style.display = "none";
}

document.body.classList.remove("modo-invitado");
}

function crearCuentaDesdeInvitado() {
  salirModoInvitado();
  showRegister();
}

// ================= ONBOARDING GOOGLE =================

function asegurarModalOnboarding() {
  if (document.getElementById("overlayOnboardingNegocio")) return;

  document.body.insertAdjacentHTML("beforeend", `
    <div id="overlayOnboardingNegocio" class="modal-overlay">
      <div class="modal-content modal-edicion">
        <h2>Completá los datos de tu negocio</h2>

        <p class="section-subtitle">
          Necesitamos estos datos para personalizar tu panel, presupuestos y registros.
        </p>

        <label class="edit-label">Tu nombre</label>
        <input id="onboardingNombre" placeholder="Nombre del responsable">

        <label class="edit-label">Nombre del negocio</label>
        <input id="onboardingNegocio" placeholder="Ej: Taller Marset">

        <label class="edit-label">Teléfono del negocio</label>
        <input id="onboardingTelefono" placeholder="Teléfono de contacto">

        <label class="edit-label">Dirección del negocio</label>
        <input id="onboardingDireccion" placeholder="Dirección">

        <p id="onboardingError" class="form-error"></p>

        <div class="edit-actions">
          <button class="btn-editar-guardar" onclick="guardarOnboardingNegocio()">
            Guardar y continuar
          </button>

          <button class="btn-editar-cancelar" onclick="logout()">
            Cerrar sesión
          </button>
        </div>
      </div>
    </div>
  `);
}

function mostrarOnboardingNegocio(user, infoExistente = {}) {
  asegurarModalOnboarding();

  document.getElementById("auth-card").style.display = "none";
  document.getElementById("app-section").style.display = "none";

  document.getElementById("onboardingNombre").value =
    infoExistente.nombre || user.displayName || "";

  document.getElementById("onboardingNegocio").value =
    infoExistente.negocio || "";

  document.getElementById("onboardingTelefono").value =
    infoExistente.telefono || "";

  document.getElementById("onboardingDireccion").value =
    infoExistente.direccion || "";

  const error =
    document.getElementById("onboardingError");

  if (error) {
    error.textContent = "";
  }

  document.getElementById("overlayOnboardingNegocio").style.display = "flex";
}

async function guardarOnboardingNegocio() {
  if (!currentUser) return;

  const nombre =
    document.getElementById("onboardingNombre").value.trim();

  const negocio =
    document.getElementById("onboardingNegocio").value.trim();

  const telefono =
    document.getElementById("onboardingTelefono").value.trim();

  const direccion =
    document.getElementById("onboardingDireccion").value.trim();

  const error =
    document.getElementById("onboardingError");

  if (error) {
    error.textContent = "";
  }

  if (!nombre || !negocio || !telefono || !direccion) {
    if (error) {
      error.textContent = "Completá todos los datos del negocio para continuar.";
    } else {
      notificar("Completá todos los datos del negocio para continuar.", "error");
    }

    return;
  }

  const docRef =
    db.collection("usuarios").doc(currentUser.uid);

  const docSnap =
    await docRef.get();

  const dataActual =
    docSnap.exists ? docSnap.data() : {};

  const clientesActuales =
    dataActual.clientes || [];

  const ordenesActuales =
    dataActual.ordenes || [];

  const serviciosFrecuentesActuales =
    dataActual.serviciosFrecuentes || [];

  const info = {
    nombre,
    negocio,
    telefono,
    direccion,
    email: currentUser.email,
    proveedor: currentUser.providerData?.[0]?.providerId || "google",
    perfilCompleto: true,
    actualizadoEn: new Date().toISOString()
  };

  await docRef.set({
    info,
    clientes: clientesActuales,
    ordenes: ordenesActuales,
    serviciosFrecuentes: serviciosFrecuentesActuales
  }, { merge: true });

  window.currentUserInfo = info;

  document.getElementById("overlayOnboardingNegocio").style.display = "none";

  notificar("Datos del negocio guardados correctamente.", "success");

  await iniciarAplicacionUsuario(currentUser);
}

function perfilNegocioCompleto(info) {
  return Boolean(
    info &&
    info.nombre &&
    info.negocio &&
    info.telefono &&
    info.direccion
  );
}

// ================= INICIO DE APP =================

async function iniciarAplicacionUsuario(user) {
  currentUser = user;
  window.modoInvitado = false;

  const docRef =
    db.collection("usuarios").doc(user.uid);

  const docSnap =
    await docRef.get();

  let data = {};
  let info = null;

  if (docSnap.exists) {
    data = docSnap.data();
    info = data.info || null;
  }

  if (!docSnap.exists) {
    await docRef.set({
      info: {
        nombre: user.displayName || "",
        negocio: "",
        telefono: "",
        direccion: "",
        email: user.email || "",
        proveedor: user.providerData?.[0]?.providerId || "google",
        perfilCompleto: false,
        creadoEn: new Date().toISOString()
      },
      clientes: [],
      ordenes: [],
      serviciosFrecuentes: []
    });

    mostrarOnboardingNegocio(user, {
      nombre: user.displayName || "",
      email: user.email || ""
    });

    return;
  }

  if (!perfilNegocioCompleto(info)) {
    mostrarOnboardingNegocio(user, info || {});
    return;
  }

  window.currentUserInfo = info;

  document.getElementById("auth-card").style.display = "none";
  document.getElementById("app-section").style.display = "";

  actualizarHeaderUsuario(info, user);

  await cargarDatosFirestore();
}

function actualizarHeaderUsuario(info, user) {

  document.body.classList.remove("modo-invitado");

  const bienvenida =
    document.getElementById("bienvenida-usuario");

  if (bienvenida) {
    bienvenida.innerText =
      `Bienvenido/a, ${info.nombre || user.displayName || "Usuario"} (${info.email || user.email})`;
  }

  const headerNegocio =
    document.getElementById("headerNegocio");

  if (headerNegocio) {
    headerNegocio.innerText =
      info.negocio || "Panel de gestión";
  }

  const headerUsuario =
    document.getElementById("headerUsuario");

  if (headerUsuario) {
    headerUsuario.innerText =
      info.nombre || user.displayName || "Administrador";
  }

  const logoutBtn =
    document.getElementById("logout-btn");

  if (logoutBtn) {
    logoutBtn.innerText = "Cerrar sesión";
  }

  const crearCuentaBtn =
    document.querySelector(".menu-crear-cuenta");

  if (crearCuentaBtn) {
    crearCuentaBtn.style.display = "none";
  }

  const nombreNegocioTitulo =
    document.getElementById("nombre-negocio-titulo");

  if (nombreNegocioTitulo) {
    nombreNegocioTitulo.innerText =
      info.negocio || "Gestión de Negocio";
  }
}

// ================= AUTH OBSERVER =================

auth.onAuthStateChanged(async user => {
  if (window.modoInvitado) {
    return;
  }

  if (user) {
    await iniciarAplicacionUsuario(user);
  } else {
    currentUser = null;
    window.currentUserInfo = undefined;
    window.modoInvitado = false;

    clientes = [];
    ordenes = [];
    serviciosFrecuentes = [];

    const overlayOnboarding =
      document.getElementById("overlayOnboardingNegocio");

    if (overlayOnboarding) {
      overlayOnboarding.style.display = "none";
    }

    const logoutBtn =
      document.getElementById("logout-btn");

    if (logoutBtn) {
      logoutBtn.innerText = "Cerrar sesión";
    }

    document.getElementById("app-section").style.display = "none";
    document.getElementById("auth-card").style.display = "";

    showLogin();
  }
});