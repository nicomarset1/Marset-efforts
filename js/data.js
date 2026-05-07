let clientes = JSON.parse(localStorage.getItem("clientes")) || [];
let ordenes = JSON.parse(localStorage.getItem("ordenes")) || [];

function guardarDatos() {
  localStorage.setItem("clientes", JSON.stringify(clientes));
  localStorage.setItem("ordenes", JSON.stringify(ordenes));
}