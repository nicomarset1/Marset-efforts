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

// CLIENTES Y ÓRDENES TERMINADAS: CRUZ SIEMPRE DERECHA
function renderClientes() {
  const ul = document.getElementById("listaClientes");
  ul.innerHTML = "";
  clientes.forEach((c, i) => {
    ul.innerHTML += `
      <li class="cli-row">
        <span class="cli-nombre">${c.nombre}${c.telefono ? ' | ' + c.telefono : ''}</span>
        <button class="btn-cruz" title="Eliminar cliente" onclick="eliminarCliente(${i})">&times;</button>
      </li>`;
  });
}

// SELECT DE CLIENTES EN ÓRDENES
function renderSelectClientes() {
  const select = document.getElementById("ordenCliente");
  select.innerHTML = "";
  clientes.forEach(c => {
    select.innerHTML += `<option>${c.nombre}</option>`;
  });
}

// ÓRDENES - BOTONES EN FILA, TOP INFO EN LINEA, LIMPIO
function renderOrdenes() {
  const lista = document.getElementById("listaOrdenes");
  lista.innerHTML = "";

  ordenes.forEach((o, i) => {
    const fecha = formatearFecha(o.fecha);

    let estadoTexto = `<span style="padding:2px 9px;border-radius:7px;font-weight:bold;letter-spacing:1px;background:${colorEstado(o.estado)}20;color:${colorEstado(o.estado)};display:inline-block;">
      ${o.estado.charAt(0).toUpperCase() + o.estado.slice(1)}
    </span>`;

    let botones = "";
    if (o.estado === "pendiente") {
      botones += `<button class="btn-estado" onclick="cambiarEstado(${i}, 'terminado')">Terminar</button>`;
      botones += `<button class="btn-estado" onclick="cancelarOrden(${i})">Cancelar</button>`;
    }
    if (o.estado !== "cancelado") {
      botones += `<button class="btn-estado" onclick="generarPresupuesto(${i})">Presupuesto</button>`;
    }

    lista.innerHTML += `
      <li style="padding-top:9px;padding-bottom:7px;flex-direction: column; align-items: flex-start;">
        <div class="orden-bloque-vertical">
          <div class="orden-top-info">
            <span style="font-weight:520;color:#eaf1fb">${o.cliente}</span>
            <span>—</span>
            <span>${o.descripcion}</span>
            <span style="margin-left:8px;">$${o.costo.toLocaleString("es-AR")}</span>
            ${estadoTexto}
            <span style="margin-left:8px;font-size:0.95em;opacity:0.74;">${fecha}</span>
          </div>
          <div class="btns-orden">
            ${botones}
          </div>
        </div>
      </li>
    `;
  });
}

// RESUMEN MENSUAL
function renderResumenMensual() {
  let total = 0;
  const ul = document.getElementById("resumenMensual");
  ul.innerHTML = "";
  const mesActual = (new Date()).getMonth();
  ordenes.forEach((o, i) => {
    const fechaD = new Date(o.fecha);
    if (fechaD.getMonth() === mesActual && o.estado === "terminado") {
      ul.innerHTML += `<li>
        <span>${o.cliente}</span> - <span>${o.descripcion}</span> - <span>$${o.costo.toLocaleString("es-AR")}</span>
      </li>`;
      total += o.costo;
    }
  });
  document.getElementById("totalResumen").innerText = total.toLocaleString("es-AR");
}

// GESTION ORDENES: TERMINADAS Y CANCELADAS. CRUZ SOLO EN TERMINADAS (DERECHA)
function renderGestion() {
  const listTerm = document.getElementById("listaTerminadas");
  listTerm.innerHTML = "";
  ordenes.forEach((o, i) => {
    if (o.estado === "terminado") {
      const fecha = formatearFecha(o.fecha);
      listTerm.innerHTML += `
        <li class="cli-row">
          <span class="cli-nombre">
            <span style="color:#22d48a;">${o.cliente}</span>
            — <span>${o.descripcion}</span>
            — <span style="color:#fff;"><b>$${o.costo.toLocaleString("es-AR")}</b></span>
            <span style="margin-left:14px; color:#e2e8f0">${fecha}</span>
          </span>
          <button class="btn-cruz" title="Eliminar orden" onclick="eliminarOrden(${i})">&times;</button>
        </li>`;
    }
  });

  const listCanc = document.getElementById("listaCanceladas");
  listCanc.innerHTML = "";
  ordenes.forEach((o, i) => {
    if (o.estado === "cancelado") {
      const fecha = formatearFecha(o.fecha);
      listCanc.innerHTML += `
        <li class="cli-row">
          <span class="cli-nombre">
            <span style="color:#f87171;">${o.cliente}</span>
            — <span>${o.descripcion}</span>
            — <span style="color:#fff;"><b>$${o.costo.toLocaleString("es-AR")}</b></span>
            <span style="margin-left:14px; color:#e2e8f0">${fecha}</span>
          </span>
        </li>`;
    }
  });
}