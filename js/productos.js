let listaProductos = [];

async function cargarProductos() {
  try {
    const respuesta = await fetch("data/productos.json");
    const datos = await respuesta.json();

    listaProductos = datos;
    renderizarProductos();

  } catch (error) {
    mostrarMensaje("Error al cargar productos");
  }
}

function renderizarProductos() {
  const contenedor = document.getElementById("contenedorProductos");
  contenedor.innerHTML = "";

  listaProductos.forEach(producto => {

    const tarjeta = document.createElement("div");
    tarjeta.classList.add("card");

    tarjeta.innerHTML = `
      <h3>${producto.titulo}</h3>
      <p>Autor: ${producto.autor}</p>
      <p>Precio: $${producto.precio}</p>
      <p>Stock: ${producto.stock}</p>
      <button class="btnAgregar" data-id="${producto.id}">Agregar</button>
    `;

    contenedor.appendChild(tarjeta);
  });

  document.querySelectorAll(".btnAgregar").forEach(boton => {
    boton.addEventListener("click", (e) => {
      const id = Number(e.target.dataset.id);
      agregarProductoAlCarrito(id);
    });
  });
}

document.addEventListener("DOMContentLoaded", cargarProductos);