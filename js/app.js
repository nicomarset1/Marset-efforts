// ================= UTILIDADES PROFESIONALES =================

function htmlSeguro(valor) {
  if (typeof escapeHTML === "function") {
    return escapeHTML(valor);
  }

  return String(valor || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function obtenerServiciosCompatibles(o) {
  if (typeof obtenerServiciosOrden === "function") {
    return obtenerServiciosOrden(o);
  }

  return o.servicios || [
    {
      descripcion: o.descripcion,
      costo: o.costo
    }
  ];
}

function mostrarNotificacion(mensaje, tipo = "info") {
  let contenedor = document.getElementById("toastContainer");

  if (!contenedor) {
    contenedor = document.createElement("div");
    contenedor.id = "toastContainer";
    contenedor.className = "toast-container";
    document.body.appendChild(contenedor);
  }

  const toast = document.createElement("div");
  toast.className = `toast toast-${tipo}`;

  const iconos = {
    success: "✓",
    error: "!",
    warning: "!",
    info: "i"
  };

  toast.innerHTML = `
    <span class="toast-icon">${iconos[tipo] || "i"}</span>
    <span class="toast-message">${htmlSeguro(mensaje)}</span>
  `;

  contenedor.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("toast-visible");
  }, 30);

  setTimeout(() => {
    toast.classList.remove("toast-visible");

    setTimeout(() => {
      toast.remove();
    }, 220);
  }, 3300);
}

function confirmarAccion(mensaje) {
  return confirm(mensaje);
}

function formatearNumeroOrden(numero) {
  const n = Number(numero) || 0;
  return `ORD-${String(n).padStart(4, "0")}`;
}

function obtenerSiguienteNumeroOrden() {
  let mayor = 0;

  ordenes.forEach(o => {
    const numero = Number(o.numeroOrden);

    if (numero > mayor) {
      mayor = numero;
    }
  });

  return mayor + 1;
}

function asegurarNumeroOrden(orden) {
  if (!orden.numeroOrden) {
    orden.numeroOrden = obtenerSiguienteNumeroOrden();
  }

  return orden.numeroOrden;
}

function obtenerNumeroDesdeInputMoneda(valor) {
  return Number(String(valor || "").replace(/\./g, "").replace(/\D/g, "")) || 0;
}

