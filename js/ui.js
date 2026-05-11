// formatearFecha utility (puedes ajustarlo si lo deseas más detallado)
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

// === CLIENTES: cruz cuadrada/derecha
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

// === ÓRDENES: botones en fila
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

// === RESUMEN MENSUAL ("chico")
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

// === GESTIÓN ORDENES terminadas/canceladas (cruz cuadrada solo en terminadas)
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

// === OVERLAY: Resumen del mes expandido
function mostrarResumenCompleto() {
  document.getElementById('overlayResumen').style.display = 'flex';
  const ul = document.getElementById("resumenMensualCompleto");
  ul.innerHTML = "";
  let total = 0;
  const mesActual = (new Date()).getMonth();
  ordenes.forEach((o) => {
    const fechaD = new Date(o.fecha);
    if (fechaD.getMonth() === mesActual && o.estado === "terminado") {
      ul.innerHTML += `<li>
        <span>${o.cliente}</span> — <span>${o.descripcion}</span> — <span>$${o.costo.toLocaleString("es-AR")}</span>
        <span style="margin-left:15px;opacity:.8;">${formatearFecha(o.fecha)}</span>
      </li>`;
      total += o.costo;
    }
  });
  if (!ul.innerHTML) ul.innerHTML = `<li>No hay órdenes terminadas este mes.</li>`;
}

function cerrarResumenCompleto() {
  document.getElementById('overlayResumen').style.display = 'none';
}

// === OVERLAY: Gestión de órdenes expandida
function mostrarGestionCompleta() {
  document.getElementById('overlayGestion').style.display = 'flex';
  const ulTerm = document.getElementById("listaTerminadasFull");
  const ulCanc = document.getElementById("listaCanceladasFull");
  ulTerm.innerHTML = "";
  ulCanc.innerHTML = "";

  ordenes.forEach((o, i) => {
    if (o.estado === "terminado") {
      ulTerm.innerHTML += `<li>
        <span style="color:#22d48a;">${o.cliente}</span>
        — <span>${o.descripcion}</span>
        — <span style="color:#fff;"><b>$${o.costo.toLocaleString("es-AR")}</b></span>
        <span style="margin-left:14px; color:#e2e8f0">${formatearFecha(o.fecha)}</span>
      </li>`;
    }
    if (o.estado === "cancelado") {
      ulCanc.innerHTML += `<li>
        <span style="color:#f87171;">${o.cliente}</span>
        — <span>${o.descripcion}</span>
        — <span style="color:#fff;"><b>$${o.costo.toLocaleString("es-AR")}</b></span>
        <span style="margin-left:14px; color:#e2e8f0">${formatearFecha(o.fecha)}</span>
      </li>`;
    }
  });
  if (!ulTerm.innerHTML) ulTerm.innerHTML = `<li>No hay órdenes terminadas.</li>`;
  if (!ulCanc.innerHTML) ulCanc.innerHTML = `<li>No hay órdenes canceladas.</li>`;
}

function cerrarGestionCompleta() {
  document.getElementById('overlayGestion').style.display = 'none';
}

// === OPCIONAL: cerrar modal con Esc
document.addEventListener('keydown', function(e) {
  if (e.key === "Escape") {
    cerrarResumenCompleto();
    cerrarGestionCompleta();
  }
});

// ... (tus otras funciones previas)

// Overlay - ver TODOS los clientes registrados:
function mostrarClientesCompletos() {
  document.getElementById('overlayClientes').style.display = 'flex';
  const ul = document.getElementById("clientesFull");
  ul.innerHTML = "";
  clientes.forEach(c => {
    ul.innerHTML += `<li class="cliente-row-full">${c.nombre}${c.telefono ? ' | ' + c.telefono : ''}</li>`;
  });
  if (!ul.innerHTML) ul.innerHTML = `<li>No hay clientes registrados.</li>`;
}

function cerrarClientesCompletos() {
  document.getElementById('overlayClientes').style.display = 'none';
}

