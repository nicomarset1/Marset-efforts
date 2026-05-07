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

  if (!cliente || !descripcion || costo <= 0) return alert("Datos inválidos");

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

function generarFactura(i) {
  const o = ordenes[i];

  const ventana = window.open("", "_blank");

  ventana.document.write(`
    <html>
    <head>
      <title>Factura</title>
      <style>
        body {
          font-family: Arial;
          padding: 40px;
        }
        h1 {
          text-align: center;
        }
        .box {
          border: 1px solid #000;
          padding: 20px;
          margin-top: 20px;
        }
        .total {
          font-size: 20px;
          margin-top: 20px;
        }
      </style>
    </head>
    <body>

      <h1>Factura</h1>

      <div class="box">
        <p><strong>Cliente:</strong> ${o.cliente}</p>
        <p><strong>Descripción:</strong> ${o.descripcion}</p>
        <p><strong>Fecha:</strong> ${new Date(o.fecha).toLocaleDateString()}</p>
        <p class="total"><strong>Total:</strong> $${o.costo.toLocaleString("es-AR")}</p>
      </div>

      <script>
        window.print();
      <\/script>

    </body>
    </html>
  `);

  ventana.document.close();
}