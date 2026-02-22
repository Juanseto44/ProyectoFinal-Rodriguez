// ==========================
// MODELO (MVC)
// ==========================

// Función constructora
function Producto(id, titulo, autor, precio, stock) {
  this.id = id;
  this.titulo = titulo;
  this.autor = autor;
  this.precio = precio;
  this.stock = stock;
}

// Variables globales
let productos = [];
let carrito = JSON.parse(localStorage.getItem("carrito")) ?? [];

// ==========================
// CONTROLADOR
// ==========================

// Fetch asincrónico con try-catch
async function cargarProductos() {
  try {
    const response = await fetch("../data/productos.json");
    const data = await response.json();

    productos = data.map(p =>
      new Producto(p.id, p.titulo, p.autor, p.precio, p.stock)
    );

    renderizarProductos(productos);

  } catch (error) {
    Swal.fire("Error", "No se pudieron cargar los productos", "error");
  } finally {
    console.log("Intento de carga finalizado");
  }
}

// ==========================
// VISTA
// ==========================

const contenedor = document.getElementById("contenedorProductos");
const botonCarrito = document.getElementById("verCarrito");

function renderizarProductos(lista) {
  contenedor.innerHTML = "";

  lista.forEach(producto => {
    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <h3>${producto.titulo}</h3>
      <p>Autor: ${producto.autor}</p>
      <p>Precio: $${producto.precio}</p>
      <button id="btn-${producto.id}">Agregar al carrito</button>
    `;

    contenedor.appendChild(card);

    document
      .getElementById(`btn-${producto.id}`)
      .addEventListener("click", () => agregarAlCarrito(producto.id));
  });
}

// ==========================
// LÓGICA DE NEGOCIO
// ==========================

function agregarAlCarrito(id) {

  const producto = productos.find(p => p.id === id);

  if (!producto) return;

  const existe = carrito.find(p => p.id === id);

  if (existe) {
    existe.cantidad++;
  } else {
    carrito.push({ ...producto, cantidad: 1 });
  }

  guardarCarrito();

  Toastify({
    text: "Producto agregado al carrito",
    gravity: "bottom",
    position: "right",
    style: { background: "green" }
  }).showToast();
}

function guardarCarrito() {
  localStorage.setItem("carrito", JSON.stringify(carrito));
}

function calcularTotal() {
  return carrito.reduce((acc, prod) =>
    acc + prod.precio * prod.cantidad, 0
  );
}

function mostrarCarrito() {

  if (carrito.length === 0) {
    Swal.fire("Carrito vacío", "Agregá productos primero", "info");
    return;
  }

  let contenido = carrito.map(prod =>
    `<p>${prod.titulo} x${prod.cantidad} - $${prod.precio * prod.cantidad}</p>`
  ).join("");

  Swal.fire({
    title: "Tu carrito",
    html: `
      ${contenido}
      <hr>
      <strong>Total: $${calcularTotal()}</strong>
    `,
    showCancelButton: true,
    confirmButtonText: "Finalizar compra",
    cancelButtonText: "Vaciar carrito"
  }).then(result => {

    if (result.isConfirmed) {
      finalizarCompra();
    } else {
      vaciarCarrito();
    }
  });
}

function finalizarCompra() {

  setTimeout(() => {
    Swal.fire("Compra realizada!", "Gracias por tu compra", "success");
    carrito = [];
    guardarCarrito();
  }, 1000);
}

function vaciarCarrito() {
  carrito = [];
  localStorage.removeItem("carrito");
  Toastify({
    text: "Carrito vaciado",
    gravity: "top",
    position: "center",
    style: { background: "red" }
  }).showToast();
}

// ==========================
// EVENTOS
// ==========================

botonCarrito.addEventListener("click", mostrarCarrito);

// ==========================
// INICIO
// ==========================

cargarProductos();