function obtenerTextoMetodoPagoSeguro(metodoPago) {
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

function obtenerTextoPagoSeguro(estadoPago) {
  if (typeof obtenerTextoEstadoPago === "function") {
    return obtenerTextoEstadoPago(estadoPago);
  }

  if (estadoPago === "pagado") return "Pagado";
  if (estadoPago === "parcial") return "Pago parcial";
  return "No pagado";
}

function calcularPagadoSeguro(orden) {
  if (typeof calcularMontoPagadoOrden === "function") {
    return calcularMontoPagadoOrden(orden);
  }

  if (orden.estado === "cancelado") return 0;

  const total = Number(orden.costo) || 0;
  const estadoPago = orden.estadoPago || "no_pagado";
  let pagado = Number(orden.montoPagado) || 0;

  if (estadoPago === "pagado") pagado = total;
  if (estadoPago === "no_pagado") pagado = 0;
  if (pagado < 0) pagado = 0;
  if (pagado > total) pagado = total;

  return pagado;
}

function calcularPendienteSeguro(orden) {
  if (typeof calcularPendientePagoOrden === "function") {
    return calcularPendientePagoOrden(orden);
  }

  if (orden.estado === "cancelado") return 0;

  const pendiente = (Number(orden.costo) || 0) - calcularPagadoSeguro(orden);
  return pendiente > 0 ? pendiente : 0;
}

function obtenerDescripcionOrdenSegura(orden) {
  return obtenerServiciosCompatibles(orden)
    .map(s => s.descripcion)
    .join(", ");
}

function formatearFechaSeguro(fechaISO) {
  if (typeof formatearFecha === "function") {
    return formatearFecha(fechaISO);
  }

  return new Date(fechaISO).toLocaleDateString("es-AR");
}

function normalizarTextoSeguro(texto) {
  if (typeof normalizarTexto === "function") {
    return normalizarTexto(texto);
  }

  return String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function obtenerNumeroOrdenTextoSeguro(orden) {
  if (typeof obtenerNumeroOrdenTexto === "function") {
    return obtenerNumeroOrdenTexto(orden);
  }

  return formatearNumeroOrden(orden.numeroOrden);
}

// ================= RENDER GENERAL =================

function renderTodo() {

  renderClientes();

  renderSelectClientes();

  renderServicios();

  renderOrdenes();

  renderResumenMensual();

  renderEmptyState();

  if (typeof renderConfiguracionNegocio === "function") {
    renderConfiguracionNegocio();
  }

  if (typeof renderServiciosFrecuentesModal === "function") {
    const overlayServicios =
      document.getElementById("overlayServiciosFrecuentes");

    if (overlayServicios && overlayServicios.style.display === "flex") {
      renderServiciosFrecuentesModal();
    }
  }

  if (typeof renderBusquedaGlobal === "function") {
    renderBusquedaGlobal();
  }

  if (typeof renderStats === "function") {
    renderStats();
  }
}

function renderEmptyState() {
  const empty =
    document.getElementById("emptyState");

  if (!empty) return;

  if (clientes.length === 0 && ordenes.length === 0) {
    empty.style.display = "flex";
  } else {
    empty.style.display = "none";
  }
}

// ================= CLIENTES =================

function agregarCliente() {

  const nombre =
    document.getElementById("clienteNombre").value.trim();

  const telefono =
    document.getElementById("clienteTelefono").value.trim();

  if (!nombre) {
    mostrarNotificacion("Nombre requerido", "warning");
    return;
  }

  const existe =
    clientes.some(c =>
      String(c.nombre || "").trim().toLowerCase() === nombre.toLowerCase()
    );

  if (existe) {
    mostrarNotificacion("Ese cliente ya existe", "warning");
    return;
  }

  clientes.push({
    nombre,
    telefono
  });

  guardarDatos();

  document.getElementById("clienteNombre").value = "";
  document.getElementById("clienteTelefono").value = "";

  renderTodo();

  mostrarNotificacion("Cliente agregado correctamente", "success");
}

function normalizarNombreCliente(valor) {
  return String(valor || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ");
}

function clienteExistePorNombre(nombreCliente) {

  const nombre =
    normalizarNombreCliente(nombreCliente);

  if (!nombre) return false;

  return clientes.some(c =>
    normalizarNombreCliente(c.nombre) === nombre
  );
}

function actualizarClienteNuevoOrden() {

  const clienteInput =
    document.getElementById("ordenCliente");

  const check =
    document.getElementById("guardarClienteAutomatico");

  const box =
    document.getElementById("clienteNuevoOrdenBox");

  if (!clienteInput || !check || !box) return;

  const nombre =
    clienteInput.value.trim();

  const esNuevo =
    nombre && !clienteExistePorNombre(nombre);

  box.style.display =
    esNuevo && check.checked ? "block" : "none";

  if (!esNuevo) {
    const telefonoInput =
      document.getElementById("ordenClienteTelefonoNuevo");

    if (telefonoInput) {
      telefonoInput.value = "";
    }
  }
}

function guardarClienteSiNoExiste(nombreCliente) {

  const nombre =
    String(nombreCliente || "").trim();

  if (!nombre) return true;

  if (clienteExistePorNombre(nombre)) {
    return true;
  }

  const check =
    document.getElementById("guardarClienteAutomatico");

  if (check && !check.checked) {
    return true;
  }

  const telefonoInput =
    document.getElementById("ordenClienteTelefonoNuevo");

  const telefono =
    telefonoInput ? telefonoInput.value.trim() : "";

  if (!telefono) {
    mostrarNotificacion("Ese cliente no existe. Agregá su teléfono para guardarlo correctamente.", "warning");
    return false;
  }

  clientes.push({
    nombre,
    telefono
  });

  return true;
}

function eliminarCliente(i) {

  const cliente = clientes[i];

  if (!cliente) return;

  if (!confirmarAccion(`¿Eliminar cliente "${cliente.nombre}"?`)) {
    return;
  }

  clientes.splice(i, 1);

  guardarDatos();

  renderTodo();

  if (typeof renderClientesCompletosModal === "function") {
    const overlay = document.getElementById("overlayClientes");

    if (overlay && overlay.style.display === "flex") {
      renderClientesCompletosModal();
    }
  }

  mostrarNotificacion("Cliente eliminado correctamente", "success");
}

// ================= SERVICIOS DE ORDEN =================

let cantidadServicios = 1;
let servicioSelectorActivo = null;
let filtroPendientesPago = "todas";

function formatearInputMoneda(input) {

  let valor = input.value.replace(/\./g, "");

  valor = valor.replace(/\D/g, "");

  if (!valor) {
    input.value = "";
    actualizarResumenPagoOrden();
    return;
  }

  input.value =
    Number(valor).toLocaleString("es-AR");

  actualizarResumenPagoOrden();
}

function obtenerServiciosTemporalesDelFormulario() {
  const items =
    document.querySelectorAll("#serviciosContainer .servicio-item");

  const servicios = [];

  items.forEach(item => {
    const descInput =
      item.querySelector(".servicio-desc");

    const costoInput =
      item.querySelector(".servicio-costo");

    const guardarCheck =
      item.querySelector(".servicio-guardar-frecuente");

    const incluirPrecioCheck =
      item.querySelector(".servicio-incluir-precio");

    servicios.push({
      descripcion: descInput ? descInput.value : "",
      costoTexto: costoInput ? costoInput.value : "",
      guardarFrecuente: guardarCheck ? guardarCheck.checked : false,
      incluirPrecio: incluirPrecioCheck ? incluirPrecioCheck.checked : false
    });
  });

  return servicios;
}

function renderServicios(serviciosPrevios = null) {

  const container =
    document.getElementById("serviciosContainer");

  if (!container) return;

  const datosPrevios =
    serviciosPrevios || obtenerServiciosTemporalesDelFormulario();

  container.innerHTML = "";

  for (let i = 0; i < cantidadServicios; i++) {

    const servicioPrevio =
      datosPrevios[i] || {
        descripcion: "",
        costoTexto: "",
        guardarFrecuente: false,
        incluirPrecio: false
      };

    container.innerHTML += `

      <div class="servicio-item" data-servicio-index="${i}">

        <div class="servicio-titulo">
          Servicio ${i + 1}
        </div>

        <div class="servicio-input-wrap">

          <input
            class="servicio-desc"
            placeholder="Servicio"
            value="${htmlSeguro(servicioPrevio.descripcion)}"
            oninput="actualizarEstadoGuardadoServicio(this)"
          >

          <button
            type="button"
            class="btn-servicio-selector"
            onclick="abrirSelectorServicioFrecuente(${i})"
            title="Elegir servicio frecuente"
          >
            ⋯
          </button>

        </div>

        <input
          class="servicio-costo"
          type="text"
          placeholder="Costo"
          value="${htmlSeguro(servicioPrevio.costoTexto)}"
          oninput="formatearInputMoneda(this)"
        >

        <div class="servicio-opciones-guardado">

          <label class="check-servicio-frecuente">
            <input
              class="servicio-guardar-frecuente"
              type="checkbox"
              ${servicioPrevio.guardarFrecuente ? "checked" : ""}
              onchange="controlarCheckPrecioSugerido(this)"
            >
            <span>Guardar como servicio frecuente</span>
          </label>

          <label class="check-servicio-frecuente check-precio-sugerido">
            <input
              class="servicio-incluir-precio"
              type="checkbox"
              ${servicioPrevio.incluirPrecio ? "checked" : ""}
              ${servicioPrevio.guardarFrecuente ? "" : "disabled"}
            >
            <span>Incluir precio sugerido</span>
          </label>

        </div>

        <div
          class="servicios-frecuentes-selector"
          id="selectorServicioFrecuente${i}"
        ></div>

      </div>
    `;
  }

  const cantidad =
    document.getElementById("cantidadServicios");

  if (cantidad) {
    cantidad.innerText = cantidadServicios;
  }

  actualizarResumenPagoOrden();
}

function controlarCheckPrecioSugerido(checkGuardar) {
  const item =
    checkGuardar.closest(".servicio-item");

  if (!item) return;

  const checkPrecio =
    item.querySelector(".servicio-incluir-precio");

  if (!checkPrecio) return;

  checkPrecio.disabled = !checkGuardar.checked;

  if (!checkGuardar.checked) {
    checkPrecio.checked = false;
  }
}

function servicioFrecuenteYaExiste(nombre) {

  const nombreNormalizado =
    String(nombre || "")
      .trim()
      .toLowerCase();

  if (!nombreNormalizado) return false;

  return serviciosFrecuentes.some(s =>
    String(s.nombre || "")
      .trim()
      .toLowerCase() === nombreNormalizado
  );
}

function actualizarEstadoGuardadoServicio(inputServicio) {

  const item =
    inputServicio.closest(".servicio-item");

  if (!item) return;

  const checkGuardar =
    item.querySelector(".servicio-guardar-frecuente");

  const checkPrecio =
    item.querySelector(".servicio-incluir-precio");

  if (!checkGuardar || !checkPrecio) return;

  const existe =
    servicioFrecuenteYaExiste(inputServicio.value);

  if (existe) {

    checkGuardar.checked = false;
    checkGuardar.disabled = true;

    checkPrecio.checked = false;
    checkPrecio.disabled = true;

    return;
  }

  checkGuardar.disabled = false;

  checkPrecio.disabled = !checkGuardar.checked;

  if (!checkGuardar.checked) {
    checkPrecio.checked = false;
  }
}

function aumentarServicios() {

  const serviciosActuales =
    obtenerServiciosTemporalesDelFormulario();

  cantidadServicios++;

  renderServicios(serviciosActuales);
}

function disminuirServicios() {

  if (cantidadServicios <= 1) return;

  const serviciosActuales =
    obtenerServiciosTemporalesDelFormulario()
      .slice(0, cantidadServicios - 1);

  cantidadServicios--;

  renderServicios(serviciosActuales);
}

function toggleOpcionesAvanzadasOrden() {
  const box =
    document.getElementById("opcionesAvanzadasOrden");

  const btn =
    document.querySelector(".btn-opciones-avanzadas");

  if (!box) return;

  const abierto =
    box.style.display === "block";

  box.style.display =
    abierto ? "none" : "block";

  if (btn) {
    btn.innerText =
      abierto ? "+ Opciones avanzadas" : "− Ocultar opciones avanzadas";
  }
}

function actualizarFiltroPendientes() {
  filtroPendientesPago =
    document.getElementById("filtroPendientesPago")?.value || "todas";

  renderOrdenes();
}
// ================= PAGOS Y FORMULARIO DE ORDEN =================

function obtenerTotalFormularioOrden() {
  const serviciosDOM =
    document.querySelectorAll("#serviciosContainer .servicio-item");

  let total = 0;

  serviciosDOM.forEach(servicio => {
    const costoInput =
      servicio.querySelector(".servicio-costo")?.value || "";

    total += obtenerNumeroDesdeInputMoneda(costoInput);
  });

  return total;
}

function actualizarCamposPagoOrden() {
  const estadoPago =
    document.getElementById("ordenEstadoPago")?.value || "no_pagado";

  const boxParcial =
    document.getElementById("ordenPagoParcialBox");

  const boxMetodo =
    document.getElementById("ordenMetodoPagoBox");

  const monto =
    document.getElementById("ordenMontoPagado");

  const metodo =
    document.getElementById("ordenMetodoPago");

  if (boxParcial) {
    boxParcial.style.display =
      estadoPago === "parcial" ? "block" : "none";
  }

  if (boxMetodo) {
    boxMetodo.style.display =
      estadoPago === "parcial" || estadoPago === "pagado"
        ? "block"
        : "none";
  }

  if (estadoPago !== "parcial" && monto) {
    monto.value = "";
  }

  if (estadoPago === "no_pagado" && metodo) {
    metodo.value = "sin_especificar";
  }

  actualizarResumenPagoOrden();
}

function actualizarResumenPagoOrden() {
  const resumen =
    document.getElementById("ordenResumenPago");

  if (!resumen) return;

  const total =
    obtenerTotalFormularioOrden();

  const pagado =
    obtenerNumeroDesdeInputMoneda(
      document.getElementById("ordenMontoPagado")?.value || ""
    );

  const restante =
    Math.max(total - pagado, 0);

  resumen.innerText =
    `Resta a pagar: $${restante.toLocaleString("es-AR")}`;
}

function obtenerDatosPagoFormulario(total) {
  const estadoPago =
    document.getElementById("ordenEstadoPago")?.value || "no_pagado";

  const metodoPago =
    document.getElementById("ordenMetodoPago")?.value || "sin_especificar";

  let montoPagado = 0;

  if (estadoPago === "pagado") {
    montoPagado = total;
  }

  if (estadoPago === "parcial") {
    montoPagado = obtenerNumeroDesdeInputMoneda(
      document.getElementById("ordenMontoPagado")?.value || ""
    );

    if (montoPagado <= 0) {
      mostrarNotificacion("Ingresá el monto pagado para registrar un pago parcial", "warning");
      return null;
    }

    if (montoPagado > total) {
      mostrarNotificacion("El monto pagado no puede superar el total de la orden", "warning");
      return null;
    }
  }

  return {
    estadoPago,
    metodoPago: estadoPago === "no_pagado" ? "sin_especificar" : metodoPago,
    montoPagado,
    pendientePago: Math.max(total - montoPagado, 0)
  };
}

// ================= SELECTOR DE SERVICIOS FRECUENTES EN ORDEN =================

function abrirSelectorServicioFrecuente(index) {

  const selector =
    document.getElementById(`selectorServicioFrecuente${index}`);

  if (!selector) return;

  const estaAbierto =
    selector.style.display === "block";

  cerrarSelectoresServiciosFrecuentes();

  if (estaAbierto) {
    servicioSelectorActivo = null;
    return;
  }

  servicioSelectorActivo = index;

  selector.innerHTML = generarHTMLSelectorServiciosFrecuentes(index);
  selector.style.display = "block";
}

function cerrarSelectoresServiciosFrecuentes() {
  document
    .querySelectorAll(".servicios-frecuentes-selector")
    .forEach(selector => {
      selector.style.display = "none";
      selector.innerHTML = "";
    });

  servicioSelectorActivo = null;
}

document.addEventListener("click", function(e) {

  const clicEnBotonSelector =
    e.target.closest(".btn-servicio-selector");

  const clicEnSelector =
    e.target.closest(".servicios-frecuentes-selector");

  if (clicEnBotonSelector || clicEnSelector) {
    return;
  }

  if (typeof cerrarSelectoresServiciosFrecuentes === "function") {
    cerrarSelectoresServiciosFrecuentes();
  }
});

function generarHTMLSelectorServiciosFrecuentes(index) {

  if (!serviciosFrecuentes || serviciosFrecuentes.length === 0) {
    return `
      <div class="selector-servicios-empty">
        No tenés servicios frecuentes guardados.
      </div>
    `;
  }

  let html = `
    <div class="selector-servicios-header">
      <span>Servicios frecuentes</span>
      <button type="button" onclick="cerrarSelectoresServiciosFrecuentes()">×</button>
    </div>
  `;

  serviciosFrecuentes.forEach((s, i) => {
    html += `
      <button
        type="button"
        class="selector-servicio-item"
        onclick="usarServicioFrecuenteEnOrden(${index}, ${i})"
      >
        <span>${htmlSeguro(s.nombre)}</span>
        <small>
          ${
            s.incluirPrecio && Number(s.precio) > 0
              ? "$" + Number(s.precio).toLocaleString("es-AR") + " sugerido"
              : "Sin precio sugerido"
          }
        </small>
      </button>
    `;
  });

  return html;
}

function usarServicioFrecuenteEnOrden(indexServicio, indexFrecuente) {

  const frecuente =
    serviciosFrecuentes[indexFrecuente];

  if (!frecuente) return;

  const item =
    document.querySelector(`#serviciosContainer .servicio-item[data-servicio-index="${indexServicio}"]`);

  if (!item) return;

  const descInput =
    item.querySelector(".servicio-desc");

  const costoInput =
    item.querySelector(".servicio-costo");

  if (descInput) {
    descInput.value = frecuente.nombre || "";
    actualizarEstadoGuardadoServicio(descInput);
  }

  if (
    costoInput &&
    frecuente.incluirPrecio &&
    Number(frecuente.precio) > 0
  ) {
    costoInput.value =
      Number(frecuente.precio).toLocaleString("es-AR");
  }

  cerrarSelectoresServiciosFrecuentes();

  actualizarResumenPagoOrden();
}

// ================= SERVICIOS FRECUENTES =================

let servicioFrecuenteEditandoIndex = null;

function abrirServiciosFrecuentes() {

  cerrarMenuUsuario();

  limpiarFormularioServicioFrecuente();

  renderServiciosFrecuentesModal();

  const modal =
    document.getElementById("overlayServiciosFrecuentes");

  if (modal) {
    modal.style.display = "flex";
  }
}

function cerrarServiciosFrecuentes() {
  const modal =
    document.getElementById("overlayServiciosFrecuentes");

  if (modal) {
    modal.style.display = "none";
  }

  servicioFrecuenteEditandoIndex = null;
}

function limpiarFormularioServicioFrecuente() {
  const nombre =
    document.getElementById("servicioFrecuenteNombre");

  const precio =
    document.getElementById("servicioFrecuentePrecio");

  const incluir =
    document.getElementById("servicioFrecuenteIncluirPrecio");

  if (nombre) nombre.value = "";
  if (precio) precio.value = "";
  if (incluir) incluir.checked = false;

  servicioFrecuenteEditandoIndex = null;

  const boton =
    document.querySelector("#overlayServiciosFrecuentes .btn-editar-guardar");

  if (boton) {
    boton.innerText = "Guardar servicio";
  }
}

function guardarServicioFrecuenteDesdeModal() {

  const nombreInput =
    document.getElementById("servicioFrecuenteNombre");

  const precioInput =
    document.getElementById("servicioFrecuentePrecio");

  const incluirInput =
    document.getElementById("servicioFrecuenteIncluirPrecio");

  if (!nombreInput || !precioInput || !incluirInput) return;

  const nombre =
    nombreInput.value.trim();

  const precio =
    obtenerNumeroDesdeInputMoneda(precioInput.value);

  const incluirPrecio =
    incluirInput.checked;

  if (!nombre) {
    mostrarNotificacion("Ingresá el nombre del servicio", "warning");
    return;
  }

  if (incluirPrecio && precio <= 0) {
    mostrarNotificacion("Para incluir precio sugerido, cargá un importe válido", "warning");
    return;
  }

  const servicio = {
    nombre,
    precio: incluirPrecio ? precio : 0,
    incluirPrecio
  };

  if (servicioFrecuenteEditandoIndex !== null) {

    serviciosFrecuentes[servicioFrecuenteEditandoIndex] = servicio;

    mostrarNotificacion("Servicio frecuente actualizado", "success");

  } else {

    const existenteIndex =
      serviciosFrecuentes.findIndex(s =>
        String(s.nombre || "").trim().toLowerCase() === nombre.toLowerCase()
      );

    if (existenteIndex >= 0) {
      serviciosFrecuentes[existenteIndex] = servicio;
      mostrarNotificacion("Servicio frecuente actualizado", "success");
    } else {
      serviciosFrecuentes.push(servicio);
      mostrarNotificacion("Servicio frecuente guardado", "success");
    }
  }

  guardarDatos();

  limpiarFormularioServicioFrecuente();

  renderServiciosFrecuentesModal();

  renderServicios();
}

function renderServiciosFrecuentesModal() {

  const lista =
    document.getElementById("serviciosFrecuentesLista");

  if (!lista) return;

  if (!serviciosFrecuentes || serviciosFrecuentes.length === 0) {
    lista.innerHTML = `
      <div class="servicios-frecuentes-empty">
        Todavía no tenés servicios frecuentes guardados.
      </div>
    `;
    return;
  }

  lista.innerHTML = "";

  serviciosFrecuentes.forEach((s, i) => {
    lista.innerHTML += `
      <div class="servicio-frecuente-row">

        <div class="servicio-frecuente-info">
          <strong>${htmlSeguro(s.nombre)}</strong>
          <span>
            ${
              s.incluirPrecio && Number(s.precio) > 0
                ? "$" + Number(s.precio).toLocaleString("es-AR") + " sugerido"
                : "Sin precio sugerido"
            }
          </span>
        </div>

        <div class="acciones-inline">
          <button
            class="btn-editar"
            onclick="editarServicioFrecuente(${i})"
            title="Editar servicio"
          >
            Editar
          </button>

          <button
            class="btn-cruz"
            onclick="eliminarServicioFrecuente(${i})"
            title="Eliminar servicio"
          >
            &times;
          </button>
        </div>

      </div>
    `;
  });
}

function editarServicioFrecuente(i) {

  const servicio =
    serviciosFrecuentes[i];

  if (!servicio) return;

  servicioFrecuenteEditandoIndex = i;

  document.getElementById("servicioFrecuenteNombre").value =
    servicio.nombre || "";

  document.getElementById("servicioFrecuentePrecio").value =
    servicio.precio && Number(servicio.precio) > 0
      ? Number(servicio.precio).toLocaleString("es-AR")
      : "";

  document.getElementById("servicioFrecuenteIncluirPrecio").checked =
    Boolean(servicio.incluirPrecio);

  const boton =
    document.querySelector("#overlayServiciosFrecuentes .btn-editar-guardar");

  if (boton) {
    boton.innerText = "Guardar cambios";
  }
}

function eliminarServicioFrecuente(i) {

  const servicio =
    serviciosFrecuentes[i];

  if (!servicio) return;

  if (!confirmarAccion(`¿Eliminar el servicio frecuente "${servicio.nombre}"?`)) {
    return;
  }

  serviciosFrecuentes.splice(i, 1);

  guardarDatos();

  renderServiciosFrecuentesModal();

  renderServicios();

  mostrarNotificacion("Servicio frecuente eliminado", "success");
}

function guardarServiciosFrecuentesDesdeOrden(serviciosDOM) {

  serviciosDOM.forEach(servicioDOM => {

    const descInput =
      servicioDOM.querySelector(".servicio-desc");

    const costoInput =
      servicioDOM.querySelector(".servicio-costo");

    const guardarCheck =
      servicioDOM.querySelector(".servicio-guardar-frecuente");

    const incluirPrecioCheck =
      servicioDOM.querySelector(".servicio-incluir-precio");

    if (!descInput || !costoInput || !guardarCheck || !incluirPrecioCheck) {
      return;
    }

    const nombre =
      descInput.value.trim();

    const precio =
      obtenerNumeroDesdeInputMoneda(costoInput.value);

    const guardar =
      guardarCheck.checked;

    const incluirPrecio =
      incluirPrecioCheck.checked;

    if (!guardar || !nombre) return;

    const nuevoServicio = {
      nombre,
      precio: incluirPrecio ? precio : 0,
      incluirPrecio: incluirPrecio && precio > 0
    };

    const existenteIndex =
      serviciosFrecuentes.findIndex(s =>
        String(s.nombre || "").trim().toLowerCase() === nombre.toLowerCase()
      );

    if (existenteIndex >= 0) {
      serviciosFrecuentes[existenteIndex] = {
        ...serviciosFrecuentes[existenteIndex],
        ...nuevoServicio
      };
    } else {
      serviciosFrecuentes.push(nuevoServicio);
    }
  });
}
// ================= ÓRDENES =================

function agregarOrden() {

  const cliente =
    document.getElementById("ordenCliente").value.trim();

  const estado =
    document.getElementById("ordenEstado")?.value || "pendiente";

  const observaciones =
    document.getElementById("ordenObservaciones")?.value.trim() || "";

  const serviciosDOM =
    document.querySelectorAll("#serviciosContainer .servicio-item");

  let servicios = [];

  let total = 0;

  serviciosDOM.forEach(servicio => {

    const descripcion =
      servicio.querySelector(".servicio-desc").value.trim();

    const costoInput =
      servicio.querySelector(".servicio-costo")
        .value
        .replace(/\./g, "");

    const costo = Number(costoInput);

    if (descripcion && costo > 0) {

      servicios.push({
        descripcion,
        costo
      });

      total += costo;
    }
  });

  if (!cliente || servicios.length === 0) {
    mostrarNotificacion("Completá cliente, servicio y costo correctamente", "warning");
    return;
  }

  const datosPago =
    obtenerDatosPagoFormulario(total);

  if (!datosPago) {
    return;
  }

  const clienteGuardadoCorrectamente =
  guardarClienteSiNoExiste(cliente);

if (!clienteGuardadoCorrectamente) {
  return;
}

  guardarServiciosFrecuentesDesdeOrden(serviciosDOM);

  ordenes.push({
    numeroOrden: obtenerSiguienteNumeroOrden(),
    cliente,
    servicios,
    costo: total,
    estado,
    estadoPago: datosPago.estadoPago,
    metodoPago: datosPago.metodoPago,
    montoPagado: datosPago.montoPagado,
    pendientePago: datosPago.pendientePago,
    observaciones,
    fecha: new Date().toISOString()
  });

  guardarDatos();

  cantidadServicios = 1;

  renderTodo();

  renderServicios([
    {
      descripcion: "",
      costoTexto: "",
      guardarFrecuente: false,
      incluirPrecio: false
    }
  ]);

  const clienteInput =
    document.getElementById("ordenCliente");

  const estadoPagoInput =
    document.getElementById("ordenEstadoPago");

  const metodoPagoInput =
    document.getElementById("ordenMetodoPago");

  const montoPagadoInput =
    document.getElementById("ordenMontoPagado");

  const observacionesInput =
    document.getElementById("ordenObservaciones");

  const estadoInput =
    document.getElementById("ordenEstado");

  if (clienteInput) {
    clienteInput.value = "";
  }

  const telefonoNuevoInput =
  document.getElementById("ordenClienteTelefonoNuevo");

const clienteNuevoBox =
  document.getElementById("clienteNuevoOrdenBox");

if (telefonoNuevoInput) {
  telefonoNuevoInput.value = "";
}

if (clienteNuevoBox) {
  clienteNuevoBox.style.display = "none";
}

  if (estadoPagoInput) {
    estadoPagoInput.value = "no_pagado";
  }

  if (metodoPagoInput) {
    metodoPagoInput.value = "sin_especificar";
  }

  if (montoPagadoInput) {
    montoPagadoInput.value = "";
  }

  if (observacionesInput) {
    observacionesInput.value = "";
  }

  if (estadoInput) {
    estadoInput.value = "pendiente";
  }

  actualizarCamposPagoOrden();

  cerrarSelectoresServiciosFrecuentes();

  mostrarNotificacion("Orden agregada correctamente", "success");
}

function eliminarOrden(i) {

  if (!confirmarAccion("¿Eliminar esta orden?")) {
    return;
  }

  ordenes.splice(i, 1);

  guardarDatos();

  renderTodo();

  refrescarModalesAbiertos();

  mostrarNotificacion("Orden eliminada correctamente", "success");
}

function cambiarEstado(i, estado) {

  if (!ordenes[i]) return;

  ordenes[i].estado = estado;

  guardarDatos();

  renderTodo();

  refrescarModalesAbiertos();

  mostrarNotificacion("Estado de la orden actualizado", "success");
}

function terminarOrdenRapido(i) {

  if (!ordenes[i]) return;

  ordenes[i].estado = "terminado";

  guardarDatos();

  renderTodo();

  refrescarModalesAbiertos();

  mostrarNotificacion("Orden marcada como terminada", "success");
}

function cancelarOrden(i) {

  if (!ordenes[i]) return;

  ordenes[i].estado = "cancelado";

  guardarDatos();

  renderTodo();

  refrescarModalesAbiertos();

  mostrarNotificacion("Orden cancelada y guardada en historial", "info");
}

function marcarOrdenPagada(i) {

  const orden =
    ordenes[i];

  if (!orden) return;

  orden.estadoPago = "pagado";
  orden.montoPagado = Number(orden.costo) || 0;
  orden.pendientePago = 0;

  if (!orden.metodoPago || orden.metodoPago === "sin_especificar") {
    orden.metodoPago = "sin_especificar";
  }

  guardarDatos();

  renderTodo();

  refrescarModalesAbiertos();

  mostrarNotificacion("Orden marcada como pagada", "success");
}

function duplicarOrden(i) {

  const orden =
    ordenes[i];

  if (!orden) return;

  const copia = {
    ...orden,
    numeroOrden: obtenerSiguienteNumeroOrden(),
    estado: "pendiente",
    estadoPago: "no_pagado",
    metodoPago: "sin_especificar",
    montoPagado: 0,
    pendientePago: Number(orden.costo) || 0,
    fecha: new Date().toISOString(),
    observaciones: orden.observaciones || "",
    servicios: obtenerServiciosCompatibles(orden).map(s => ({
      descripcion: s.descripcion,
      costo: Number(s.costo) || 0
    }))
  };

  ordenes.push(copia);

  guardarDatos();

  renderTodo();

  refrescarModalesAbiertos();

  mostrarNotificacion("Orden duplicada como pendiente", "success");
}

function copiarResumenOrden(i) {

  const orden =
    ordenes[i];

  if (!orden) return;

  const servicios =
    obtenerServiciosCompatibles(orden)
      .map(s => `- ${s.descripcion}: $${Number(s.costo || 0).toLocaleString("es-AR")}`)
      .join("\n");

  const pagado =
    orden.estado === "cancelado" ? 0 : calcularPagadoSeguro(orden);

  const pendiente =
    orden.estado === "cancelado" ? 0 : calcularPendienteSeguro(orden);

  const texto = `Resumen de orden ${obtenerNumeroOrdenTextoSeguro(orden)}
Cliente: ${orden.cliente}
Estado: ${orden.estado}
Pago: ${obtenerTextoPagoSeguro(orden.estadoPago)}
${orden.metodoPago && orden.metodoPago !== "sin_especificar" ? `Método: ${obtenerTextoMetodoPagoSeguro(orden.metodoPago)}\n` : ""}

Servicios:
${servicios}

Total: $${Number(orden.costo || 0).toLocaleString("es-AR")}
Cobrado: $${pagado.toLocaleString("es-AR")}
Resta: $${pendiente.toLocaleString("es-AR")}`;

  if (navigator.clipboard) {
    navigator.clipboard.writeText(texto)
      .then(() => mostrarNotificacion("Resumen copiado para WhatsApp", "success"))
      .catch(() => copiarTextoFallback(texto));

    return;
  }

  copiarTextoFallback(texto);
}

function copiarTextoFallback(texto) {
  const area =
    document.createElement("textarea");

  area.value = texto;
  document.body.appendChild(area);
  area.select();

  try {
    document.execCommand("copy");
    mostrarNotificacion("Resumen copiado", "success");
  } catch (e) {
    mostrarNotificacion("No se pudo copiar el resumen", "error");
  }

  document.body.removeChild(area);
}

// ================= EDICIÓN CLIENTES =================

let clienteEditandoIndex = null;
let clienteEditandoNombreOriginal = "";

function asegurarModalEdicionCliente() {

  if (document.getElementById("overlayEditarCliente")) return;

  document.body.insertAdjacentHTML("beforeend", `
    <div id="overlayEditarCliente" class="modal-overlay">
      <div class="modal-content modal-edicion">
        <button class="modal-close" onclick="cerrarModalEditarCliente()">&times;</button>

        <h2>Editar cliente</h2>

        <p class="section-subtitle">
          Modificá los datos del cliente. Si cambiás el nombre, también se actualizan sus órdenes anteriores.
        </p>

        <label class="edit-label">Nombre</label>
        <input id="editarClienteNombre" placeholder="Nombre del cliente">

        <label class="edit-label">Teléfono</label>
        <input id="editarClienteTelefono" placeholder="Teléfono">

        <div class="edit-actions">
          <button class="btn-editar-guardar" onclick="guardarEdicionCliente()">
            Guardar cambios
          </button>

          <button class="btn-editar-cancelar" onclick="cerrarModalEditarCliente()">
            Cancelar
          </button>
        </div>
      </div>
    </div>
  `);
}

function abrirEditarCliente(i) {

  asegurarModalEdicionCliente();

  const cliente = clientes[i];

  if (!cliente) return;

  clienteEditandoIndex = i;
  clienteEditandoNombreOriginal = cliente.nombre;

  document.getElementById("editarClienteNombre").value = cliente.nombre || "";
  document.getElementById("editarClienteTelefono").value = cliente.telefono || "";

  document.getElementById("overlayEditarCliente").style.display = "flex";
}

function guardarEdicionCliente() {

  if (clienteEditandoIndex === null) return;

  const nombreNuevo =
    document.getElementById("editarClienteNombre").value.trim();

  const telefonoNuevo =
    document.getElementById("editarClienteTelefono").value.trim();

  if (!nombreNuevo) {
    mostrarNotificacion("El nombre no puede estar vacío", "warning");
    return;
  }

  clientes[clienteEditandoIndex] = {
    nombre: nombreNuevo,
    telefono: telefonoNuevo
  };

  if (clienteEditandoNombreOriginal !== nombreNuevo) {

    ordenes.forEach(o => {

      if (o.cliente === clienteEditandoNombreOriginal) {
        o.cliente = nombreNuevo;
      }
    });
  }

  guardarDatos();

  cerrarModalEditarCliente();

  renderTodo();

  refrescarModalesAbiertos();

  mostrarNotificacion("Cliente actualizado correctamente", "success");
}

function cerrarModalEditarCliente() {

  const modal = document.getElementById("overlayEditarCliente");

  if (modal) {
    modal.style.display = "none";
  }

  clienteEditandoIndex = null;
  clienteEditandoNombreOriginal = "";
}
// ================= EDICIÓN ÓRDENES =================

let ordenEditandoIndex = null;

function asegurarModalEdicionOrden() {

  if (document.getElementById("overlayEditarOrden")) return;

  document.body.insertAdjacentHTML("beforeend", `
    <div id="overlayEditarOrden" class="modal-overlay">
      <div class="modal-content modal-edicion modal-edicion-orden">
        <button class="modal-close" onclick="cerrarModalEditarOrden()">&times;</button>

        <h2>Editar orden</h2>

        <p class="section-subtitle">
          Modificá cliente, estado, servicios, pagos y observaciones.
        </p>

        <label class="edit-label">Cliente</label>
        <select id="editarOrdenCliente"></select>

        <div class="orden-extra-grid">
          <div>
            <label class="edit-label">Estado de la orden</label>
            <select id="editarOrdenEstado">
              <option value="pendiente">Pendiente</option>
              <option value="terminado">Terminado</option>
              <option value="cancelado">Cancelado</option>
            </select>
          </div>

          <div>
            <label class="edit-label">Estado de pago</label>
            <select id="editarOrdenEstadoPago" onchange="actualizarCamposPagoEdicionOrden()">
              <option value="no_pagado">No pagado</option>
              <option value="parcial">Pago parcial</option>
              <option value="pagado">Pagado</option>
            </select>
          </div>
        </div>

        <div id="editarOrdenPagoParcialBox" class="pago-parcial-box" style="display:none;">
          <label class="edit-label">Monto pagado</label>

          <input
            id="editarOrdenMontoPagado"
            type="text"
            placeholder="Ej: 30000"
            oninput="formatearInputMoneda(this); actualizarResumenPagoEdicionOrden();"
          >

          <div id="editarOrdenResumenPago" class="orden-resumen-pago">
            Resta a pagar: $0
          </div>
        </div>

        <div id="editarOrdenMetodoPagoBox" class="metodo-pago-box" style="display:none;">
          <label class="edit-label">Método de pago</label>

          <select id="editarOrdenMetodoPago">
            <option value="sin_especificar">Sin especificar</option>
            <option value="efectivo">Efectivo</option>
            <option value="transferencia">Transferencia</option>
            <option value="mercado_pago">Mercado Pago</option>
            <option value="tarjeta">Tarjeta</option>
            <option value="otro">Otro</option>
          </select>
        </div>

        <label class="edit-label">Observaciones</label>
        <textarea
          id="editarOrdenObservaciones"
          class="orden-observaciones-input"
          placeholder="Opcional: detalles, condiciones, aclaraciones o recordatorios..."
        ></textarea>

        <div class="edit-section-title">
          Servicios
        </div>

        <div id="editarOrdenServicios"></div>

        <button class="btn-editar-secundario" onclick="agregarServicioEdicionOrden()">
          + Agregar servicio
        </button>

        <div class="edit-total-box">
          Total: $<span id="editarOrdenTotal">0</span>
        </div>

        <div class="edit-actions">

          <button class="btn-editar-guardar" onclick="guardarEdicionOrden()">
            Guardar cambios
          </button>

          <button class="btn-editar-secundario" onclick="duplicarOrdenDesdeEdicion()">
            Duplicar
          </button>

          <button class="btn-editar-secundario" onclick="copiarResumenDesdeEdicion()">
            Copiar resumen
          </button>

          <button class="btn-editar-cancelar" onclick="cerrarModalEditarOrden()">
            Cancelar
          </button>

        </div>
      </div>
    </div>
  `);
}

function abrirEditarOrden(i) {

  asegurarModalEdicionOrden();

  const orden = ordenes[i];

  if (!orden) return;

  ordenEditandoIndex = i;

  const selectCliente =
    document.getElementById("editarOrdenCliente");

  selectCliente.innerHTML = "";

  let existeCliente = false;

  clientes.forEach(c => {

    if (c.nombre === orden.cliente) {
      existeCliente = true;
    }

    selectCliente.innerHTML += `
      <option value="${htmlSeguro(c.nombre)}">
        ${htmlSeguro(c.nombre)}
      </option>
    `;
  });

  if (!existeCliente && orden.cliente) {
    selectCliente.innerHTML += `
      <option value="${htmlSeguro(orden.cliente)}">
        ${htmlSeguro(orden.cliente)}
      </option>
    `;
  }

  selectCliente.value = orden.cliente;

  document.getElementById("editarOrdenEstado").value =
    orden.estado || "pendiente";

  document.getElementById("editarOrdenEstadoPago").value =
    orden.estadoPago || "no_pagado";

  document.getElementById("editarOrdenMontoPagado").value =
    orden.montoPagado && Number(orden.montoPagado) > 0
      ? Number(orden.montoPagado).toLocaleString("es-AR")
      : "";

  document.getElementById("editarOrdenMetodoPago").value =
    orden.metodoPago || "sin_especificar";

  document.getElementById("editarOrdenObservaciones").value =
    orden.observaciones || "";

  renderServiciosEdicionOrden(obtenerServiciosOrdenParaEdicion(orden));

  actualizarCamposPagoEdicionOrden();

  document.getElementById("overlayEditarOrden").style.display = "flex";
}

function obtenerServiciosOrdenParaEdicion(orden) {

  const servicios = orden.servicios || [
    {
      descripcion: orden.descripcion,
      costo: orden.costo
    }
  ];

  return servicios.map(s => ({
    descripcion: s.descripcion || "",
    costo: Number(s.costo) || 0
  }));
}

function renderServiciosEdicionOrden(servicios) {

  const container =
    document.getElementById("editarOrdenServicios");

  container.innerHTML = "";

  servicios.forEach((servicio, i) => {

    container.innerHTML += `
      <div class="servicio-item servicio-edit-item">

        <div class="servicio-edit-header">
          <div class="servicio-titulo">
            Servicio ${i + 1}
          </div>

          ${
            servicios.length > 1
              ? `
                <button
                  class="btn-cruz"
                  title="Eliminar servicio"
                  onclick="eliminarServicioEdicionOrden(${i})"
                >
                  &times;
                </button>
              `
              : ""
          }
        </div>

        <input
          class="editar-servicio-desc"
          placeholder="Servicio"
          value="${htmlSeguro(servicio.descripcion)}"
          oninput="actualizarTotalEdicionOrden()"
        >

        <input
          class="editar-servicio-costo"
          type="text"
          placeholder="Costo"
          value="${servicio.costo ? servicio.costo.toLocaleString("es-AR") : ""}"
          oninput="formatearInputMoneda(this); actualizarTotalEdicionOrden();"
        >

      </div>
    `;
  });

  actualizarTotalEdicionOrden();
}

function obtenerServiciosDesdeModalEdicion() {

  const items =
    document.querySelectorAll("#editarOrdenServicios .servicio-edit-item");

  let servicios = [];

  items.forEach(item => {

    const descripcion =
      item.querySelector(".editar-servicio-desc").value.trim();

    const costoTexto =
      item.querySelector(".editar-servicio-costo")
        .value
        .replace(/\./g, "");

    const costo = Number(costoTexto);

    if (descripcion && costo > 0) {
      servicios.push({
        descripcion,
        costo
      });
    }
  });

  return servicios;
}

function agregarServicioEdicionOrden() {

  const servicios =
    obtenerServiciosDesdeModalEdicion();

  servicios.push({
    descripcion: "",
    costo: 0
  });

  renderServiciosEdicionOrden(servicios);
}

function eliminarServicioEdicionOrden(i) {

  const servicios =
    obtenerServiciosDesdeModalEdicion();

  if (servicios.length <= 1) return;

  servicios.splice(i, 1);

  renderServiciosEdicionOrden(servicios);
}

function actualizarTotalEdicionOrden() {

  const servicios =
    obtenerServiciosDesdeModalEdicion();

  const total =
    servicios.reduce((acc, s) => acc + s.costo, 0);

  const totalSpan =
    document.getElementById("editarOrdenTotal");

  if (totalSpan) {
    totalSpan.innerText =
      total.toLocaleString("es-AR");
  }

  actualizarResumenPagoEdicionOrden();
}

function actualizarCamposPagoEdicionOrden() {

  const estadoPago =
    document.getElementById("editarOrdenEstadoPago")?.value || "no_pagado";

  const boxParcial =
    document.getElementById("editarOrdenPagoParcialBox");

  const boxMetodo =
    document.getElementById("editarOrdenMetodoPagoBox");

  const monto =
    document.getElementById("editarOrdenMontoPagado");

  const metodo =
    document.getElementById("editarOrdenMetodoPago");

  if (boxParcial) {
    boxParcial.style.display =
      estadoPago === "parcial" ? "block" : "none";
  }

  if (boxMetodo) {
    boxMetodo.style.display =
      estadoPago === "parcial" || estadoPago === "pagado"
        ? "block"
        : "none";
  }

  if (estadoPago !== "parcial" && monto) {
    monto.value = "";
  }

  if (estadoPago === "no_pagado" && metodo) {
    metodo.value = "sin_especificar";
  }

  actualizarResumenPagoEdicionOrden();
}

function actualizarResumenPagoEdicionOrden() {

  const resumen =
    document.getElementById("editarOrdenResumenPago");

  if (!resumen) return;

  const servicios =
    obtenerServiciosDesdeModalEdicion();

  const total =
    servicios.reduce((acc, s) => acc + s.costo, 0);

  const estadoPago =
    document.getElementById("editarOrdenEstadoPago")?.value || "no_pagado";

  let pagado = 0;

  if (estadoPago === "pagado") {
    pagado = total;
  }

  if (estadoPago === "parcial") {
    pagado = obtenerNumeroDesdeInputMoneda(
      document.getElementById("editarOrdenMontoPagado")?.value || ""
    );
  }

  const restante =
    Math.max(total - pagado, 0);

  resumen.innerText =
    `Resta a pagar: $${restante.toLocaleString("es-AR")}`;
}

function obtenerDatosPagoEdicion(total) {

  const estadoPago =
    document.getElementById("editarOrdenEstadoPago")?.value || "no_pagado";

  const metodoPago =
    document.getElementById("editarOrdenMetodoPago")?.value || "sin_especificar";

  let montoPagado = 0;

  if (estadoPago === "pagado") {
    montoPagado = total;
  }

  if (estadoPago === "parcial") {

    montoPagado =
      obtenerNumeroDesdeInputMoneda(
        document.getElementById("editarOrdenMontoPagado")?.value || ""
      );

    if (montoPagado <= 0) {
      mostrarNotificacion("Ingresá el monto pagado para registrar un pago parcial", "warning");
      return null;
    }

    if (montoPagado > total) {
      mostrarNotificacion("El monto pagado no puede superar el total de la orden", "warning");
      return null;
    }
  }

  return {
    estadoPago,
    metodoPago: estadoPago === "no_pagado" ? "sin_especificar" : metodoPago,
    montoPagado,
    pendientePago: Math.max(total - montoPagado, 0)
  };
}

function guardarEdicionOrden() {

  if (ordenEditandoIndex === null) return;

  const cliente =
    document.getElementById("editarOrdenCliente").value;

  const estado =
    document.getElementById("editarOrdenEstado").value;

  const observaciones =
    document.getElementById("editarOrdenObservaciones")?.value.trim() || "";

  const servicios =
    obtenerServiciosDesdeModalEdicion();

  if (!cliente || servicios.length === 0) {
    mostrarNotificacion("La orden debe tener cliente y al menos un servicio válido", "warning");
    return;
  }

  const total =
    servicios.reduce((acc, s) => acc + s.costo, 0);

  const datosPago =
    obtenerDatosPagoEdicion(total);

  if (!datosPago) {
    return;
  }

  ordenes[ordenEditandoIndex] = {
    ...ordenes[ordenEditandoIndex],
    numeroOrden: ordenes[ordenEditandoIndex].numeroOrden || obtenerSiguienteNumeroOrden(),
    cliente,
    estado,
    servicios,
    costo: total,
    estadoPago: datosPago.estadoPago,
    metodoPago: datosPago.metodoPago,
    montoPagado: datosPago.montoPagado,
    pendientePago: datosPago.pendientePago,
    observaciones
  };

  guardarDatos();

  cerrarModalEditarOrden();

  renderTodo();

  refrescarModalesAbiertos();

  mostrarNotificacion("Orden actualizada correctamente", "success");
}

function duplicarOrdenDesdeEdicion() {
  if (ordenEditandoIndex === null) return;

  duplicarOrden(ordenEditandoIndex);

  cerrarModalEditarOrden();
}

function copiarResumenDesdeEdicion() {
  if (ordenEditandoIndex === null) return;

  copiarResumenOrden(ordenEditandoIndex);
}

function cerrarModalEditarOrden() {

  const modal =
    document.getElementById("overlayEditarOrden");

  if (modal) {
    modal.style.display = "none";
  }

  ordenEditandoIndex = null;
}
// ================= REFRESCAR MODALES =================

function refrescarModalesAbiertos() {

  const overlayClientes =
    document.getElementById("overlayClientes");

  const overlayResumen =
    document.getElementById("overlayResumen");

  const overlayGestion =
    document.getElementById("overlayGestion");

  const overlayClienteOrdenes =
    document.getElementById("overlayClienteOrdenes");

  const overlayServicios =
    document.getElementById("overlayServiciosFrecuentes");

  if (
    overlayClientes &&
    overlayClientes.style.display === "flex" &&
    typeof renderClientesCompletosModal === "function"
  ) {
    renderClientesCompletosModal();
  }

  if (
    overlayResumen &&
    overlayResumen.style.display === "flex" &&
    typeof renderResumenCompletoModal === "function"
  ) {
    renderResumenCompletoModal();
  }

  if (
    overlayGestion &&
    overlayGestion.style.display === "flex" &&
    typeof renderGestionCompletaModal === "function"
  ) {
    renderGestionCompletaModal();
  }

  if (
    overlayClienteOrdenes &&
    overlayClienteOrdenes.style.display === "flex" &&
    typeof renderOrdenesClienteModal === "function"
  ) {
    renderOrdenesClienteModal();
  }

  if (
    overlayServicios &&
    overlayServicios.style.display === "flex" &&
    typeof renderServiciosFrecuentesModal === "function"
  ) {
    renderServiciosFrecuentesModal();
  }
}

// ================= CONFIGURACIÓN DEL NEGOCIO =================

function toggleMenuUsuario() {
  const menu =
    document.getElementById("menuUsuarioDropdown");

  if (!menu) return;

  menu.classList.toggle("menu-abierto");
}

document.addEventListener("click", function(e) {
  const menu =
    document.getElementById("menuUsuarioDropdown");

  const boton =
    document.getElementById("menuUsuarioBtn");

  if (!menu || !boton) return;

  if (
    !menu.contains(e.target) &&
    !boton.contains(e.target)
  ) {
    menu.classList.remove("menu-abierto");
  }
});

function cerrarMenuUsuario() {
  const menu =
    document.getElementById("menuUsuarioDropdown");

  if (menu) {
    menu.classList.remove("menu-abierto");
  }
}

function abrirConfiguracionNegocio() {

  cerrarMenuUsuario();

  if (window.modoInvitado) {
    mostrarNotificacion("En modo invitado no se guardan datos reales. Creá una cuenta para configurar tu negocio.", "info");
    return;
  }

  const info =
    window.currentUserInfo || {};

  const nombre =
    document.getElementById("configNombre");

  const negocio =
    document.getElementById("configNegocio");

  const telefono =
    document.getElementById("configTelefono");

  const direccion =
    document.getElementById("configDireccion");

  const email =
    document.getElementById("configEmail");

  if (nombre) nombre.value = info.nombre || "";
  if (negocio) negocio.value = info.negocio || "";
  if (telefono) telefono.value = info.telefono || "";
  if (direccion) direccion.value = info.direccion || "";
  if (email) email.value = info.email || currentUser?.email || "";

  const modal =
    document.getElementById("overlayConfiguracionNegocio");

  if (modal) {
    modal.style.display = "flex";
  }
}

function cerrarConfiguracionNegocio() {
  const modal =
    document.getElementById("overlayConfiguracionNegocio");

  if (modal) {
    modal.style.display = "none";
  }
}

async function guardarConfiguracionNegocio() {

  if (window.modoInvitado) {
    mostrarNotificacion("En modo invitado no se pueden guardar datos de negocio.", "warning");
    return;
  }

  if (!currentUser) {
    mostrarNotificacion("No hay una sesión activa", "error");
    return;
  }

  const nombre =
    document.getElementById("configNombre").value.trim();

  const negocio =
    document.getElementById("configNegocio").value.trim();

  const telefono =
    document.getElementById("configTelefono").value.trim();

  const direccion =
    document.getElementById("configDireccion").value.trim();

  const email =
    document.getElementById("configEmail").value.trim();

  if (!nombre || !negocio || !telefono || !direccion || !email) {
    mostrarNotificacion("Completá todos los datos para guardar", "warning");
    return;
  }

  const infoActual =
    window.currentUserInfo || {};

  const infoNueva = {
    ...infoActual,
    nombre,
    negocio,
    telefono,
    direccion,
    email,
    perfilCompleto: true,
    actualizadoEn: new Date().toISOString()
  };

  await db.collection("usuarios")
    .doc(currentUser.uid)
    .set({
      info: infoNueva
    }, { merge: true });

  window.currentUserInfo = infoNueva;

  if (typeof actualizarHeaderUsuario === "function") {
    actualizarHeaderUsuario(infoNueva, currentUser);
  }

  cerrarConfiguracionNegocio();

  mostrarNotificacion("Datos del negocio actualizados correctamente", "success");
}

// ================= BUSCADOR GLOBAL =================

let busquedaGlobal = "";

function actualizarBusquedaGlobal(valor) {
  busquedaGlobal = valor;
  renderBusquedaGlobal();
}

function limpiarBusquedaGlobal() {
  busquedaGlobal = "";

  const input =
    document.getElementById("buscadorGlobal");

  if (input) {
    input.value = "";
  }

  renderBusquedaGlobal();
}

function textoOrdenParaBusqueda(orden) {

  const servicios =
    obtenerServiciosCompatibles(orden)
      .map(s => s.descripcion)
      .join(" ");

  return normalizarTextoSeguro(`
    ${orden.cliente || ""}
    ${obtenerNumeroOrdenTextoSeguro(orden)}
    ${servicios}
    ${orden.estado || ""}
    ${obtenerTextoPagoSeguro(orden.estadoPago)}
    ${obtenerTextoMetodoPagoSeguro(orden.metodoPago)}
    ${orden.costo || ""}
    ${orden.montoPagado || ""}
    ${orden.pendientePago || ""}
    ${orden.observaciones || ""}
    ${formatearFechaSeguro(orden.fecha)}
  `);
}

function obtenerResultadosBusquedaGlobal() {

  const busqueda =
    normalizarTextoSeguro(busquedaGlobal);

  if (!busqueda) return [];

  let resultados = [];

  clientes.forEach((cliente, i) => {

    const textoCliente =
      normalizarTextoSeguro(`
        ${cliente.nombre || ""}
        ${cliente.telefono || ""}
      `);

    if (textoCliente.includes(busqueda)) {
      resultados.push({
        tipo: "cliente",
        idx: i,
        titulo: cliente.nombre,
        subtitulo: cliente.telefono || "Sin teléfono registrado"
      });
    }
  });

  ordenes.forEach((orden, i) => {

    const textoOrden =
      textoOrdenParaBusqueda(orden);

    if (textoOrden.includes(busqueda)) {
      resultados.push({
        tipo: "orden",
        idx: i,
        titulo: `${obtenerNumeroOrdenTextoSeguro(orden)} · ${orden.cliente}`,
        subtitulo: `${obtenerServiciosCompatibles(orden).map(s => s.descripcion).join(", ")} · $${Number(orden.costo || 0).toLocaleString("es-AR")}`,
        orden
      });
    }
  });

  return resultados.slice(0, 12);
}

function renderBusquedaGlobal() {

  const contenedor =
    document.getElementById("resultadosBusquedaGlobal");

  if (!contenedor) return;

  const resultados =
    obtenerResultadosBusquedaGlobal();

  if (!busquedaGlobal.trim()) {
    contenedor.innerHTML = "";
    return;
  }

  if (resultados.length === 0) {
    contenedor.innerHTML = `
      <div class="global-search-empty">
        No se encontraron resultados para esa búsqueda.
      </div>
    `;
    return;
  }

  contenedor.innerHTML = "";

  resultados.forEach(resultado => {

    if (resultado.tipo === "cliente") {

      contenedor.innerHTML += `
        <div class="global-result-item">

          <div class="global-result-main">
            <span class="global-result-type">Cliente</span>
            <strong>${htmlSeguro(resultado.titulo)}</strong>
            <small>${htmlSeguro(resultado.subtitulo)}</small>
          </div>

          <button
            class="global-result-btn"
            onclick='verOrdenesCliente(${JSON.stringify(resultado.titulo)})'
          >
            Ver órdenes
          </button>

        </div>
      `;

      return;
    }

    const orden =
      resultado.orden;

    const pagado =
      calcularPagadoSeguro(orden);

    const pendiente =
      calcularPendienteSeguro(orden);

    contenedor.innerHTML += `
      <div class="global-result-item">

        <div class="global-result-main">
          <span class="global-result-type">Orden</span>
          <strong>${htmlSeguro(resultado.titulo)}</strong>

          <small>
            ${htmlSeguro(resultado.subtitulo)}
          </small>

          <div class="global-result-badges">
            <span class="estado-badge estado-${orden.estado}">
              ${htmlSeguro(String(orden.estado || "").toUpperCase())}
            </span>

            <span class="pago-badge pago-${orden.estadoPago || "no_pagado"}">
              ${htmlSeguro(obtenerTextoPagoSeguro(orden.estadoPago))}
            </span>

            ${
              orden.metodoPago && orden.metodoPago !== "sin_especificar"
                ? `
                  <span class="metodo-pago-badge">
                    ${htmlSeguro(obtenerTextoMetodoPagoSeguro(orden.metodoPago))}
                  </span>
                `
                : ""
            }

            ${
              pendiente > 0
                ? `<span class="pago-restante">Resta: $${pendiente.toLocaleString("es-AR")}</span>`
                : `<span class="pago-restante pago-restante-ok">Cobrado: $${pagado.toLocaleString("es-AR")}</span>`
            }
          </div>
        </div>

        <div class="global-result-actions">
          <button
            class="global-result-btn"
            onclick="abrirEditarOrden(${resultado.idx})"
          >
            Editar
          </button>

          <button
            class="global-result-btn"
            onclick="copiarResumenOrden(${resultado.idx})"
          >
            Copiar
          </button>

          ${
            orden.estado !== "cancelado"
              ? `
                <button
                  class="global-result-btn"
                  onclick="generarPresupuesto(${resultado.idx})"
                >
                  Presupuesto
                </button>
              `
              : ""
          }
        </div>

      </div>
    `;
  });
}

// ================= ESTADÍSTICAS =================

function renderStats() {

  const mesActual =
    new Date().getMonth();

  const anioActual =
    new Date().getFullYear();

  const ordenesMesTerminadas =
    ordenes.filter(o => {

      const fecha =
        new Date(o.fecha);

      return (
        fecha.getMonth() === mesActual &&
        fecha.getFullYear() === anioActual &&
        o.estado === "terminado"
      );
    });

  const facturado =
    ordenesMesTerminadas.reduce((acc, o) => acc + Number(o.costo || 0), 0);

  const cobrado =
    ordenesMesTerminadas.reduce((acc, o) => acc + calcularPagadoSeguro(o), 0);

  const pendienteCobro =
    ordenesMesTerminadas.reduce((acc, o) => acc + calcularPendienteSeguro(o), 0);

  const statClientes =
    document.getElementById("statClientes");

  const statFacturadoMes =
    document.getElementById("statFacturadoMes");

  const statCobradoMes =
    document.getElementById("statCobradoMes");

  const statPendienteCobro =
    document.getElementById("statPendienteCobro");

  if (statClientes) {
    statClientes.innerText = clientes.length;
  }

  if (statFacturadoMes) {
    statFacturadoMes.innerText =
      "$" + facturado.toLocaleString("es-AR");
  }

  if (statCobradoMes) {
    statCobradoMes.innerText =
      "$" + cobrado.toLocaleString("es-AR");
  }

  if (statPendienteCobro) {
    statPendienteCobro.innerText =
      "$" + pendienteCobro.toLocaleString("es-AR");
  }
}
// ================= EXPORTAR DATOS =================

function abrirExportarDatos() {

  cerrarMenuUsuario();

  const modal =
    document.getElementById("overlayExportarDatos");

  if (modal) {
    modal.style.display = "flex";
  }
}

function cerrarExportarDatos() {

  const modal =
    document.getElementById("overlayExportarDatos");

  if (modal) {
    modal.style.display = "none";
  }
}

function convertirCSV(valor) {
  const texto =
    String(valor ?? "");

  return `"${texto.replaceAll('"', '""')}"`;
}

function descargarArchivo(nombreArchivo, contenido, tipo) {

  const blob =
    new Blob(
      [contenido],
      {
        type: tipo
      }
    );

  const url =
    URL.createObjectURL(blob);

  const link =
    document.createElement("a");

  link.href = url;
  link.download = nombreArchivo;

  document.body.appendChild(link);

  link.click();

  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

function descargarCSV(nombreArchivo, filas) {

  const contenido =
    filas.map(fila =>
      fila.map(convertirCSV).join(",")
    ).join("\n");

  descargarArchivo(
    nombreArchivo,
    "\ufeff" + contenido,
    "text/csv;charset=utf-8;"
  );
}

function exportarClientesCSV() {

  const filas = [
    [
      "Nombre",
      "Teléfono"
    ]
  ];

  clientes.forEach(c => {
    filas.push([
      c.nombre || "",
      c.telefono || ""
    ]);
  });

  descargarCSV("clientes-marset-gestiones.csv", filas);

  mostrarNotificacion("Clientes exportados correctamente", "success");
}

function exportarOrdenesCSV() {

  const filas = [
    [
      "Número de orden",
      "Fecha",
      "Cliente",
      "Estado de orden",
      "Estado de pago",
      "Método de pago",
      "Servicios",
      "Total",
      "Cobrado",
      "Resta",
      "Observaciones"
    ]
  ];

  ordenes.forEach(o => {

    const servicios =
      obtenerServiciosCompatibles(o)
        .map(s => `${s.descripcion} ($${Number(s.costo || 0).toLocaleString("es-AR")})`)
        .join(" | ");

    const total =
      o.estado === "cancelado" ? 0 : Number(o.costo || 0);

    const cobrado =
      o.estado === "cancelado" ? 0 : calcularPagadoSeguro(o);

    const resta =
      o.estado === "cancelado" ? 0 : calcularPendienteSeguro(o);

    filas.push([
      obtenerNumeroOrdenTextoSeguro(o),
      formatearFechaSeguro(o.fecha),
      o.cliente || "",
      o.estado || "",
      obtenerTextoPagoSeguro(o.estadoPago),
      obtenerTextoMetodoPagoSeguro(o.metodoPago),
      servicios,
      total,
      cobrado,
      resta,
      o.observaciones || ""
    ]);
  });

  descargarCSV("ordenes-marset-gestiones.csv", filas);

  mostrarNotificacion("Órdenes exportadas correctamente", "success");
}

function exportarResumenMensualCSV() {

  const mesActual =
    new Date().getMonth();

  const anioActual =
    new Date().getFullYear();

  const ordenesMes =
    ordenes.filter(o => {
      const fecha =
        new Date(o.fecha);

      return (
        fecha.getMonth() === mesActual &&
        fecha.getFullYear() === anioActual &&
        o.estado === "terminado"
      );
    });

  const totalFacturado =
    ordenesMes.reduce((acc, o) => acc + Number(o.costo || 0), 0);

  const totalCobrado =
    ordenesMes.reduce((acc, o) => acc + calcularPagadoSeguro(o), 0);

  const totalPendiente =
    ordenesMes.reduce((acc, o) => acc + calcularPendienteSeguro(o), 0);

  const filas = [
    [
      "Concepto",
      "Valor"
    ],
    [
      "Facturado este mes",
      totalFacturado
    ],
    [
      "Cobrado este mes",
      totalCobrado
    ],
    [
      "Pendiente de cobro",
      totalPendiente
    ],
    [],
    [
      "Número de orden",
      "Fecha",
      "Cliente",
      "Estado",
      "Pago",
      "Método de pago",
      "Total",
      "Cobrado",
      "Resta"
    ]
  ];

  ordenesMes.forEach(o => {
    filas.push([
      obtenerNumeroOrdenTextoSeguro(o),
      formatearFechaSeguro(o.fecha),
      o.cliente || "",
      o.estado || "",
      obtenerTextoPagoSeguro(o.estadoPago),
      obtenerTextoMetodoPagoSeguro(o.metodoPago),
      Number(o.costo || 0),
      calcularPagadoSeguro(o),
      calcularPendienteSeguro(o)
    ]);
  });

  descargarCSV("resumen-mensual-marset-gestiones.csv", filas);

  mostrarNotificacion("Resumen mensual exportado correctamente", "success");
}

function exportarRespaldoCompletoJSON() {

  const respaldo = {
    app: "Marset Gestiones",
    version: "beta",
    exportadoEn: new Date().toISOString(),
    modoInvitado: Boolean(window.modoInvitado),
    info: window.currentUserInfo || null,
    clientes,
    ordenes,
    serviciosFrecuentes
  };

  const contenido =
    JSON.stringify(respaldo, null, 2);

  descargarArchivo(
    "respaldo-completo-marset-gestiones.json",
    contenido,
    "application/json;charset=utf-8;"
  );

  mostrarNotificacion("Respaldo completo exportado correctamente", "success");
}

// ================= PRESUPUESTO PROFESIONAL =================

function generarPresupuesto(i) {

  const o = ordenes[i];

  if (!o) {
    mostrarNotificacion("No se encontró la orden", "error");
    return;
  }

  asegurarNumeroOrden(o);

  let negocio = "Marset Gestiones";
  let direccion = "Dirección del negocio";
  let telefono = "Teléfono del negocio";
  let responsable = "";

  if (window.currentUserInfo) {

    negocio =
      window.currentUserInfo.negocio || negocio;

    direccion =
      window.currentUserInfo.direccion || direccion;

    telefono =
      window.currentUserInfo.telefono || telefono;

    responsable =
      window.currentUserInfo.nombre || "";
  }

  const numeroOrden =
    formatearNumeroOrden(o.numeroOrden);

  const fecha =
    new Date(o.fecha).toLocaleDateString("es-AR");

  const servicios =
    obtenerServiciosCompatibles(o);

  const total =
    o.estado === "cancelado"
      ? 0
      : servicios.reduce((acc, s) => acc + Number(s.costo || 0), 0);

  const pagado =
    o.estado === "cancelado" ? 0 : calcularPagadoSeguro(o);

  const pendiente =
    o.estado === "cancelado" ? 0 : Math.max(total - pagado, 0);

  const estadoPagoTexto =
    o.estado === "cancelado"
      ? "Cancelado"
      : obtenerTextoPagoSeguro(o.estadoPago);

  const metodoPagoTexto =
    obtenerTextoMetodoPagoSeguro(o.metodoPago);

  const mostrarMetodoPago =
    o.metodoPago &&
    o.metodoPago !== "sin_especificar" &&
    o.estadoPago !== "no_pagado" &&
    o.estado !== "cancelado";

  const nombreArchivo =
    `Presupuesto-${numeroOrden}-${String(o.cliente || "Cliente").replace(/\s+/g, "-")}.pdf`;

  const baseHref =
    window.location.href.substring(0, window.location.href.lastIndexOf("/") + 1);

  let filas = "";

  servicios.forEach((servicio, index) => {

    const precioServicio =
      o.estado === "cancelado" ? 0 : Number(servicio.costo || 0);

    filas += `
      <tr>
        <td class="col-numero">${index + 1}</td>

        <td>
          <strong>${htmlSeguro(servicio.descripcion)}</strong>
        </td>

        <td class="text-right">
          $${precioServicio.toLocaleString("es-AR")}
        </td>

        <td class="text-center">
          1
        </td>

        <td class="text-right">
          $${precioServicio.toLocaleString("es-AR")}
        </td>
      </tr>
    `;
  });

  const inicialNegocio =
    htmlSeguro(String(negocio || "N").charAt(0).toUpperCase());

  const bloqueObservaciones =
    o.observaciones
      ? `
        <div class="nota nota-observaciones">
          <strong>Observaciones:</strong><br>
          ${htmlSeguro(o.observaciones)}
        </div>
      `
      : "";

  const ventana = window.open("", "_blank");

  if (!ventana) {
    mostrarNotificacion("El navegador bloqueó la ventana del presupuesto", "error");
    return;
  }

  ventana.document.write(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">

      <base href="${baseHref}">

      <title>Presupuesto ${numeroOrden}</title>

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

        .acciones-documento button:hover {
          opacity: .94;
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

          font-size: 28px;
          font-weight: 900;

          color: #111827;
        }

        .doc-meta .fecha {
          margin-top: 8px;

          color: #64748b;

          font-size: 13px;
        }

        .info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;

          margin-top: 26px;
        }

        .info-card {
          border: 1px solid #dbeafe;

          border-radius: 16px;

          padding: 18px;

          background: #f8fafc;
        }

        .info-card h3 {
          margin: 0 0 12px 0;

          color: #1e40af;

          font-size: 13px;
          text-transform: uppercase;
          letter-spacing: .8px;
        }

        .info-card p {
          margin: 6px 0;

          color: #334155;

          font-size: 14px;
          line-height: 1.45;
        }

        .tabla-wrap {
          margin-top: 28px;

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
          padding: 15px 14px;

          font-size: 12px;
          letter-spacing: .6px;
          text-transform: uppercase;

          text-align: left;
        }

        td {
          padding: 16px 14px;

          border-bottom: 1px solid #e5e7eb;

          color: #334155;

          font-size: 14px;
          vertical-align: top;
        }

        tbody tr:last-child td {
          border-bottom: none;
        }

        .col-numero {
          width: 52px;

          color: #64748b;

          font-weight: 800;
        }

        .text-right {
          text-align: right;
        }

        .text-center {
          text-align: center;
        }

        .totales {
          display: flex;
          justify-content: flex-end;

          margin-top: 24px;
        }

        .total-box {
          min-width: 340px;

          border-radius: 18px;

          background: linear-gradient(135deg, #eff6ff, #f8fafc);

          border: 1px solid #bfdbfe;

          padding: 22px;
        }

        .total-line {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;

          margin-bottom: 10px;
        }

        .total-line:last-child {
          margin-bottom: 0;
        }

        .total-line span:first-child {
          color: #1e3a8a;

          font-size: 14px;
          font-weight: 800;
        }

        .total-line span:last-child {
          color: #1e40af;

          font-size: 18px;
          font-weight: 900;
        }

        .total-line.total-final span:last-child {
          font-size: 28px;
          font-weight: 950;
        }

        .total-line.pendiente span:last-child {
          color: #dc2626;
        }

        .total-line.pagado span:last-child {
          color: #16a34a;
        }

        .nota {
          margin-top: 24px;

          padding: 18px;

          border-radius: 14px;

          background: #f8fafc;

          border: 1px solid #e5e7eb;

          color: #64748b;

          font-size: 13px;
          line-height: 1.55;
        }

        .nota-observaciones {
          color: #334155;
        }

        .validez {
          margin-top: 18px;

          padding: 14px 16px;

          border-radius: 14px;

          background: #eff6ff;

          border: 1px solid #bfdbfe;

          color: #1e3a8a;

          font-size: 13px;
          font-weight: 800;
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

        .footer span:first-child {
          color: #94a3b8;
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

          .info-grid {
            grid-template-columns: 1fr;
          }

          .brand {
            align-items: flex-start;
          }

          .total-box {
            min-width: 0;
            width: 100%;
          }

          .acciones-documento {
            justify-content: stretch;
          }

          .acciones-documento button {
            width: 100%;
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

      <div class="documento" id="documentoPresupuesto">

        <div class="topbar"></div>

        <div class="contenido">

          <div class="header">

            <div class="brand">

              <div class="brand-mark">
                ${inicialNegocio}
              </div>

              <div class="brand-info">
                <h1>${htmlSeguro(negocio)}</h1>

                <p>
                  ${htmlSeguro(direccion)}<br>
                  ${htmlSeguro(telefono)}
                </p>
              </div>

            </div>

            <div class="doc-meta">
              <div class="tipo">Presupuesto</div>
              <div class="numero">${numeroOrden}</div>
              <div class="fecha">Fecha: ${fecha}</div>
            </div>

          </div>

          <div class="info-grid">

            <div class="info-card">
              <h3>Cliente</h3>
              <p><strong>${htmlSeguro(o.cliente)}</strong></p>
              <p>Estado de orden: ${htmlSeguro(o.estado)}</p>
            </div>

            <div class="info-card">
              <h3>Datos del presupuesto</h3>
              <p><strong>Número:</strong> ${numeroOrden}</p>
              <p><strong>Fecha de emisión:</strong> ${fecha}</p>
              <p><strong>Estado de pago:</strong> ${htmlSeguro(estadoPagoTexto)}</p>
              ${
                mostrarMetodoPago
                  ? `<p><strong>Método de pago:</strong> ${htmlSeguro(metodoPagoTexto)}</p>`
                  : ""
              }
              ${responsable ? `<p><strong>Responsable:</strong> ${htmlSeguro(responsable)}</p>` : ""}
            </div>

          </div>

          <div class="tabla-wrap">

            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Servicio</th>
                  <th class="text-right">Precio</th>
                  <th class="text-center">Cant.</th>
                  <th class="text-right">Total</th>
                </tr>
              </thead>

              <tbody>
                ${filas}
              </tbody>
            </table>

          </div>

          <div class="totales">

            <div class="total-box">

              <div class="total-line total-final">
                <span>Total presupuestado</span>
                <span>$${total.toLocaleString("es-AR")}</span>
              </div>

              <div class="total-line pagado">
                <span>Pagado</span>
                <span>$${pagado.toLocaleString("es-AR")}</span>
              </div>

              <div class="total-line pendiente">
                <span>Resta a pagar</span>
                <span>$${pendiente.toLocaleString("es-AR")}</span>
              </div>

            </div>

          </div>

          ${bloqueObservaciones}

          <div class="validez">
            Presupuesto válido por 7 días desde la fecha de emisión.
          </div>

          <div class="nota">
            Este presupuesto detalla los servicios solicitados y sus importes correspondientes.
            Los valores indicados corresponden al servicio/trabajo presupuestado.
            No incluyen repuestos, materiales, insumos especiales ni costos adicionales, salvo que estén expresamente detallados en este presupuesto.
            Los importes pueden estar sujetos a cambios si se agregan trabajos adicionales o modificaciones solicitadas posteriormente.
          </div>

          <div class="footer">
            <span>Generado con Marset Gestiones</span>
            <span>${numeroOrden}</span>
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
          const elemento = document.getElementById("documentoPresupuesto");

          html2pdf()
            .set(obtenerOpcionesPDF())
            .from(elemento)
            .save();
        }

        async function compartirPDF() {
          const elemento = document.getElementById("documentoPresupuesto");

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
                title: "Presupuesto ${numeroOrden}",
                text: "Te comparto el presupuesto ${numeroOrden}.",
                files: [archivo]
              });

              return;
            }

            alert("Tu navegador no permite compartir archivos directamente. Podés descargar el PDF y enviarlo manualmente.");
          } catch (error) {
            alert("No se pudo compartir el presupuesto. Probá descargándolo como PDF.");
          }
        }
      <\/script>

    </body>
    </html>
  `);

  ventana.document.close();

  mostrarNotificacion(`Presupuesto ${numeroOrden} preparado`, "success");
}

// ================= BACKUP LOCAL =================

function backupLocal() {

  const uid =
    currentUser?.uid || (window.modoInvitado ? "invitado" : "sin_usuario");

  localStorage.setItem(
    `mg_backup_clientes_${uid}`,
    JSON.stringify(clientes)
  );

  localStorage.setItem(
    `mg_backup_ordenes_${uid}`,
    JSON.stringify(ordenes)
  );

  localStorage.setItem(
    `mg_backup_servicios_frecuentes_${uid}`,
    JSON.stringify(serviciosFrecuentes || [])
  );
}

// ================= INIT =================

if (typeof renderTodo === "function") {
  renderTodo();
}

if (typeof actualizarCamposPagoOrden === "function") {
  actualizarCamposPagoOrden();
}

// ================= ESC =================

document.addEventListener("keydown", function(e) {

  if (e.key === "Escape") {

    if (typeof cerrarSelectoresServiciosFrecuentes === "function") {
      cerrarSelectoresServiciosFrecuentes();
    }

    if (typeof cerrarConfiguracionNegocio === "function") {
      cerrarConfiguracionNegocio();
    }

    if (typeof cerrarServiciosFrecuentes === "function") {
      cerrarServiciosFrecuentes();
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