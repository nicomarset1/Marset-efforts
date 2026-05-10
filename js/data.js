let clientes = [];
let ordenes = [];

// Carga datos del usuario actual de Firestore
async function cargarDatosFirestore() {
  if (!currentUser) return;
  const docRef = db.collection("usuarios").doc(currentUser.uid);
  const docSnap = await docRef.get();

  if (docSnap.exists) {
    const data = docSnap.data();
    clientes = data.clientes || [];
    ordenes = data.ordenes || [];
  } else {
    clientes = [];
    ordenes = [];
  }

  // Siempre refresca la UI
  renderClientes();
  renderSelectClientes();
  renderOrdenes();
  renderResumenMensual();
  renderGestion();
}

// Guarda clientes y órdenes SOLO para ese usuario (NO pisa info extra!)
function guardarDatos() {
  if (!currentUser) return;
  // Solo actualiza clientes y ordenes
  db.collection("usuarios").doc(currentUser.uid).set({
    clientes,
    ordenes
  }, { merge: true });
}