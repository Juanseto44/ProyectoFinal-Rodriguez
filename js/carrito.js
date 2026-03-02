let carrito = JSON.parse(localStorage.getItem("carrito")) ?? [];

const botonCarrito = document.getElementById("botonCarrito");
const seccionCarrito = document.getElementById("seccionCarrito");

botonCarrito.addEventListener("click", () => {
  seccionCarrito.classList.toggle("oculto");
  renderizarCarrito();
});

function agregarProductoAlCarrito(idProducto) {

  const producto = listaProductos.find(p => p.id === idProducto);
  if (!producto) return;

  const itemCarrito = carrito.find(p => p.id === idProducto);

  if (itemCarrito) {
    if (itemCarrito.cantidad < producto.stock) {
      itemCarrito.cantidad++;
    } else {
      mostrarMensaje("No hay más stock disponible");
    }
  } else {
    carrito.push({
      id: producto.id,
      titulo: producto.titulo,
      precio: producto.precio,
      cantidad: 1
    });
  }

  guardarCarrito();
  renderizarCarrito();
}

function renderizarCarrito() {

  const contenedor = document.getElementById("contenedorCarrito");
  const totalElemento = document.getElementById("totalCarrito");

  contenedor.innerHTML = "";

  carrito.forEach(producto => {

    const div = document.createElement("div");
    div.classList.add("card");

    div.innerHTML = `
      <p>${producto.titulo}</p>
      <button class="btnMenos" data-id="${producto.id}">-</button>
      <span>${producto.cantidad}</span>
      <button class="btnMas" data-id="${producto.id}">+</button>
      <button class="btnEliminar" data-id="${producto.id}">Eliminar</button>
    `;

    contenedor.appendChild(div);
  });

  const total = carrito.reduce((acc, p) => acc + p.precio * p.cantidad, 0);
  totalElemento.textContent = `Total: $${total}`;

  agregarEventosCarrito();
}

function agregarEventosCarrito() {

  document.querySelectorAll(".btnMas").forEach(boton => {
    boton.addEventListener("click", e => {
      const id = Number(e.target.dataset.id);
      aumentarCantidad(id);
    });
  });

  document.querySelectorAll(".btnMenos").forEach(boton => {
    boton.addEventListener("click", e => {
      const id = Number(e.target.dataset.id);
      disminuirCantidad(id);
    });
  });

  document.querySelectorAll(".btnEliminar").forEach(boton => {
    boton.addEventListener("click", e => {
      const id = Number(e.target.dataset.id);
      eliminarProducto(id);
    });
  });
}

function aumentarCantidad(id) {
   const productoCarrito = carrito.find(p => p.id === id);
  const productoOriginal = listaProductos.find(p => p.id === id);

  if (productoCarrito && productoOriginal) {
    if (productoCarrito.cantidad < productoOriginal.stock) {
      productoCarrito.cantidad++;
    } else {
      mostrarMensaje("No hay más stock disponible");
    }
    guardarCarrito();
    renderizarCarrito();
  }
}
function disminuirCantidad(id) {
  const productoCarrito = carrito.find(p => p.id === id);

  if (productoCarrito) {
    if (productoCarrito.cantidad > 1) {
      productoCarrito.cantidad--;
    } else {
      eliminarProducto(id);
      return;
    }

    guardarCarrito();
    renderizarCarrito();
  }
}

function eliminarProducto(id) {
  carrito = carrito.filter(p => p.id !== id);
  guardarCarrito();
  renderizarCarrito();
}

function guardarCarrito() {
  localStorage.setItem("carrito", JSON.stringify(carrito));
}

/* CHECKOUT */

const metodoPagoSelect = document.getElementById("metodoPago");
const datosTarjeta = document.getElementById("datosTarjeta");
const datosTransferencia = document.getElementById("datosTransferencia");

