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

function login() {
  const email = document.getElementById("login-email").value.trim();
  const pass = document.getElementById("login-pass").value;
  const errorElem = document.getElementById("login-error");
  errorElem.textContent = "";
  auth.signInWithEmailAndPassword(email, pass)
    .catch(e => errorElem.textContent = e.message);
}

function loginGoogle() {
  const provider = new firebase.auth.GoogleAuthProvider();
  auth.signInWithPopup(provider).catch(e => {
    document.getElementById("login-error").textContent = e.message;
  });
}

function register() {
  const nombre = document.getElementById("register-nombre").value.trim();
  const negocio = document.getElementById("register-negocio").value.trim();
  const tel = document.getElementById("register-tel").value.trim();
  const direccion = document.getElementById("register-direccion").value.trim(); // NUEVO
  const email = document.getElementById("register-email").value.trim();
  const pass = document.getElementById("register-pass").value;
  const errorElem = document.getElementById("register-error");
  errorElem.textContent = "";

  if (!nombre || !negocio || !tel || !direccion || !email || !pass) {
    errorElem.textContent = "Por favor, completa todos los campos.";
    return;
  }

  auth.createUserWithEmailAndPassword(email, pass)
    .then(cred => {
      // Guarda dirección en Firestore junto a los demás datos
      return db.collection("usuarios").doc(cred.user.uid).set({
        info: {
          nombre,
          negocio,
          telefono: tel,
          direccion, // NUEVO
          email
        },
        clientes: [],
        ordenes: []
      });
    })
    .then(() => {
      showLogin();
      alert("Cuenta creada. ¡Ahora inicia sesión!");
    })
    .catch(e => errorElem.textContent = e.message);
}

function logout() {
  auth.signOut();
}

// Observa si hay usuario logueado
auth.onAuthStateChanged(async user => {
  if (user) {
    currentUser = user;
    document.getElementById("auth-card").style.display = "none";
    document.getElementById("app-section").style.display = "";

    // Obtener info personal para mostrar
    const doc = await db.collection("usuarios").doc(user.uid).get();
    let info = {nombre: user.displayName, negocio: "Gestión de Negocio"};
    if (doc.exists && doc.data().info) {
      info = doc.data().info;
      window.currentUserInfo = info; // <<< Guarda globalmente para el presupuesto
    } else {
      window.currentUserInfo = undefined;
    }

    document.getElementById("bienvenida-usuario").innerText =
      `Bienvenido/a, ${info.nombre} (${info.email || user.email})`;
    document.getElementById("nombre-negocio-titulo").innerText =
      info.negocio || "Gestión de Negocio";

    cargarDatosFirestore();
  } else {
    currentUser = null;
    window.currentUserInfo = undefined;
    document.getElementById("app-section").style.display = "none";
    document.getElementById("auth-card").style.display = "";
    showLogin();
  }
});