// Overlay resumen MES - ahora con botón presupuesto:
function mostrarResumenCompleto() {
  document.getElementById('overlayResumen').style.display = 'flex';
  const ul = document.getElementById("resumenMensualCompleto");
  ul.innerHTML = "";
  let total = 0;
  const mesActual = (new Date()).getMonth();
  ordenes.forEach((o, i) => {
    const fechaD = new Date(o.fecha);
    if (fechaD.getMonth() === mesActual && o.estado === "terminado") {
      ul.innerHTML += `<li>
        <span>${o.cliente}</span> — <span>${o.descripcion}</span> — <span>$${o.costo.toLocaleString("es-AR")}</span>
        <span style="margin-left:15px;opacity:.8;">${formatearFecha(o.fecha)}</span>
        <button class='boton-presupuesto' onclick='generarPresupuesto(${i})'>Presupuesto</button>
      </li>`;
      total += o.costo;
    }
  });
  if (!ul.innerHTML) ul.innerHTML = `<li>No hay órdenes terminadas este mes.</li>`;
}
function cerrarResumenCompleto() {
  document.getElementById('overlayResumen').style.display = 'none';
}

// Overlay gestión, agrupando por mes/año, con presupuestos
function mostrarGestionCompleta() {
  document.getElementById('overlayGestion').style.display = 'flex';

  // Helper para formatear la fecha de divisor
  function nombreMes(m) {
    return ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"][m];
  }

  // --- TERMINADAS ---
  let datosTerminadas = {}; // { "2026-04": [orden, ...], ... }
  ordenes.forEach((o, i) => {
    if (o.estado === "terminado") {
      const date = new Date(o.fecha);
      const key = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}`;
      if (!datosTerminadas[key]) datosTerminadas[key] = [];
      datosTerminadas[key].push({...o, idx:i});
    }
  });
  let htmlTerm = "";
  Object.keys(datosTerminadas).sort().reverse().forEach(key => {
    const anyo = key.substring(0,4);
    const mes = Number(key.substring(5,7))-1;
    htmlTerm += `<div class="gestion-mes"><h4>${nombreMes(mes)} ${anyo}</h4><ul>`;
    datosTerminadas[key].forEach(o=>{
      htmlTerm += `<li>
        <span style="color:#22d48a;">${o.cliente}</span>
        — <span>${o.descripcion}</span>
        — <span style="color:#fff;"><b>$${o.costo.toLocaleString("es-AR")}</b></span>
        <span style="margin-left:14px; color:#e2e8f0">${formatearFecha(o.fecha)}</span>
        <button class='boton-presupuesto' onclick='generarPresupuesto(${o.idx})'>Presupuesto</button>
      </li>`;
    });
    htmlTerm += `</ul></div>`;
  });
  if (!htmlTerm) htmlTerm = `<div class="gestion-mes"><ul><li>No hay órdenes terminadas.</li></ul></div>`;
  document.getElementById("gestionTerminadasFull").innerHTML = htmlTerm;

  // --- CANCELADAS ---
  let datosCanceladas = {};
  ordenes.forEach((o, i) => {
    if (o.estado === "cancelado") {
      const date = new Date(o.fecha);
      const key = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}`;
      if (!datosCanceladas[key]) datosCanceladas[key] = [];
      datosCanceladas[key].push({...o, idx:i});
    }
  });
  let htmlCanc = "";
  Object.keys(datosCanceladas).sort().reverse().forEach(key => {
    const anyo = key.substring(0,4);
    const mes = Number(key.substring(5,7))-1;
    htmlCanc += `<div class="gestion-mes"><h4>${nombreMes(mes)} ${anyo}</h4><ul>`;
    datosCanceladas[key].forEach(o=>{
      htmlCanc += `<li>
        <span style="color:#f87171;">${o.cliente}</span>
        — <span>${o.descripcion}</span>
        — <span style="color:#fff;"><b>$${o.costo.toLocaleString("es-AR")}</b></span>
        <span style="margin-left:14px; color:#e2e8f0">${formatearFecha(o.fecha)}</span>
        <button class='boton-presupuesto' onclick='generarPresupuesto(${o.idx})'>Presupuesto</button>
      </li>`;
    });
    htmlCanc += `</ul></div>`;
  });
  if (!htmlCanc) htmlCanc = `<div class="gestion-mes"><ul><li>No hay órdenes canceladas.</li></ul></div>`;
  document.getElementById("gestionCanceladasFull").innerHTML = htmlCanc;
}
function cerrarGestionCompleta() {
  document.getElementById('overlayGestion').style.display = 'none';
}
// Permitir cerrar modal con Escape
document.addEventListener('keydown', function(e) {
  if (e.key === "Escape") {
    cerrarResumenCompleto();
    cerrarGestionCompleta();
    cerrarClientesCompletos();
  }
});