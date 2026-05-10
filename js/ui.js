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

function renderOrdenes() {
  const lista = document.getElementById("listaOrdenes");
  lista.innerHTML = "";

  let totalMes = 0;

  ordenes.forEach((o, i) => {
    const fecha = formatearFecha(o.fecha);

    if (o.estado === "terminado" && esDelMesActual(o.fecha)) {
      totalMes += o.costo;
    }

    let botones = "";

    // ESTADOS NORMALES
    if (o.estado !== "terminado" && o.estado !== "cancelado") {
      botones += `<button onclick="cambiarEstado(${i}, 'pendiente')">Pendiente</button>`;
      botones += `<button onclick="cambiarEstado(${i}, 'proceso')">Proceso</button>`;
      botones += `<button onclick="cambiarEstado(${i}, 'terminado')">Terminado</button>`;
      botones += `<button onclick="cancelarOrden(${i})">Cancelar</button>`;
    }

    // PRESUPUESTO EN TODOS LOS ESTADOS MENOS CANCELADO
    if (o.estado !== "cancelado") {
      botones += `<button onclick="generarPresupuesto(${i})">Presupuesto</button>`;
    }

    lista.innerHTML += `
      <li class="estado-${o.estado}">
        ${o.cliente} - ${o.descripcion} - $${o.costo.toLocaleString("es-AR")} - ${fecha} [${o.estado}]
        ${botones}
      </li>
    `;
  });

  document.getElementById("total").innerText = totalMes.toLocaleString("es-AR");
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