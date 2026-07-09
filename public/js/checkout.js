/**
 * Página de carrito y checkout.
 */

const listaCarrito = document.getElementById("lista-carrito");
const resumenTotales = document.getElementById("resumen-totales");
const formComprador = document.getElementById("form-comprador");
const btnComprar = document.getElementById("btn-comprar");
const mensajeResultado = document.getElementById("mensaje-resultado");
const metodoEnvioSelect = document.getElementById("metodo-envio");

function renderizarCarrito() {
  const carrito = obtenerCarrito();
  listaCarrito.innerHTML = "";

  if (carrito.length === 0) {
    listaCarrito.innerHTML =
      '<p class="vacio">Tu carro de compras está vacío. <a href="index.html">Ir al catálogo</a></p>';
    btnComprar.disabled = true;
    actualizarResumen();
    return;
  }

  btnComprar.disabled = false;

  carrito.forEach((item) => {
    const fila = document.createElement("div");
    fila.className = "fila-carrito";
    fila.innerHTML = `
      <div class="fila-carrito__info">
        <strong>${item.nombre}</strong>
        <span class="fila-carrito__tipo">${item.tipo}</span>
      </div>
      <div class="fila-carrito__cantidad">
        <button type="button" data-accion="menos" data-id="${item.articuloId}">−</button>
        <span>${item.cantidad}</span>
        <button type="button" data-accion="mas" data-id="${item.articuloId}">+</button>
      </div>
      <span class="fila-carrito__subtotal">${item.precioOro * item.cantidad} 🪙</span>
      <button type="button" class="btn-quitar" data-id="${item.articuloId}">✕</button>
    `;
    listaCarrito.appendChild(fila);
  });

  listaCarrito.querySelectorAll("button[data-accion]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const item = carrito.find((i) => i.articuloId === id);
      let nuevaCant = item.cantidad;

      if (btn.dataset.accion === "mas") nuevaCant += 1;
      else nuevaCant -= 1;

      actualizarCantidad(id, nuevaCant);
      renderizarCarrito();
    });
  });

  listaCarrito.querySelectorAll(".btn-quitar").forEach((btn) => {
    btn.addEventListener("click", () => {
      actualizarCantidad(btn.dataset.id, 0);
      renderizarCarrito();
    });
  });

  actualizarResumen();
}

function actualizarResumen() {
  const metodo = metodoEnvioSelect ? metodoEnvioSelect.value : "paloma";
  const resumen = calcularResumenCarrito(metodo);

  if (!resumenTotales) return;

  resumenTotales.innerHTML = `
    <div class="linea"><span>Subtotal</span><span>${resumen.subtotal.toFixed(0)} 🪙</span></div>
    <div class="linea"><span>Impuesto del Rey (10%)</span><span>${resumen.impuestoRey.toFixed(0)} 🪙</span></div>
    <div class="linea"><span>Envío (${metodo === "teletransporte" ? "Teletransporte arcana" : "Paloma mensajera"})</span><span>${resumen.costoEnvio} 🪙</span></div>
    <div class="linea linea--total"><span>Total</span><span>${resumen.total.toFixed(0)} 🪙</span></div>
  `;
}

async function procesarCompra(evento) {
  evento.preventDefault();
  mensajeResultado.textContent = "";
  mensajeResultado.className = "mensaje";

  const nombre = document.getElementById("nombre-comprador").value.trim();
  const nivelMagia = Number(document.getElementById("nivel-magia").value);
  const metodoEnvio = metodoEnvioSelect.value;

  const comprador = { nombre, nivelMagia };
  guardarComprador(comprador);

  const validacion = validarCarritoLocal(nivelMagia);
  if (!validacion.valido) {
    mensajeResultado.textContent = validacion.errores.join(" ");
    mensajeResultado.classList.add("mensaje--error");
    return;
  }

  const carrito = obtenerCarrito();
  const items = carrito.map((item) => ({
    articuloId: item.articuloId,
    cantidad: item.cantidad,
  }));

  btnComprar.disabled = true;
  btnComprar.textContent = "Procesando hechizo de pago...";

  try {
    const respuesta = await registrarVenta({ comprador, metodoEnvio, items });
    vaciarCarrito();
    renderizarCarrito();

    mensajeResultado.innerHTML = `
      <strong>¡Compra exitosa!</strong><br>
      Total pagado: ${respuesta.venta.total} monedas de oro.<br>
      ID de venta: ${respuesta.ventaId}
    `;
    mensajeResultado.classList.add("mensaje--exito");
  } catch (error) {
    mensajeResultado.textContent = error.message;
    mensajeResultado.classList.add("mensaje--error");
    btnComprar.disabled = false;
  }

  btnComprar.textContent = "Confirmar compra real";
}

document.addEventListener("DOMContentLoaded", () => {
  const comprador = obtenerComprador();
  document.getElementById("nombre-comprador").value = comprador.nombre;
  document.getElementById("nivel-magia").value = comprador.nivelMagia;

  renderizarCarrito();

  if (metodoEnvioSelect) {
    metodoEnvioSelect.addEventListener("change", actualizarResumen);
  }

  if (formComprador) {
    formComprador.addEventListener("submit", procesarCompra);
  }
});
