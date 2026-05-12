let clientes = [];
let ordenes = [];
let serviciosFrecuentes = [];

// ================= NUMERACIÓN DE ÓRDENES =================

function obtenerMayorNumeroOrden() {

  let mayor = 0;

  ordenes.forEach(o => {

    const numero = Number(o.numeroOrden);

    if (numero > mayor) {
      mayor = numero;
    }
  });

  return mayor;
}

function asegurarNumerosOrdenes() {

  let huboCambios = false;

  let siguienteNumero = obtenerMayorNumeroOrden() + 1;

  ordenes.forEach(o => {

    if (!o.numeroOrden) {
      o.numeroOrden = siguienteNumero;
      siguienteNumero++;
      huboCambios = true;
    }
  });

  return huboCambios;
}

function obtenerProximoNumeroOrden() {
  return obtenerMayorNumeroOrden() + 1;
}

function formatearNumeroOrden(numero) {
  return `ORD-${String(numero || 0).padStart(4, "0")}`;
}

// ================= PAGOS =================

function normalizarEstadoPago(estadoPago) {

  const estado =
    String(estadoPago || "").trim();

  if (
    estado === "pagado" ||
    estado === "parcial" ||
    estado === "no_pagado"
  ) {
    return estado;
  }

  return "no_pagado";
}

function normalizarMetodoPago(metodoPago) {

  const metodo =
    String(metodoPago || "").trim();

  if (
    metodo === "sin_especificar" ||
    metodo === "efectivo" ||
    metodo === "transferencia" ||
    metodo === "mercado_pago" ||
    metodo === "tarjeta" ||
    metodo === "otro"
  ) {
    return metodo;
  }

  return "sin_especificar";
}

function obtenerTextoEstadoPago(estadoPago) {

  if (estadoPago === "pagado") {
    return "Pagado";
  }

  if (estadoPago === "parcial") {
    return "Pago parcial";
  }

  return "No pagado";
}

function obtenerTextoMetodoPago(metodoPago) {

  if (metodoPago === "efectivo") {
    return "Efectivo";
  }

  if (metodoPago === "transferencia") {
    return "Transferencia";
  }

  if (metodoPago === "mercado_pago") {
    return "Mercado Pago";
  }

  if (metodoPago === "tarjeta") {
    return "Tarjeta";
  }

  if (metodoPago === "otro") {
    return "Otro";
  }

  return "Sin especificar";
}

function calcularMontoPagadoOrden(orden) {

  if (orden.estado === "cancelado") {
    return 0;
  }

  const total =
    Number(orden.costo) || 0;

  const estadoPago =
    normalizarEstadoPago(orden.estadoPago);

  let pagado =
    Number(orden.montoPagado) || 0;

  if (estadoPago === "pagado") {
    pagado = total;
  }

  if (estadoPago === "no_pagado") {
    pagado = 0;
  }

  if (estadoPago === "parcial") {

    if (pagado < 0) {
      pagado = 0;
    }

    if (pagado > total) {
      pagado = total;
    }
  }

  return pagado;
}

function calcularPendientePagoOrden(orden) {

  if (orden.estado === "cancelado") {
    return 0;
  }

  const total =
    Number(orden.costo) || 0;

  const pagado =
    calcularMontoPagadoOrden(orden);

  const pendiente =
    total - pagado;

  return pendiente > 0 ? pendiente : 0;
}

function obtenerEstadoPagoCalculado(orden) {

  if (orden.estado === "cancelado") {
    return normalizarEstadoPago(orden.estadoPago);
  }

  const total =
    Number(orden.costo) || 0;

  const pagado =
    calcularMontoPagadoOrden(orden);

  if (total <= 0 || pagado <= 0) {
    return "no_pagado";
  }

  if (pagado >= total) {
    return "pagado";
  }

  return "parcial";
}

function normalizarOrden(orden) {

  const ordenNormalizada = {
    ...orden
  };

  ordenNormalizada.numeroOrden =
    Number(ordenNormalizada.numeroOrden) || null;

  ordenNormalizada.cliente =
    String(ordenNormalizada.cliente || "").trim();

  ordenNormalizada.estado =
    String(ordenNormalizada.estado || "pendiente").trim();

  if (
    ordenNormalizada.estado !== "pendiente" &&
    ordenNormalizada.estado !== "terminado" &&
    ordenNormalizada.estado !== "cancelado"
  ) {
    ordenNormalizada.estado = "pendiente";
  }

  ordenNormalizada.costo =
    Number(ordenNormalizada.costo) || 0;

  ordenNormalizada.estadoPago =
    normalizarEstadoPago(ordenNormalizada.estadoPago);

  ordenNormalizada.metodoPago =
    normalizarMetodoPago(ordenNormalizada.metodoPago);

  ordenNormalizada.montoPagado =
    Number(ordenNormalizada.montoPagado) || 0;

  ordenNormalizada.observaciones =
    String(ordenNormalizada.observaciones || "");

  ordenNormalizada.servicios =
    Array.isArray(ordenNormalizada.servicios)
      ? ordenNormalizada.servicios
          .map(s => ({
            descripcion: String(s.descripcion || "").trim(),
            costo: Number(s.costo) || 0
          }))
          .filter(s => s.descripcion && s.costo > 0)
      : [
          {
            descripcion: String(ordenNormalizada.descripcion || "").trim(),
            costo: Number(ordenNormalizada.costo) || 0
          }
        ].filter(s => s.descripcion && s.costo > 0);

  ordenNormalizada.montoPagado =
    calcularMontoPagadoOrden(ordenNormalizada);

  ordenNormalizada.pendientePago =
    calcularPendientePagoOrden(ordenNormalizada);

  ordenNormalizada.estadoPago =
    obtenerEstadoPagoCalculado(ordenNormalizada);

  if (ordenNormalizada.estadoPago === "no_pagado") {
    ordenNormalizada.metodoPago = "sin_especificar";
  }

  if (!ordenNormalizada.fecha) {
    ordenNormalizada.fecha = new Date().toISOString();
  }

  return ordenNormalizada;
}

