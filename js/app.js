function agregarCliente() {
  const nombre = document.getElementById("clienteNombre").value;
  const telefono = document.getElementById("clienteTelefono").value;

  if (!nombre) return alert("Nombre requerido");

  clientes.push({ nombre, telefono });
  guardarDatos();

  document.getElementById("clienteNombre").value = "";
  document.getElementById("clienteTelefono").value = "";

  renderClientes();
  renderSelectClientes();
}

function eliminarCliente(i) {
  clientes.splice(i, 1);
  guardarDatos();
  renderClientes();
  renderSelectClientes();
}

function agregarOrden() {
  const cliente = document.getElementById("ordenCliente").value;
  const descripcion = document.getElementById("ordenDesc").value;
  const costoInput = document.getElementById("ordenCosto").value.replace(/\./g, "");
  const costo = Number(costoInput);
  const estado = document.getElementById("ordenEstado").value;

  // SOLO "pendiente" o "terminado" deben ser opciones válidas  
  if (!cliente || !descripcion || costo <= 0 || (estado !== "pendiente" && estado !== "terminado")) return alert("Datos inválidos");

  ordenes.push({
    cliente,
    descripcion,
    costo,
    estado,
    fecha: new Date().toISOString()
  });

  guardarDatos();
  renderOrdenes();
  renderResumenMensual();
  renderGestion();
}

function eliminarOrden(i) {
  ordenes.splice(i, 1);
  guardarDatos();
  renderOrdenes();
  renderResumenMensual();
  renderGestion();
}

function cambiarEstado(i, estado) {
  ordenes[i].estado = estado;
  guardarDatos();
  renderOrdenes();
  renderResumenMensual();
  renderGestion();
}

function cancelarOrden(i) {
  ordenes[i].estado = "cancelado";
  guardarDatos();
  renderOrdenes();
  renderResumenMensual();
  renderGestion();
}

renderClientes();
renderSelectClientes();
renderOrdenes();
renderResumenMensual();
renderGestion();

function generarPresupuesto(i) {
  const o = ordenes[i];

  let negocio = "Marset Gestiones";
  let direccion = "Dirección del negocio";
  let telefono = "Teléfono del negocio";
  let cliente = o.cliente;
  let descripcion = o.descripcion;
  let costo = o.costo;
  let fecha = new Date(o.fecha).toLocaleDateString();

  if (window.currentUserInfo) {
    negocio = window.currentUserInfo.negocio || negocio;
    direccion = window.currentUserInfo.direccion || direccion;
    telefono = window.currentUserInfo.telefono || telefono;
  }

  const ventana = window.open("", "_blank");

  ventana.document.write(`
    <html>
    <head>
      <title>Presupuesto</title>
      <style>
        body {
          font-family: 'Segoe UI', Arial, sans-serif;
          background: #f6f9fb;
          color: #1e293b;
        }
        .wrapper {
          max-width: 570px;
          margin: 40px auto 0 auto;
          background: #fff;
          border-radius: 12px;
          box-shadow:0 5px 24px #02335525;
          padding: 38px 40px 34px 40px;
        }
        .header {
          display:flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 20px;
        }
        .logo {
          display:inline-block;
          margin-right:16px;
        }
        .titulo {
          font-weight: bold;
          font-size: 2.2em;
          color: #25345c;
          letter-spacing: 3px;
        }
        .negocio-nombre {
          font-weight: bold;
          font-size: 1.15em;
          margin-bottom: 0;
        }
        .negocio-datos {
          color: #576073;
          font-size: 0.98em;
        }
        .codfecha {
          margin-top: 1.4em;
          margin-bottom: 0.5em;
          color: #576073;
        }
        .main-table {
          width:100%;
          border-collapse:collapse;
          margin-top:24px;
          font-size: 1em;
        }
        .main-table th {
          text-align:left;
          border-bottom: 2px solid #EBEDF3;
          padding-bottom: 6px;
        }
        .main-table td {
          padding: 9px 0;
        }
        .main-table tfoot td {
          border-top: 2px solid #ebedf3;
          font-size:1.13em;
        }
        .main-table tfoot .total {
          color: #2274e0;
        }
        .foot-box {
          margin-top: 38px;
          background: #f5f7fb;
          padding: 18px 12px;
          border-radius: 7px;
          font-size: 1.04em;
          color: #25345c;
        }
      </style>
    </head>
    <body>
      <div class="wrapper">
        <div class="header">
          <div style="display: flex; align-items: center; gap:22px;">
            <span class="logo">
              <svg width="50" height="50" viewBox="0 0 80 80" style="vertical-align:middle;">
                <circle cx="40" cy="40" r="36" fill="#3b82f6" stroke="#1e293b" stroke-width="4"/>
                <text x="40" y="50" font-family="Segoe UI, Arial, sans-serif" font-size="30" font-weight="bold" fill="#fff" text-anchor="middle" letter-spacing="2">MG</text>
              </svg>
            </span>
            <div>
              <div class="titulo">PRESUPUESTO</div>
              <div class="negocio-nombre">${negocio}</div>
              <div class="negocio-datos">${direccion}<br>${telefono}</div>
            </div>
          </div>
        </div>
        <div class="codfecha">
          <strong>Nº:</strong> ${i + 1} &nbsp; 
          <strong>FECHA:</strong> ${fecha}
        </div>
        <table class="main-table">
          <thead>
            <tr>
              <th>Descripción</th>
              <th>Precio</th>
              <th>Cantidad</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>${descripcion}</td>
              <td>$${costo.toLocaleString("es-AR")}</td>
              <td>1</td>
              <td>$${costo.toLocaleString("es-AR")}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colspan="2"></td>
              <td><strong>TOTAL</strong></td>
              <td class="total"><strong>$${costo.toLocaleString("es-AR")}</strong></td>
            </tr>
          </tfoot>
        </table>
        <div class="foot-box">
          <b>Cliente:</b> ${cliente}
        </div>
      </div>
      <script>
        window.print();
      <\/script>
    </body>
    </html>
  `);

  ventana.document.close();
}