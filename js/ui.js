function formatearFecha(fechaISO) {
  const d = new Date(fechaISO);
  return d.toLocaleDateString("es-AR");
}

function colorEstado(estado) {
  if (estado === "pendiente") return "#ffe066";
  if (estado === "cancelado") return "#ea5a57";
  if (estado === "terminado") return "#22d48a";
  return "#60a5fa";
}

function obtenerDescripcionOrden(o) {
  return o.servicios
    ? o.servicios.map(s => s.descripcion).join(", ")
    : o.descripcion;
}

function normalizarTexto(texto) {
  return String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function escapeHTML(texto) {
  return String(texto || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function mantenerFocoBusqueda(idInput) {
  setTimeout(() => {
    const input = document.getElementById(idInput);

    if (!input) return;

    input.focus();

    const largo = input.value.length;
    input.setSelectionRange(largo, largo);
  }, 0);
}

function obtenerServiciosOrden(o) {
  return o.servicios || [
    {
      descripcion: o.descripcion,
      costo: o.costo
    }
  ];
}

function obtenerNumeroOrdenTexto(o) {
  if (typeof formatearNumeroOrden === "function") {
    return formatearNumeroOrden(o.numeroOrden);
  }

  const numero = Number(o.numeroOrden) || 0;
  return `ORD-${String(numero).padStart(4, "0")}`;
}

function ordenarOrdenesRecientes(lista) {
  return [...lista].sort((a, b) => {
    return new Date(b.o.fecha) - new Date(a.o.fecha);
  });
}

function crearContadorPaginacion(total, pagina, porPagina, nombre) {
  if (total === 0) {
    return `
      <div class="modal-counter">
        No hay ${nombre} para mostrar
      </div>
    `;
  }

  const inicio = (pagina - 1) * porPagina + 1;
  const fin = Math.min(pagina * porPagina, total);

  return `
    <div class="modal-counter">
      Mostrando ${inicio}-${fin} de ${total} ${nombre}
    </div>
  `;
}

function crearPaginacion(total, pagina, porPagina, funcionCambio) {
  const totalPaginas = Math.ceil(total / porPagina);

  if (totalPaginas <= 1) return "";

  return `
    <li class="modal-pagination">

      <button
        class="pagina-btn"
        onclick="${funcionCambio}(${pagina - 1})"
        ${pagina <= 1 ? "disabled" : ""}
      >
        Anterior
      </button>

      <span class="pagina-info">
        Página ${pagina} de ${totalPaginas}
      </span>

      <button
        class="pagina-btn"
        onclick="${funcionCambio}(${pagina + 1})"
        ${pagina >= totalPaginas ? "disabled" : ""}
      >
        Siguiente
      </button>

    </li>
  `;
}

function obtenerPagina(lista, pagina, porPagina) {
  const inicio = (pagina - 1) * porPagina;
  return lista.slice(inicio, inicio + porPagina);
}

// ================= PAGOS UI =================

function obtenerTextoEstadoPagoUI(estadoPago) {
  if (typeof obtenerTextoEstadoPago === "function") {
    return obtenerTextoEstadoPago(estadoPago);
  }

  if (estadoPago === "pagado") return "Pagado";
  if (estadoPago === "parcial") return "Pago parcial";
  return "No pagado";
}

function obtenerTextoMetodoPagoUI(metodoPago) {
  if (typeof obtenerTextoMetodoPago === "function") {
    return obtenerTextoMetodoPago(metodoPago);
  }

  if (metodoPago === "efectivo") return "Efectivo";
  if (metodoPago === "transferencia") return "Transferencia";
  if (metodoPago === "mercado_pago") return "Mercado Pago";
  if (metodoPago === "tarjeta") return "Tarjeta";
  if (metodoPago === "otro") return "Otro";

  return "Sin especificar";
}

function calcularPagadoUI(o) {
  if (typeof calcularMontoPagadoOrden === "function") {
    return calcularMontoPagadoOrden(o);
  }

  if (o.estado === "cancelado") return 0;

  const total = Number(o.costo) || 0;
  const estadoPago = o.estadoPago || "no_pagado";
  let pagado = Number(o.montoPagado) || 0;

  if (estadoPago === "pagado") pagado = total;
  if (estadoPago === "no_pagado") pagado = 0;

  if (pagado < 0) pagado = 0;
  if (pagado > total) pagado = total;

  return pagado;
}

function calcularPendienteUI(o) {
  if (typeof calcularPendientePagoOrden === "function") {
    return calcularPendientePagoOrden(o);
  }

  if (o.estado === "cancelado") return 0;

  const pendiente = (Number(o.costo) || 0) - calcularPagadoUI(o);
  return pendiente > 0 ? pendiente : 0;
}

function renderPagoOrdenHTML(o) {
  const estadoPago =
    o.estadoPago || "no_pagado";

  const pagado =
    o.estado === "cancelado" ? 0 : calcularPagadoUI(o);

  const pendiente =
    o.estado === "cancelado" ? 0 : calcularPendienteUI(o);

  const metodoPago =
    o.metodoPago || "sin_especificar";

  return `
    <div class="pago-info-line">

      <span class="pago-badge pago-${estadoPago}">
        ${o.estado === "cancelado" ? "Cancelado" : escapeHTML(obtenerTextoEstadoPagoUI(estadoPago))}
      </span>

      ${
        o.estado !== "cancelado" && estadoPago === "parcial"
          ? `
            <span class="pago-detalle pago-cobrado">
              Cobrado: $${pagado.toLocaleString("es-AR")}
            </span>

            <span class="pago-detalle pago-deuda">
              Resta: $${pendiente.toLocaleString("es-AR")}
            </span>
          `
          : ""
      }

      ${
        o.estado !== "cancelado" && estadoPago === "pagado"
          ? `
            <span class="pago-detalle pago-cobrado">
              Cobrado: $${pagado.toLocaleString("es-AR")}
            </span>
          `
          : ""
      }

      ${
        o.estado !== "cancelado" && estadoPago === "no_pagado"
          ? `
            <span class="pago-detalle pago-deuda">
              Resta: $${pendiente.toLocaleString("es-AR")}
            </span>
          `
          : ""
      }

      ${
        o.estado !== "cancelado" &&
        metodoPago !== "sin_especificar" &&
        estadoPago !== "no_pagado"
          ? `
            <span class="metodo-pago-badge">
              ${escapeHTML(obtenerTextoMetodoPagoUI(metodoPago))}
            </span>
          `
          : ""
      }

    </div>
  `;
}

// ================= ESTADOS MODALES =================

const CLIENTES_POR_PAGINA = 8;
const ORDENES_POR_PAGINA = 8;

let clientesPaginaActual = 1;
let clientesBusqueda = "";
let clientesOrden = "recientes";

let resumenPaginaActual = 1;
let resumenBusqueda = "";

let gestionPaginaActual = 1;
let gestionBusqueda = "";
let gestionFiltroEstado = "todos";
let gestionFiltroPago = "todos";
let gestionFiltroPeriodo = "todos";

let clienteOrdenesPagina = 1;
let clienteOrdenesBusqueda = "";
let clienteOrdenesActual = "";
// ================= CLIENTES =================

function renderClientes() {

  const ul =
    document.getElementById("listaClientes");

  if (!ul) return;

  ul.innerHTML = "";

  clientes.forEach((c, i) => {

    ul.innerHTML += `
      <li class="cli-row">

        <span class="cli-nombre">
          ${escapeHTML(c.nombre)}${c.telefono ? " | " + escapeHTML(c.telefono) : ""}
        </span>

        <div class="acciones-inline">

          <button
            class="btn-editar"
            onclick="abrirEditarCliente(${i})"
          >
            Editar
          </button>

          <button
            class="btn-cruz"
            title="Eliminar cliente"
            onclick="eliminarCliente(${i})"
          >
            &times;
          </button>

        </div>

      </li>
    `;
  });

  if (!ul.innerHTML) {
    ul.innerHTML = `
      <div class="sin-ordenes">
        Todavía no hay clientes cargados.
      </div>
    `;
  }
}

function renderSelectClientes() {

  const input =
    document.getElementById("ordenCliente");

  const datalist =
    document.getElementById("clientesSugeridos");

  if (!input || !datalist) return;

  datalist.innerHTML = "";

  clientes.forEach(c => {

    datalist.innerHTML += `
      <option value="${escapeHTML(c.nombre)}">
        ${escapeHTML(c.telefono || "")}
      </option>
    `;
  });
}

// ================= ÓRDENES PENDIENTES COMPACTAS =================

function renderOrdenes() {

  const lista =
    document.getElementById("listaOrdenes");

  if (!lista) return;

  lista.innerHTML = "";

  let pendientes = ordenarOrdenesRecientes(
    ordenes
      .map((o, i) => ({ o, i }))
      .filter(item => item.o.estado === "pendiente")
  );

  if (typeof filtroPendientesPago !== "undefined" && filtroPendientesPago !== "todas") {
    pendientes = pendientes.filter(item =>
      item.o.estadoPago === filtroPendientesPago
    );
  }

  pendientes.forEach(({ o, i }) => {

    const total =
      Number(o.costo || 0);

    const pagoTexto =
      obtenerTextoEstadoPagoUI(o.estadoPago);

    lista.innerHTML += `
      <li class="orden-pendiente-row">

        <div class="orden-pendiente-main">

          <span class="orden-pendiente-numero">
            ${obtenerNumeroOrdenTexto(o)}
          </span>

          <span class="orden-pendiente-cliente">
            ${escapeHTML(o.cliente)}
          </span>

          <span class="orden-pendiente-total">
            $${total.toLocaleString("es-AR")}
          </span>

          <span class="orden-pendiente-pago pago-${o.estadoPago || "no_pagado"}">
            ${escapeHTML(pagoTexto)}
          </span>

        </div>

        <div class="orden-pendiente-actions">

          <button
            class="btn-pendiente-editar"
            onclick="abrirEditarOrden(${i})"
            title="Editar orden"
          >
            ✎
          </button>

          <button
            class="btn-pendiente-terminar"
            onclick="terminarOrdenRapido(${i})"
            title="Marcar como terminada"
          >
            ✓
          </button>

        </div>

      </li>
    `;
  });

  if (!lista.innerHTML) {

    lista.innerHTML = `
      <div class="sin-ordenes sin-ordenes-compacto">
        No hay órdenes pendientes
      </div>
    `;
  }
}

// ================= RESUMEN MENSUAL =================

function renderResumenMensual() {

  let total = 0;

  const ul =
    document.getElementById("resumenMensual");

  if (!ul) return;

  ul.innerHTML = "";

  const mesActual =
    new Date().getMonth();

  const anioActual =
    new Date().getFullYear();

  const ordenesMes = ordenarOrdenesRecientes(
    ordenes
      .map((o, i) => ({ o, i }))
      .filter(item => {
        const fechaD = new Date(item.o.fecha);

        return (
          fechaD.getMonth() === mesActual &&
          fechaD.getFullYear() === anioActual &&
          item.o.estado === "terminado"
        );
      })
  );

  ordenesMes.forEach(({ o }) => {

    ul.innerHTML += `
      <li>

        <span class="orden-numero-inline">${obtenerNumeroOrdenTexto(o)}</span>

        -

        <span>${escapeHTML(o.cliente)}</span>

        -

        <span>
          ${escapeHTML(obtenerDescripcionOrden(o))}
        </span>

        -

        <span>
          $${Number(o.costo || 0).toLocaleString("es-AR")}
        </span>

        ${renderPagoOrdenHTML(o)}

      </li>
    `;

    total += Number(o.costo) || 0;
  });

  const totalResumen =
    document.getElementById("totalResumen");

  if (totalResumen) {
    totalResumen.innerText =
      total.toLocaleString("es-AR");
  }

  if (!ul.innerHTML) {
    ul.innerHTML = `
      <div class="sin-ordenes">
        Todavía no hay órdenes terminadas este mes.
      </div>
    `;
  }
}
// ================= CLIENTES COMPLETOS =================

function obtenerClientesFiltradosOrdenados() {

  let lista = clientes.map((c, i) => ({
    cliente: c,
    idx: i
  }));

  const busqueda = normalizarTexto(clientesBusqueda);

  if (busqueda) {
    lista = lista.filter(item => {
      const nombre = normalizarTexto(item.cliente.nombre);
      const telefono = normalizarTexto(item.cliente.telefono);

      return (
        nombre.includes(busqueda) ||
        telefono.includes(busqueda)
      );
    });
  }

  if (clientesOrden === "az") {
    lista.sort((a, b) =>
      String(a.cliente.nombre || "")
        .localeCompare(String(b.cliente.nombre || ""), "es")
    );
  }

  if (clientesOrden === "recientes") {
    lista.sort((a, b) => b.idx - a.idx);
  }

  if (clientesOrden === "antiguos") {
    lista.sort((a, b) => a.idx - b.idx);
  }

  return lista;
}

function mostrarClientesCompletos() {

  document.getElementById(
    "overlayClientes"
  ).style.display = "flex";

  clientesPaginaActual = 1;

  renderClientesCompletosModal();
}

function renderClientesCompletosModal() {

  const ul =
    document.getElementById("clientesFull");

  if (!ul) return;

  const listaFiltrada = obtenerClientesFiltradosOrdenados();

  const totalPaginas =
    Math.max(1, Math.ceil(listaFiltrada.length / CLIENTES_POR_PAGINA));

  if (clientesPaginaActual > totalPaginas) {
    clientesPaginaActual = totalPaginas;
  }

  if (clientesPaginaActual < 1) {
    clientesPaginaActual = 1;
  }

  const clientesPagina = obtenerPagina(
    listaFiltrada,
    clientesPaginaActual,
    CLIENTES_POR_PAGINA
  );

  ul.innerHTML = `
    <li class="modal-tools">

      <input
        id="buscarClientesInput"
        class="modal-search"
        placeholder="Buscar cliente por nombre o teléfono..."
        value="${escapeHTML(clientesBusqueda)}"
        oninput="actualizarBusquedaClientes(this.value)"
      >

      <select
        class="modal-select"
        onchange="actualizarOrdenClientes(this.value)"
      >
        <option value="recientes" ${clientesOrden === "recientes" ? "selected" : ""}>
          Más recientes
        </option>

        <option value="az" ${clientesOrden === "az" ? "selected" : ""}>
          Alfabéticamente A-Z
        </option>

        <option value="antiguos" ${clientesOrden === "antiguos" ? "selected" : ""}>
          Más antiguos
        </option>
      </select>

    </li>

    <li class="modal-counter-item">
      ${crearContadorPaginacion(
        listaFiltrada.length,
        clientesPaginaActual,
        CLIENTES_POR_PAGINA,
        "clientes"
      )}
    </li>
  `;

  if (clientesPagina.length === 0) {
    ul.innerHTML += `
      <li class="modal-empty">
        No se encontraron clientes con esa búsqueda.
      </li>
    `;
  }

  clientesPagina.forEach(item => {

    const c = item.cliente;

    ul.innerHTML += `
      <li class="cliente-row-full cliente-row-modal">

        <div class="cliente-modal-info">
          <strong>${escapeHTML(c.nombre)}</strong>

          ${
            c.telefono
              ? `<span>${escapeHTML(c.telefono)}</span>`
              : `<span>Sin teléfono registrado</span>`
          }
        </div>

        <div class="acciones-inline">

          <button
            class="btn-editar"
            onclick="abrirEditarCliente(${item.idx})"
            title="Editar cliente"
          >
            Editar
          </button>

          <button
            class="boton-presupuesto"
            onclick='verOrdenesCliente(${JSON.stringify(c.nombre)})'
          >
            Ver órdenes
          </button>

        </div>

      </li>
    `;
  });

  ul.innerHTML += crearPaginacion(
    listaFiltrada.length,
    clientesPaginaActual,
    CLIENTES_POR_PAGINA,
    "cambiarPaginaClientes"
  );
}

function actualizarBusquedaClientes(valor) {
  clientesBusqueda = valor;
  clientesPaginaActual = 1;
  renderClientesCompletosModal();
  mantenerFocoBusqueda("buscarClientesInput");
}

function actualizarOrdenClientes(valor) {
  clientesOrden = valor;
  clientesPaginaActual = 1;
  renderClientesCompletosModal();
}

function cambiarPaginaClientes(pagina) {
  clientesPaginaActual = pagina;
  renderClientesCompletosModal();
}

function cerrarClientesCompletos() {

  const modal =
    document.getElementById("overlayClientes");

  if (modal) {
    modal.style.display = "none";
  }
}

// ================= RESUMEN COMPLETO =================

function obtenerOrdenesResumenFiltradas() {

  const mesActual =
    new Date().getMonth();

  const anioActual =
    new Date().getFullYear();

  let lista = ordenes
    .map((o, i) => ({ o, i }))
    .filter(item => {
      const fechaD =
        new Date(item.o.fecha);

      return (
        fechaD.getMonth() === mesActual &&
        fechaD.getFullYear() === anioActual &&
        item.o.estado === "terminado"
      );
    });

  const busqueda = normalizarTexto(resumenBusqueda);

  if (busqueda) {
    lista = lista.filter(item => {
      const textoOrden = normalizarTexto(`
        ${item.o.cliente}
        ${obtenerDescripcionOrden(item.o)}
        ${item.o.costo}
        ${item.o.montoPagado || 0}
        ${item.o.pendientePago || 0}
        ${obtenerTextoEstadoPagoUI(item.o.estadoPago)}
        ${obtenerTextoMetodoPagoUI(item.o.metodoPago)}
        ${item.o.observaciones || ""}
        ${formatearFecha(item.o.fecha)}
        ${obtenerNumeroOrdenTexto(item.o)}
      `);

      return textoOrden.includes(busqueda);
    });
  }

  return ordenarOrdenesRecientes(lista);
}

function mostrarResumenCompleto() {

  document.getElementById(
    "overlayResumen"
  ).style.display = "flex";

  resumenPaginaActual = 1;

  renderResumenCompletoModal();
}

function renderResumenCompletoModal() {

  const ul =
    document.getElementById("resumenMensualCompleto");

  if (!ul) return;

  const listaFiltrada = obtenerOrdenesResumenFiltradas();

  const totalPaginas =
    Math.max(1, Math.ceil(listaFiltrada.length / ORDENES_POR_PAGINA));

  if (resumenPaginaActual > totalPaginas) {
    resumenPaginaActual = totalPaginas;
  }

  if (resumenPaginaActual < 1) {
    resumenPaginaActual = 1;
  }

  const paginaOrdenes = obtenerPagina(
    listaFiltrada,
    resumenPaginaActual,
    ORDENES_POR_PAGINA
  );

  const totalFacturado =
    listaFiltrada.reduce((acc, item) => acc + Number(item.o.costo || 0), 0);

  const totalCobrado =
    listaFiltrada.reduce((acc, item) => acc + calcularPagadoUI(item.o), 0);

  const totalPendiente =
    listaFiltrada.reduce((acc, item) => acc + calcularPendienteUI(item.o), 0);

  ul.innerHTML = `
    <li class="modal-tools">

      <input
        id="buscarResumenInput"
        class="modal-search"
        placeholder="Buscar por cliente, servicio, monto, pago, método, observación o fecha..."
        value="${escapeHTML(resumenBusqueda)}"
        oninput="actualizarBusquedaResumen(this.value)"
      >

    </li>

    <li class="modal-counter-item">
      ${crearContadorPaginacion(
        listaFiltrada.length,
        resumenPaginaActual,
        ORDENES_POR_PAGINA,
        "órdenes"
      )}
    </li>

    <li class="resumen-totales-modal">
      <div>
        <span>Facturado</span>
        <strong>$${totalFacturado.toLocaleString("es-AR")}</strong>
      </div>

      <div>
        <span>Cobrado</span>
        <strong>$${totalCobrado.toLocaleString("es-AR")}</strong>
      </div>

      <div>
        <span>Pendiente</span>
        <strong>$${totalPendiente.toLocaleString("es-AR")}</strong>
      </div>
    </li>
  `;

  if (paginaOrdenes.length === 0) {

    ul.innerHTML += `
      <li class="modal-empty">
        No hay órdenes terminadas para mostrar.
      </li>
    `;
  }

  paginaOrdenes.forEach(({ o, i }) => {

    ul.innerHTML += `
      <li class="fila-premium">

        <div class="fila-premium-main">

          <div>
            <span class="orden-numero-inline">
              ${obtenerNumeroOrdenTexto(o)}
            </span>

            <strong>${escapeHTML(o.cliente)}</strong>
          </div>

          <span>
            ${escapeHTML(obtenerDescripcionOrden(o))}
          </span>

          ${renderPagoOrdenHTML(o)}

          ${
            o.observaciones
              ? `<small class="observacion-inline">${escapeHTML(o.observaciones)}</small>`
              : ""
          }

          <small>
            ${formatearFecha(o.fecha)}
          </small>

        </div>

        <div class="acciones-inline">

          <button
            class="btn-editar"
            onclick="abrirEditarOrden(${i})"
            title="Editar orden"
          >
            Editar
          </button>

          <button
            class="boton-presupuesto"
            onclick="generarPresupuesto(${i})"
          >
            Presupuesto
          </button>

          <button
            class="boton-presupuesto"
            onclick="copiarResumenOrden(${i})"
          >
            Copiar
          </button>

        </div>

      </li>
    `;
  });

  ul.innerHTML += crearPaginacion(
    listaFiltrada.length,
    resumenPaginaActual,
    ORDENES_POR_PAGINA,
    "cambiarPaginaResumen"
  );
}

function actualizarBusquedaResumen(valor) {
  resumenBusqueda = valor;
  resumenPaginaActual = 1;
  renderResumenCompletoModal();
  mantenerFocoBusqueda("buscarResumenInput");
}

function cambiarPaginaResumen(pagina) {
  resumenPaginaActual = pagina;
  renderResumenCompletoModal();
}

function cerrarResumenCompleto() {

  const modal =
    document.getElementById("overlayResumen");

  if (modal) {
    modal.style.display = "none";
  }
}
// ================= HISTORIAL DE ÓRDENES / GESTIÓN COMPLETA =================

function mostrarGestionCompleta() {

  const modal =
    document.getElementById("overlayGestion");

  if (modal) {
    modal.style.display = "flex";
  }

  if (typeof cerrarMenuUsuario === "function") {
    cerrarMenuUsuario();
  }

  gestionPaginaActual = 1;

  renderGestionCompletaModal();
}

function actualizarFiltrosGestion() {

  gestionFiltroEstado =
    document.getElementById("filtroGestionEstado")?.value || "todos";

  gestionFiltroPago =
    document.getElementById("filtroGestionPago")?.value || "todos";

  gestionFiltroPeriodo =
    document.getElementById("filtroGestionPeriodo")?.value || "todos";

  gestionPaginaActual = 1;

  renderGestionCompletaModal();
}

function ordenCoincideConPeriodoGestion(orden) {

  if (gestionFiltroPeriodo === "todos") {
    return true;
  }

  const fechaOrden =
    new Date(orden.fecha);

  const hoy =
    new Date();

  const mesActual =
    hoy.getMonth();

  const anioActual =
    hoy.getFullYear();

  if (gestionFiltroPeriodo === "este_mes") {
    return (
      fechaOrden.getMonth() === mesActual &&
      fechaOrden.getFullYear() === anioActual
    );
  }

  if (gestionFiltroPeriodo === "mes_anterior") {

    const fechaMesAnterior =
      new Date(anioActual, mesActual - 1, 1);

    return (
      fechaOrden.getMonth() === fechaMesAnterior.getMonth() &&
      fechaOrden.getFullYear() === fechaMesAnterior.getFullYear()
    );
  }

  if (gestionFiltroPeriodo === "ultimos_30") {

    const limite =
      new Date();

    limite.setDate(limite.getDate() - 30);

    return fechaOrden >= limite;
  }

  return true;
}

function obtenerOrdenesGestionFiltradas() {

  let lista = ordenes
    .map((o, i) => ({ o, i }));

  if (gestionFiltroEstado !== "todos") {
    lista = lista.filter(item =>
      item.o.estado === gestionFiltroEstado
    );
  }

  if (gestionFiltroPago !== "todos") {
    lista = lista.filter(item =>
      item.o.estadoPago === gestionFiltroPago
    );
  }

  lista = lista.filter(item =>
    ordenCoincideConPeriodoGestion(item.o)
  );

  const busqueda =
    normalizarTexto(gestionBusqueda);

  if (busqueda) {
    lista = lista.filter(item => {

      const textoOrden =
        normalizarTexto(`
          ${item.o.cliente}
          ${obtenerDescripcionOrden(item.o)}
          ${item.o.costo}
          ${item.o.montoPagado || 0}
          ${item.o.pendientePago || 0}
          ${obtenerTextoEstadoPagoUI(item.o.estadoPago)}
          ${obtenerTextoMetodoPagoUI(item.o.metodoPago)}
          ${item.o.estado || ""}
          ${item.o.observaciones || ""}
          ${formatearFecha(item.o.fecha)}
          ${obtenerNumeroOrdenTexto(item.o)}
        `);

      return textoOrden.includes(busqueda);
    });
  }

  return ordenarOrdenesRecientes(lista);
}

function renderGestionCompletaModal() {

  const contenedorTerminadas =
    document.getElementById("gestionTerminadasFull");

  const contenedorCanceladas =
    document.getElementById("gestionCanceladasFull");

  if (!contenedorTerminadas || !contenedorCanceladas) return;

  const listaFiltrada =
    obtenerOrdenesGestionFiltradas();

  const totalPaginas =
    Math.max(1, Math.ceil(listaFiltrada.length / ORDENES_POR_PAGINA));

  if (gestionPaginaActual > totalPaginas) {
    gestionPaginaActual = totalPaginas;
  }

  if (gestionPaginaActual < 1) {
    gestionPaginaActual = 1;
  }

  const paginaOrdenes =
    obtenerPagina(
      listaFiltrada,
      gestionPaginaActual,
      ORDENES_POR_PAGINA
    );

  const totalFacturado =
    listaFiltrada.reduce((acc, item) => {
      return item.o.estado === "cancelado"
        ? acc
        : acc + Number(item.o.costo || 0);
    }, 0);

  const totalCobrado =
    listaFiltrada.reduce((acc, item) => {
      return item.o.estado === "cancelado"
        ? acc
        : acc + calcularPagadoUI(item.o);
    }, 0);

  const totalPendiente =
    listaFiltrada.reduce((acc, item) => {
      return item.o.estado === "cancelado"
        ? acc
        : acc + calcularPendienteUI(item.o);
    }, 0);

  contenedorTerminadas.innerHTML = `
    <div class="gestion-mes">

      <div class="modal-tools">

        <input
          id="buscarGestionInput"
          class="modal-search"
          placeholder="Buscar por cliente, servicio, orden, pago, método, observación o fecha..."
          value="${escapeHTML(gestionBusqueda)}"
          oninput="actualizarBusquedaGestion(this.value)"
        >

      </div>

      <div class="resumen-totales-modal historial-totales">

        <div>
          <span>Facturado</span>
          <strong>$${totalFacturado.toLocaleString("es-AR")}</strong>
        </div>

        <div>
          <span>Cobrado</span>
          <strong>$${totalCobrado.toLocaleString("es-AR")}</strong>
        </div>

        <div>
          <span>Pendiente</span>
          <strong>$${totalPendiente.toLocaleString("es-AR")}</strong>
        </div>

      </div>

      <div class="modal-counter">
        ${
          listaFiltrada.length === 0
            ? "No hay órdenes para mostrar"
            : `Mostrando ${Math.min((gestionPaginaActual - 1) * ORDENES_POR_PAGINA + 1, listaFiltrada.length)}-${Math.min(gestionPaginaActual * ORDENES_POR_PAGINA, listaFiltrada.length)} de ${listaFiltrada.length} órdenes`
        }
      </div>

      <ul class="contenido-full historial-lista">
        ${renderOrdenesHistorialHTML(paginaOrdenes)}
      </ul>

      ${crearPaginacion(
        listaFiltrada.length,
        gestionPaginaActual,
        ORDENES_POR_PAGINA,
        "cambiarPaginaGestion"
      )}

    </div>
  `;

  contenedorCanceladas.innerHTML = "";
}

function renderOrdenesHistorialHTML(lista) {

  if (lista.length === 0) {
    return `
      <li class="modal-empty">
        No hay órdenes que coincidan con los filtros seleccionados.
      </li>
    `;
  }

  let html = "";

  lista.forEach(({ o, i }) => {

    const fecha =
      formatearFecha(o.fecha);

    const totalVisible =
      o.estado === "cancelado"
        ? 0
        : Number(o.costo || 0);

    const pagadoVisible =
      o.estado === "cancelado"
        ? 0
        : calcularPagadoUI(o);

    const pendienteVisible =
      o.estado === "cancelado"
        ? 0
        : calcularPendienteUI(o);

    html += `
      <li class="fila-premium historial-row">

        <div class="fila-premium-main">

          <div class="historial-row-header">

            <div>
              <span class="orden-numero-inline">
                ${obtenerNumeroOrdenTexto(o)}
              </span>

              <strong>${escapeHTML(o.cliente)}</strong>
            </div>

            <span class="estado-badge estado-${o.estado}">
              ${escapeHTML(String(o.estado || "").toUpperCase())}
            </span>

          </div>

          <span>
            ${escapeHTML(obtenerDescripcionOrden(o))}
          </span>

          <div class="fila-pago-detalle historial-pago-detalle">
            <span>Total: $${totalVisible.toLocaleString("es-AR")}</span>
            <span>Cobrado: $${pagadoVisible.toLocaleString("es-AR")}</span>
            <span>Resta: $${pendienteVisible.toLocaleString("es-AR")}</span>
          </div>

          ${renderPagoOrdenHTML(o)}

          ${
            o.observaciones
              ? `<small class="observacion-inline">${escapeHTML(o.observaciones)}</small>`
              : ""
          }

          <small>${fecha}</small>

        </div>

        <div class="acciones-inline">

          <button
            class="btn-editar"
            onclick="abrirEditarOrden(${i})"
            title="Editar orden"
          >
            Editar
          </button>

          ${
            o.estado !== "cancelado"
              ? `
                <button
                  class="boton-presupuesto"
                  onclick="generarPresupuesto(${i})"
                >
                  Presupuesto
                </button>
              `
              : ""
          }

          <button
            class="boton-presupuesto"
            onclick="copiarResumenOrden(${i})"
          >
            Copiar
          </button>

          ${
            o.estado !== "cancelado" && o.estadoPago !== "pagado"
              ? `
                <button
                  class="boton-presupuesto"
                  onclick="marcarOrdenPagada(${i})"
                >
                  Marcar pagado
                </button>
              `
              : ""
          }

          <button
            class="boton-presupuesto"
            onclick="duplicarOrden(${i})"
          >
            Duplicar
          </button>

          <button
            class="btn-cruz"
            title="Eliminar orden"
            onclick="eliminarOrden(${i})"
          >
            &times;
          </button>

        </div>

      </li>
    `;
  });

  return html;
}

function actualizarBusquedaGestion(valor) {
  gestionBusqueda = valor;
  gestionPaginaActual = 1;
  renderGestionCompletaModal();
  mantenerFocoBusqueda("buscarGestionInput");
}

function cambiarPaginaGestion(pagina) {
  gestionPaginaActual = pagina;
  renderGestionCompletaModal();
}

function cerrarGestionCompleta() {

  const modal =
    document.getElementById("overlayGestion");

  if (modal) {
    modal.style.display = "none";
  }

  gestionBusqueda = "";
  gestionPaginaActual = 1;
}

// Compatibilidad por si quedó alguna llamada vieja
function cambiarPaginaGestionTerminadas(pagina) {
  cambiarPaginaGestion(pagina);
}

function cambiarPaginaGestionCanceladas(pagina) {
  cambiarPaginaGestion(pagina);
}

function renderGestion() {
  // La gestión visual ya no se renderiza en el dashboard.
  // Ahora vive en el modal "Historial de órdenes".
}
// ================= ÓRDENES POR CLIENTE =================

function verOrdenesCliente(nombreCliente) {

  const modal =
    document.getElementById("overlayClienteOrdenes");

  if (modal) {
    modal.style.display = "flex";
  }

  clienteOrdenesActual = nombreCliente;
  clienteOrdenesPagina = 1;
  clienteOrdenesBusqueda = "";

  renderOrdenesClienteModal();
}

function obtenerOrdenesClienteFiltradas() {

  let lista = ordenes
    .map((o, i) => ({ o, i }))
    .filter(item => item.o.cliente === clienteOrdenesActual);

  const busqueda =
    normalizarTexto(clienteOrdenesBusqueda);

  if (busqueda) {
    lista = lista.filter(item => {
      const textoOrden = normalizarTexto(`
        ${item.o.cliente}
        ${obtenerDescripcionOrden(item.o)}
        ${item.o.costo}
        ${item.o.montoPagado || 0}
        ${item.o.pendientePago || 0}
        ${obtenerTextoEstadoPagoUI(item.o.estadoPago)}
        ${obtenerTextoMetodoPagoUI(item.o.metodoPago)}
        ${item.o.estado || ""}
        ${item.o.observaciones || ""}
        ${formatearFecha(item.o.fecha)}
        ${obtenerNumeroOrdenTexto(item.o)}
      `);

      return textoOrden.includes(busqueda);
    });
  }

  return ordenarOrdenesRecientes(lista);
}

function renderOrdenesClienteModal() {

  const titulo =
    document.getElementById("tituloClienteOrdenes");

  const lista =
    document.getElementById("clienteOrdenesLista");

  if (!lista) return;

  if (titulo) {
    titulo.innerText = `Órdenes de ${clienteOrdenesActual}`;
  }

  const ordenesCliente =
    obtenerOrdenesClienteFiltradas();

  const totalPaginas =
    Math.max(1, Math.ceil(ordenesCliente.length / ORDENES_POR_PAGINA));

  if (clienteOrdenesPagina > totalPaginas) {
    clienteOrdenesPagina = totalPaginas;
  }

  if (clienteOrdenesPagina < 1) {
    clienteOrdenesPagina = 1;
  }

  const paginaOrdenes =
    obtenerPagina(
      ordenesCliente,
      clienteOrdenesPagina,
      ORDENES_POR_PAGINA
    );

  const totalFacturado =
    ordenesCliente.reduce((acc, item) =>
      item.o.estado === "cancelado"
        ? acc
        : acc + Number(item.o.costo || 0)
    , 0);

  const totalCobrado =
    ordenesCliente.reduce((acc, item) =>
      item.o.estado === "cancelado"
        ? acc
        : acc + calcularPagadoUI(item.o)
    , 0);

  const totalPendiente =
    ordenesCliente.reduce((acc, item) =>
      item.o.estado === "cancelado"
        ? acc
        : acc + calcularPendienteUI(item.o)
    , 0);

  lista.innerHTML = `
    <li class="modal-tools">

      <input
        id="buscarClienteOrdenesInput"
        class="modal-search"
        placeholder="Buscar orden, servicio, pago, método, estado u observación..."
        value="${escapeHTML(clienteOrdenesBusqueda)}"
        oninput="actualizarBusquedaClienteOrdenes(this.value)"
      >

      <button
        class="boton-presupuesto"
        onclick='descargarRegistroCliente(${JSON.stringify(clienteOrdenesActual)})'
      >
        Descargar registro completo
      </button>

    </li>

    <li class="resumen-totales-modal">
      <div>
        <span>Facturado</span>
        <strong>$${totalFacturado.toLocaleString("es-AR")}</strong>
      </div>

      <div>
        <span>Cobrado</span>
        <strong>$${totalCobrado.toLocaleString("es-AR")}</strong>
      </div>

      <div>
        <span>Pendiente</span>
        <strong>$${totalPendiente.toLocaleString("es-AR")}</strong>
      </div>
    </li>

    <li class="modal-counter-item">
      ${crearContadorPaginacion(
        ordenesCliente.length,
        clienteOrdenesPagina,
        ORDENES_POR_PAGINA,
        "órdenes"
      )}
    </li>
  `;

  if (paginaOrdenes.length === 0) {

    lista.innerHTML += `
      <li class="modal-empty">
        No hay órdenes para este cliente.
      </li>
    `;

  } else {

    paginaOrdenes.forEach(({ o, i }) => {

      const servicios =
        obtenerServiciosOrden(o);

      let serviciosHTML = "";

      servicios.forEach(s => {

        serviciosHTML += `
          <div>
            • ${escapeHTML(s.descripcion)}
            —
            $${Number(s.costo || 0).toLocaleString("es-AR")}
          </div>
        `;
      });

      const totalVisible =
        o.estado === "cancelado"
          ? 0
          : Number(o.costo || 0);

      const pagadoVisible =
        o.estado === "cancelado"
          ? 0
          : calcularPagadoUI(o);

      const pendienteVisible =
        o.estado === "cancelado"
          ? 0
          : calcularPendienteUI(o);

      lista.innerHTML += `
        <li class="fila-premium">

          <div class="fila-premium-main">

            <div class="historial-row-header">
              <div>
                <span class="orden-numero-inline">
                  ${obtenerNumeroOrdenTexto(o)}
                </span>

                <strong>${escapeHTML(o.estado)}</strong>
              </div>

              <span class="estado-badge estado-${o.estado}">
                ${escapeHTML(String(o.estado || "").toUpperCase())}
              </span>
            </div>

            <small>${formatearFecha(o.fecha)}</small>

            <div class="servicios-cliente-lista">
              ${serviciosHTML}
            </div>

            <div class="fila-pago-detalle historial-pago-detalle">
              <span>Total: $${totalVisible.toLocaleString("es-AR")}</span>
              <span>Cobrado: $${pagadoVisible.toLocaleString("es-AR")}</span>
              <span>Resta: $${pendienteVisible.toLocaleString("es-AR")}</span>
            </div>

            ${renderPagoOrdenHTML(o)}

            ${
              o.observaciones
                ? `<small class="observacion-inline">${escapeHTML(o.observaciones)}</small>`
                : ""
            }

          </div>

          <div class="acciones-inline">

            <button
              class="btn-editar"
              onclick="abrirEditarOrden(${i})"
              title="Editar orden"
            >
              Editar
            </button>

            ${
              o.estado !== "cancelado"
                ? `
                  <button
                    class="boton-presupuesto"
                    onclick="generarPresupuesto(${i})"
                  >
                    Presupuesto
                  </button>
                `
                : ""
            }

            <button
              class="boton-presupuesto"
              onclick="copiarResumenOrden(${i})"
            >
              Copiar
            </button>

            ${
              o.estado !== "cancelado" && o.estadoPago !== "pagado"
                ? `
                  <button
                    class="boton-presupuesto"
                    onclick="marcarOrdenPagada(${i})"
                  >
                    Marcar pagado
                  </button>
                `
                : ""
            }

            <button
              class="boton-presupuesto"
              onclick="duplicarOrden(${i})"
            >
              Duplicar
            </button>

          </div>

        </li>
      `;
    });
  }

  lista.innerHTML += crearPaginacion(
    ordenesCliente.length,
    clienteOrdenesPagina,
    ORDENES_POR_PAGINA,
    "cambiarPaginaClienteOrdenes"
  );
}

function actualizarBusquedaClienteOrdenes(valor) {
  clienteOrdenesBusqueda = valor;
  clienteOrdenesPagina = 1;
  renderOrdenesClienteModal();
  mantenerFocoBusqueda("buscarClienteOrdenesInput");
}

function cambiarPaginaClienteOrdenes(pagina) {
  clienteOrdenesPagina = pagina;
  renderOrdenesClienteModal();
}

function cerrarClienteOrdenes() {

  const modal =
    document.getElementById("overlayClienteOrdenes");

  if (modal) {
    modal.style.display = "none";
  }

  clienteOrdenesActual = "";
  clienteOrdenesBusqueda = "";
  clienteOrdenesPagina = 1;
}
// ================= REGISTRO PDF DEL CLIENTE =================

function descargarRegistroCliente(nombreCliente) {

  const ordenesCliente =
    ordenes.filter(o => o.cliente === nombreCliente);

  let totalFacturado = 0;
  let totalCobrado = 0;
  let totalPendiente = 0;

  const negocio =
    window.currentUserInfo?.negocio || "Marset Gestiones";

  const direccion =
    window.currentUserInfo?.direccion || "Dirección del negocio";

  const telefono =
    window.currentUserInfo?.telefono || "Teléfono del negocio";

  const fechaEmision =
    new Date().toLocaleDateString("es-AR");

  const nombreArchivo =
    `Registro-${String(nombreCliente || "Cliente").replace(/\s+/g, "-")}.pdf`;

  const baseHref =
    window.location.href.substring(0, window.location.href.lastIndexOf("/") + 1);

  let filas = "";

  ordenesCliente.forEach(o => {

    const servicios = obtenerServiciosOrden(o);

    let serviciosTexto = "";

    servicios.forEach(s => {
      serviciosTexto += `
        <div>
          • ${escapeHTML(s.descripcion)}
          <span>$${Number(s.costo || 0).toLocaleString("es-AR")}</span>
        </div>
      `;
    });

    let totalOrden =
      Number(o.costo) || 0;

    let pagado =
      calcularPagadoUI(o);

    let pendiente =
      calcularPendienteUI(o);

    let estadoPagoTexto =
      obtenerTextoEstadoPagoUI(o.estadoPago);

    let metodoPagoTexto =
      obtenerTextoMetodoPagoUI(o.metodoPago);

    if (o.estado === "cancelado") {
      totalOrden = 0;
      pagado = 0;
      pendiente = 0;
      estadoPagoTexto = "Cancelado";
      metodoPagoTexto = "Sin especificar";
    } else {
      totalFacturado += totalOrden;
      totalCobrado += pagado;
      totalPendiente += pendiente;
    }

    filas += `
      <tr>

        <td>
          ${formatearFecha(o.fecha)}
        </td>

        <td>
          ${escapeHTML(obtenerNumeroOrdenTexto(o))}
        </td>

        <td>
          ${escapeHTML(o.estado)}
        </td>

        <td>
          ${escapeHTML(estadoPagoTexto)}
        </td>

        <td>
          ${escapeHTML(metodoPagoTexto)}
        </td>

        <td class="servicios-cell">
          ${serviciosTexto}
        </td>

        <td class="text-right">
          $${totalOrden.toLocaleString("es-AR")}
        </td>

        <td class="text-right">
          $${pagado.toLocaleString("es-AR")}
        </td>

        <td class="text-right">
          $${pendiente.toLocaleString("es-AR")}
        </td>

      </tr>
    `;
  });

  const inicialNegocio =
    escapeHTML(String(negocio || "N").charAt(0).toUpperCase());

  const ventana =
    window.open("", "_blank");

  if (!ventana) {
    alert("El navegador bloqueó la ventana del registro.");
    return;
  }

  ventana.document.write(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">

      <base href="${baseHref}">

      <title>Registro ${escapeHTML(nombreCliente)}</title>

      <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"><\/script>

      <style>
        * {
          box-sizing: border-box;
        }

        @page {
          size: A4;
          margin: 0;
        }

        body {
          margin: 0;
          padding: 24px;
          background: #e5e7eb;
          color: #0f172a;
          font-family: Arial, Helvetica, sans-serif;
        }

        .acciones-documento {
          max-width: 210mm;
          margin: 0 auto 18px auto;

          display: flex;
          justify-content: flex-end;
          gap: 10px;
        }

        .acciones-documento button {
          border: none;
          border-radius: 12px;
          padding: 12px 18px;

          background: linear-gradient(90deg, #2563eb, #1d4ed8);
          color: #ffffff;

          font-size: 14px;
          font-weight: 800;

          cursor: pointer;

          box-shadow: 0 8px 22px rgba(37,99,235,0.22);
        }

        .acciones-documento .btn-compartir {
          background: linear-gradient(90deg, #111827, #1e40af);
        }

        .documento {
          width: 210mm;
          min-height: 297mm;

          margin: 0 auto;

          background: #ffffff;

          border-radius: 14px;

          overflow: hidden;

          box-shadow: 0 18px 45px rgba(15,23,42,0.16);

          display: flex;
          flex-direction: column;
        }

        .topbar {
          height: 10px;
          background: linear-gradient(90deg, #111827, #1e40af, #2563eb);
        }

        .contenido {
          padding: 18mm;

          flex: 1;

          display: flex;
          flex-direction: column;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 28px;

          padding-bottom: 24px;

          border-bottom: 1px solid #e5e7eb;
        }

        .brand {
          display: flex;
          gap: 16px;
          align-items: center;
        }

        .brand-mark {
          width: 58px;
          height: 58px;

          min-width: 58px;

          border-radius: 18px;

          background: linear-gradient(135deg, #111827, #1e40af);

          color: #ffffff;

          display: flex;
          align-items: center;
          justify-content: center;

          font-size: 26px;
          font-weight: 900;

          box-shadow: 0 10px 26px rgba(17,24,39,0.22);
        }

        .brand-info h1 {
          margin: 0;

          font-size: 25px;
          color: #0f172a;
          letter-spacing: -0.4px;
        }

        .brand-info p {
          margin: 7px 0 0 0;

          color: #64748b;

          font-size: 13px;
          line-height: 1.45;
        }

        .doc-meta {
          text-align: right;
          min-width: 180px;
        }

        .doc-meta .tipo {
          color: #1e40af;

          font-weight: 900;
          font-size: 13px;

          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .doc-meta .numero {
          margin-top: 8px;

          font-size: 26px;
          font-weight: 900;

          color: #111827;
        }

        .doc-meta .fecha {
          margin-top: 8px;

          color: #64748b;

          font-size: 13px;
        }

        .cliente-box {
          margin-top: 26px;

          padding: 18px;

          border-radius: 16px;

          background: #f8fafc;

          border: 1px solid #dbeafe;
        }

        .cliente-box h2 {
          margin: 0 0 8px 0;

          color: #0f172a;

          font-size: 22px;
        }

        .cliente-box p {
          margin: 0;

          color: #64748b;

          font-size: 14px;
        }

        .totales {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;

          margin-top: 22px;
        }

        .total-card {
          padding: 16px;

          border-radius: 16px;

          background: linear-gradient(135deg, #eff6ff, #f8fafc);

          border: 1px solid #bfdbfe;
        }

        .total-card span {
          display: block;

          color: #1e3a8a;

          font-size: 13px;
          font-weight: 800;

          margin-bottom: 7px;
        }

        .total-card strong {
          display: block;

          color: #1e40af;

          font-size: 22px;
          font-weight: 950;
        }

        .tabla-wrap {
          margin-top: 26px;

          border: 1px solid #e5e7eb;

          border-radius: 16px;

          overflow: hidden;
        }

        table {
          width: 100%;
          border-collapse: collapse;
        }

        thead {
          background: #111827;
          color: #ffffff;
        }

        th {
          padding: 12px 8px;

          font-size: 10.5px;
          letter-spacing: .4px;
          text-transform: uppercase;

          text-align: left;
        }

        td {
          padding: 12px 8px;

          border-bottom: 1px solid #e5e7eb;

          color: #334155;

          font-size: 11px;
          vertical-align: top;
        }

        tbody tr:last-child td {
          border-bottom: none;
        }

        .servicios-cell div {
          display: flex;
          justify-content: space-between;
          gap: 8px;

          margin-bottom: 4px;
        }

        .servicios-cell div:last-child {
          margin-bottom: 0;
        }

        .text-right {
          text-align: right;
          white-space: nowrap;
        }

        .nota {
          margin-top: 24px;

          padding: 16px;

          border-radius: 14px;

          background: #f8fafc;

          border: 1px solid #e5e7eb;

          color: #64748b;

          font-size: 12px;
          line-height: 1.55;
        }

        .footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;

          margin-top: auto;
          padding-top: 22px;

          border-top: 1px solid #e5e7eb;

          color: #94a3b8;

          font-size: 11px;
          font-weight: 600;
        }

        .footer span:last-child {
          color: #64748b;
          font-weight: 700;
        }

        @media (max-width: 900px) {
          .documento {
            width: 100%;
            min-height: auto;
          }
        }

        @media (max-width: 760px) {
          body {
            padding: 14px;
          }

          .contenido {
            padding: 24px;
          }

          .header {
            flex-direction: column;
          }

          .doc-meta {
            text-align: left;
          }

          .totales {
            grid-template-columns: 1fr;
          }

          .acciones-documento {
            justify-content: stretch;
          }

          .acciones-documento button {
            width: 100%;
          }

          .tabla-wrap {
            overflow-x: auto;
          }
        }

        @media print {
          .acciones-documento {
            display: none;
          }

          body {
            background: #ffffff;
            padding: 0;
          }

          .documento {
            width: 210mm;
            min-height: 297mm;

            border-radius: 0;
            box-shadow: none;
          }
        }
      </style>
    </head>

    <body>

      <div class="acciones-documento">
        <button onclick="descargarPDF()">
          Descargar PDF
        </button>

        <button onclick="compartirPDF()" class="btn-compartir">
          Compartir
        </button>
      </div>

      <div class="documento" id="documentoRegistro">

        <div class="topbar"></div>

        <div class="contenido">

          <div class="header">

            <div class="brand">

              <div class="brand-mark">
                ${inicialNegocio}
              </div>

              <div class="brand-info">
                <h1>${escapeHTML(negocio)}</h1>

                <p>
                  ${escapeHTML(direccion)}<br>
                  ${escapeHTML(telefono)}
                </p>
              </div>

            </div>

            <div class="doc-meta">
              <div class="tipo">Registro de cliente</div>
              <div class="numero">${escapeHTML(nombreCliente)}</div>
              <div class="fecha">Fecha: ${fechaEmision}</div>
            </div>

          </div>

          <div class="cliente-box">
            <h2>${escapeHTML(nombreCliente)}</h2>
            <p>Cantidad de órdenes registradas: <strong>${ordenesCliente.length}</strong></p>
          </div>

          <div class="totales">

            <div class="total-card">
              <span>Total facturado</span>
              <strong>$${totalFacturado.toLocaleString("es-AR")}</strong>
            </div>

            <div class="total-card">
              <span>Total cobrado</span>
              <strong>$${totalCobrado.toLocaleString("es-AR")}</strong>
            </div>

            <div class="total-card">
              <span>Pendiente de cobro</span>
              <strong>$${totalPendiente.toLocaleString("es-AR")}</strong>
            </div>

          </div>

          <div class="tabla-wrap">

            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Orden</th>
                  <th>Estado</th>
                  <th>Pago</th>
                  <th>Método</th>
                  <th>Servicios</th>
                  <th>Total</th>
                  <th>Cobrado</th>
                  <th>Resta</th>
                </tr>
              </thead>

              <tbody>
                ${filas}
              </tbody>
            </table>

          </div>

          <div class="nota">
            Este registro resume las órdenes asociadas al cliente, incluyendo importes facturados,
            montos cobrados, métodos de pago y saldos pendientes.
          </div>

          <div class="footer">
            <span>Generado con Marset Gestiones</span>
            <span>Registro de cliente</span>
          </div>

        </div>

      </div>

      <script>
        function obtenerOpcionesPDF() {
          return {
            margin: 0,
            filename: ${JSON.stringify(nombreArchivo)},
            image: {
              type: "jpeg",
              quality: 0.98
            },
            html2canvas: {
              scale: 2,
              useCORS: true
            },
            jsPDF: {
              unit: "mm",
              format: "a4",
              orientation: "portrait"
            },
            pagebreak: {
              mode: ["avoid-all", "css", "legacy"]
            }
          };
        }

        function descargarPDF() {
          const elemento = document.getElementById("documentoRegistro");

          html2pdf()
            .set(obtenerOpcionesPDF())
            .from(elemento)
            .save();
        }

        async function compartirPDF() {
          const elemento = document.getElementById("documentoRegistro");

          try {
            const blob = await html2pdf()
              .set(obtenerOpcionesPDF())
              .from(elemento)
              .outputPdf("blob");

            const archivo = new File(
              [blob],
              ${JSON.stringify(nombreArchivo)},
              { type: "application/pdf" }
            );

            if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
              await navigator.share({
                title: "Registro de ${escapeHTML(nombreCliente)}",
                text: "Te comparto el registro de cliente.",
                files: [archivo]
              });

              return;
            }

            alert("Tu navegador no permite compartir archivos directamente. Podés descargar el PDF y enviarlo manualmente.");
          } catch (error) {
            alert("No se pudo compartir el registro. Probá descargándolo como PDF.");
          }
        }
      <\/script>

    </body>
    </html>
  `);

  ventana.document.close();
}
// ================= CIERRE DE MODALES / ESC =================

document.addEventListener("keydown", function(e) {

  if (e.key === "Escape") {

    cerrarResumenCompleto();

    cerrarGestionCompleta();

    cerrarClientesCompletos();

    cerrarClienteOrdenes();

    if (typeof cerrarSelectoresServiciosFrecuentes === "function") {
      cerrarSelectoresServiciosFrecuentes();
    }

    if (typeof cerrarServiciosFrecuentes === "function") {
      cerrarServiciosFrecuentes();
    }

    if (typeof cerrarConfiguracionNegocio === "function") {
      cerrarConfiguracionNegocio();
    }

    if (typeof cerrarExportarDatos === "function") {
      cerrarExportarDatos();
    }

    if (typeof cerrarModalEditarCliente === "function") {
      cerrarModalEditarCliente();
    }

    if (typeof cerrarModalEditarOrden === "function") {
      cerrarModalEditarOrden();
    }
  }
});

// ================= COMPATIBILIDAD / FUNCIONES AUXILIARES =================

function nombreMesGestion(m) {

  return [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre"
  ][m];
}

function cambiarPaginaGestionTerminadas(pagina) {
  cambiarPaginaGestion(pagina);
}

function cambiarPaginaGestionCanceladas(pagina) {
  cambiarPaginaGestion(pagina);
}

// ================= CIERRE POR CLICK EN FONDO =================

document.addEventListener("click", function(e) {

  const overlay =
    e.target.classList && e.target.classList.contains("modal-overlay")
      ? e.target
      : null;

  if (!overlay) return;

  if (overlay.id === "overlayClientes") {
    cerrarClientesCompletos();
    return;
  }

  if (overlay.id === "overlayClienteOrdenes") {
    cerrarClienteOrdenes();
    return;
  }

  if (overlay.id === "overlayResumen") {
    cerrarResumenCompleto();
    return;
  }

  if (overlay.id === "overlayGestion") {
    cerrarGestionCompleta();
    return;
  }

  if (overlay.id === "overlayConfiguracionNegocio") {
    if (typeof cerrarConfiguracionNegocio === "function") {
      cerrarConfiguracionNegocio();
    }

    return;
  }

  if (overlay.id === "overlayServiciosFrecuentes") {
    if (typeof cerrarServiciosFrecuentes === "function") {
      cerrarServiciosFrecuentes();
    }

    return;
  }

  if (overlay.id === "overlayExportarDatos") {
    if (typeof cerrarExportarDatos === "function") {
      cerrarExportarDatos();
    }

    return;
  }

  if (overlay.id === "overlayEditarCliente") {
    if (typeof cerrarModalEditarCliente === "function") {
      cerrarModalEditarCliente();
    }

    return;
  }

  if (overlay.id === "overlayEditarOrden") {
    if (typeof cerrarModalEditarOrden === "function") {
      cerrarModalEditarOrden();
    }
  }
});