function normalizarOrdenes() {

  if (!Array.isArray(ordenes)) {
    ordenes = [];
  }

  ordenes =
    ordenes.map(normalizarOrden);
}

// ================= SERVICIOS FRECUENTES =================

function normalizarServicioFrecuente(servicio) {

  return {
    nombre: servicio.nombre || "",
    precio: Number(servicio.precio) || 0,
    incluirPrecio: Boolean(servicio.incluirPrecio)
  };
}

function normalizarServiciosFrecuentes() {

  if (!Array.isArray(serviciosFrecuentes)) {
    serviciosFrecuentes = [];
  }

  serviciosFrecuentes = serviciosFrecuentes
    .map(normalizarServicioFrecuente)
    .filter(s => s.nombre.trim() !== "");
}

function existeServicioFrecuente(nombre) {

  const buscado =
    String(nombre || "")
      .trim()
      .toLowerCase();

  return serviciosFrecuentes.some(s =>
    String(s.nombre || "")
      .trim()
      .toLowerCase() === buscado
  );
}

function ordenarServiciosFrecuentes() {

  serviciosFrecuentes.sort((a, b) =>
    String(a.nombre || "")
      .localeCompare(String(b.nombre || ""), "es")
  );
}

// ================= CARGA =================

async function cargarDatosFirestore() {

  if (window.modoInvitado) {

    normalizarOrdenes();

    normalizarServiciosFrecuentes();

    ordenarServiciosFrecuentes();

    if (typeof renderTodo === "function") {
      renderTodo();
    }

    return;
  }

  if (!currentUser) return;

  const docRef =
    db.collection("usuarios")
      .doc(currentUser.uid);

  const docSnap =
    await docRef.get();

  if (docSnap.exists) {

    const data =
      docSnap.data();

    clientes =
      data.clientes || [];

    ordenes =
      data.ordenes || [];

    serviciosFrecuentes =
      data.serviciosFrecuentes || [];

    if (data.info) {
      window.currentUserInfo = data.info;
    }

  } else {

    clientes = [];
    ordenes = [];
    serviciosFrecuentes = [];
  }

  const seAgregaronNumeros =
    asegurarNumerosOrdenes();

  normalizarOrdenes();

  normalizarServiciosFrecuentes();

  ordenarServiciosFrecuentes();

  localStorage.setItem(
    `mg_backup_clientes_${currentUser.uid}`,
    JSON.stringify(clientes)
  );

  localStorage.setItem(
    `mg_backup_ordenes_${currentUser.uid}`,
    JSON.stringify(ordenes)
  );

  localStorage.setItem(
    `mg_backup_servicios_frecuentes_${currentUser.uid}`,
    JSON.stringify(serviciosFrecuentes)
  );

  if (seAgregaronNumeros && currentUser) {
    await db.collection("usuarios")
      .doc(currentUser.uid)
      .set({
        clientes,
        ordenes,
        serviciosFrecuentes
      }, { merge:true });
  }

  if (typeof renderTodo === "function") {
    renderTodo();
    return;
  }

  renderClientes();

  renderSelectClientes();

  renderOrdenes();

  renderResumenMensual();

  if (typeof renderStats === "function") {
    renderStats();
  }
}

// ================= GUARDADO =================

async function guardarDatos() {

  asegurarNumerosOrdenes();

  normalizarOrdenes();

  normalizarServiciosFrecuentes();

  ordenarServiciosFrecuentes();

  if (window.modoInvitado) {
    console.warn("Modo invitado activo: los datos no se guardan en Firestore.");

    if (typeof renderStats === "function") {
      renderStats();
    }

    return;
  }

  if (!currentUser || !currentUser.uid) {
    console.error("No hay currentUser activo. No se puede guardar.");
    mostrarNotificacion("No hay una sesión activa. Volvé a iniciar sesión.", "error");
    return;
  }

  try {
    await db.collection("usuarios")
      .doc(currentUser.uid)
      .set({
        clientes,
        ordenes,
        serviciosFrecuentes
      }, { merge:true });

    localStorage.setItem(
      `mg_backup_clientes_${currentUser.uid}`,
      JSON.stringify(clientes)
    );

    localStorage.setItem(
      `mg_backup_ordenes_${currentUser.uid}`,
      JSON.stringify(ordenes)
    );

    localStorage.setItem(
      `mg_backup_servicios_frecuentes_${currentUser.uid}`,
      JSON.stringify(serviciosFrecuentes)
    );

    if (typeof backupLocal === "function") {
      backupLocal();
    }

    if (typeof renderStats === "function") {
      renderStats();
    }

    console.log("Datos guardados correctamente en Firestore:", currentUser.uid);

  } catch (error) {
    console.error("Error guardando en Firestore:", error);
    mostrarNotificacion("No se pudo guardar en la nube. Revisá Firestore o la consola.", "error");
  }
}