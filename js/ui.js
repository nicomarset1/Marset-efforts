function formatearFecha(fechaISO) {
  return new Date(fechaISO).toLocaleDateString();
}

function esDelMesActual(fechaISO) {
  const hoy = new Date();
  const f = new Date(fechaISO);
  return f.getMonth() === hoy.getMonth() && f.getFullYear() === hoy.getFullYear();
}

function formatearInputMoneda(input) {
  let valor = input.value.replace(/\D/g, "");
  input.value = Number(valor).toLocaleString("es-AR");
}

function renderClientes() {
  const lista = document.getElementById("listaClientes");
  lista.innerHTML = "";

  clientes.forEach((c, i) => {
    lista.innerHTML += `
      <li>
        ${c.nombre} (${c.telefono})
        <button onclick="eliminarCliente(${i})">X</button>
      </li>
    `;
  });
}

function renderSelectClientes() {
  const select = document.getElementById("ordenCliente");
  select.innerHTML = "";

  clientes.forEach(c => {
    select.innerHTML += `<option value="${c.nombre}">${c.nombre}</option>`;
  });
}

function colorEstado(estado) {
  if (estado === "pendiente") return "#ffe066";
  if (estado === "cancelado") return "#ea5a57";
  if (estado === "terminado") return "#22d48a";
  return "#60a5fa";
}

function colorEstado(estado) {
  if (estado === "pendiente") return "#ffe066";
  if (estado === "cancelado") return "#ea5a57";
  if (estado === "terminado") return "#22d48a";
  return "#60a5fa";
}

function renderOrdenes() {
  const lista = document.getElementById("listaOrdenes");
  lista.innerHTML = "";

  ordenes.forEach((o, i) => {
    const fecha = formatearFecha(o.fecha);

    let botones = "";

    // Si está en pendiente: puede ir a terminado o cancelar
    if (o.estado === "pendiente") {
      botones += `<button class="btn-estado" onclick="cambiarEstado(${i}, 'terminado')">Terminar</button>`;
      botones += `<button class="btn-estado" onclick="cancelarOrden(${i})">Cancelar</button>`;
    }

    // Presupuesto solo si no cancelado
    if (o.estado !== "cancelado") {
      botones += `<button class="btn-estado" onclick="generarPresupuesto(${i})">Presupuesto</button>`;
    }

    // Estado visual y color
    let estadoTexto = `<span style="padding:2px 9px;border-radius:7px;margin-left:7px;font-weight:bold;letter-spacing:1px;background:${colorEstado(o.estado)}20;color:${colorEstado(o.estado)};">
      ${o.estado.charAt(0).toUpperCase() + o.estado.slice(1)}
    </span>`;

    lista.innerHTML += `
      <li>
        <span style="font-weight:520;color:#eaf1fb">${o.cliente}</span> - 
        <span>${o.descripcion}</span> 
        <span style="margin-left:8px;">$${o.costo.toLocaleString("es-AR")}</span>
        ${estadoTexto}
        <span style="margin-left:8px;font-size:0.95em;opacity:0.74;">${fecha}</span>
        <span class="btns-orden">${botones}</span>
      </li>
    `;
  });
}

function renderResumenMensual() {
  const lista = document.getElementById("resumenMensual");
  lista.innerHTML = "";

  let total = 0;

  ordenes.forEach(o => {
    if (o.estado === "terminado" && esDelMesActual(o.fecha)) {
      total += o.costo;

      lista.innerHTML += `
        <li>
          ${o.descripcion} - $${o.costo.toLocaleString("es-AR")} - ${formatearFecha(o.fecha)}
        </li>
      `;
    }
  });

  document.getElementById("totalResumen").innerText = total.toLocaleString("es-AR");
}

function renderGestion() {
  const terminadas = document.getElementById("listaTerminadas");
  const canceladas = document.getElementById("listaCanceladas");

  terminadas.innerHTML = "";
  canceladas.innerHTML = "";

  ordenes.forEach((o, i) => {
    if (o.estado === "terminado") {
      terminadas.innerHTML += `
        <li>
          ${o.descripcion} - $${o.costo.toLocaleString("es-AR")}
          <button onclick="eliminarOrden(${i})">Eliminar</button>
        </li>
      `;
    }

    if (o.estado === "cancelado") {
      canceladas.innerHTML += `
        <li>
          ${o.descripcion} - $${o.costo.toLocaleString("es-AR")}
        </li>
      `;
    }
  });
}