metodoPagoSelect.addEventListener("change", () => {
  datosTarjeta.classList.add("oculto");
  datosTransferencia.classList.add("oculto");

  if (metodoPagoSelect.value === "tarjeta") {
    datosTarjeta.classList.remove("oculto");
  }

  if (metodoPagoSelect.value === "transferencia") {
    datosTransferencia.classList.remove("oculto");
  }
});
document.getElementById("botonCheckout").addEventListener("click", () => {
  if (carrito.length === 0) {
    mostrarMensaje("El carrito está vacío");
    return;
  }

  document.getElementById("seccionCheckout").classList.remove("oculto");
});
document.getElementById("confirmarCompra").addEventListener("click", () => {

  let valido = true;

  const nombre = document.getElementById("nombreCliente").value.trim();
  const email = document.getElementById("emailCliente").value.trim();
  const direccion = document.getElementById("direccionCliente").value.trim();
  const metodoPago = metodoPagoSelect.value;
  const numeroTarjeta = document.getElementById("numeroTarjeta").value.trim();

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  document.querySelectorAll(".error").forEach(e => e.textContent = "");

  if (nombre.length < 3) {
    document.getElementById("errorNombre").textContent = "Nombre inválido";
    valido = false;
  }

  if (!emailRegex.test(email)) {
    document.getElementById("errorEmail").textContent = "Email inválido";
    valido = false;
  }

  if (direccion.length < 5) {
    document.getElementById("errorDireccion").textContent = "Dirección inválida";
    valido = false;
  }

  if (!metodoPago) {
    document.getElementById("errorMetodo").textContent = "Seleccione un método de pago";
    valido = false;
  }

  if (metodoPago === "tarjeta") {
   const numeroTarjeta = document.getElementById("numeroTarjeta").value.trim();
  const vencimiento = document.getElementById("vencimientoTarjeta").value.trim();
  const cvv = document.getElementById("cvvTarjeta").value.trim();

 
  if (!/^\d{16}$/.test(numeroTarjeta)) {
    document.getElementById("errorTarjeta").textContent = "Debe contener 16 números";
    valido = false;
  }

 
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(vencimiento)) {
    document.getElementById("errorVencimiento").textContent = "Formato inválido (MM/AA)";
    valido = false;
  }

  
  if (!/^\d{3}$/.test(cvv)) {
    document.getElementById("errorCVV").textContent = "CVV inválido";
    valido = false;
  }
  }

  if (!valido) return;

  mostrarResumen(nombre, email, direccion, metodoPago);
});
function mostrarResumen(nombre, email, direccion, metodoPago) {
const total = carrito.reduce((acc, producto) => {
    return acc + producto.precio * producto.cantidad;
  }, 0);

  const numeroOrden = "ORD-" + Math.floor(Math.random() * 1000000);
  const fechaCompra = new Date().toLocaleString();

  // Simulación de procesamiento de pago
  Swal.fire({
    title: "Procesando pago...",
    text: "No cierres la ventana",
    allowOutsideClick: false,
    didOpen: () => {
      Swal.showLoading();
    }
  });

  setTimeout(() => {

    Swal.fire({
      icon: "success",
      title: "¡Pago aprobado!",
      html: `
        <h3>Comprobante de Compra</h3>
        <p><strong>N° Orden:</strong> ${numeroOrden}</p>
        <p><strong>Fecha:</strong> ${fechaCompra}</p>
        <hr>
        <p><strong>Cliente:</strong> ${nombre}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Dirección:</strong> ${direccion}</p>
        <p><strong>Método de Pago:</strong> ${metodoPago.toUpperCase()}</p>
        <hr>
        <h3>Total: $${total}</h3>
      `,
      confirmButtonText: "Aceptar"
    });

    // Guardar historial
    const historial = JSON.parse(localStorage.getItem("historialCompras")) ?? [];
    historial.push({
      orden: numeroOrden,
      nombre,
      total,
      fecha: fechaCompra
    });
    localStorage.setItem("historialCompras", JSON.stringify(historial));

    carrito = [];
    guardarCarrito();
    renderizarCarrito();

    document.getElementById("seccionCheckout").classList.add("oculto");

  }, 2000);

}
  
