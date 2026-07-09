/**
 * Lógica del carrito en localStorage.
 * Demuestra: Arrays, Objects, Numbers, operadores aritméticos y lógicos.
 */

const CLAVE_CARRITO = "dragonmart_carrito";
const CLAVE_COMPRADOR = "dragonmart_comprador";

// Object: configuración de envío (espejo del backend)
const COSTOS_ENVIO = {
  paloma: 15,
  teletransporte: 75,
};
const IMPUESTO_REY = 10; // Number: porcentaje

function obtenerCarrito() {
  const guardado = localStorage.getItem(CLAVE_CARRITO);
  // Array: lista de ítems { articuloId, nombre, precioOro, cantidad, tipo }
  return guardado ? JSON.parse(guardado) : [];
}

function guardarCarrito(carrito) {
  localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
}

function obtenerComprador() {
  const guardado = localStorage.getItem(CLAVE_COMPRADOR);
  return guardado
    ? JSON.parse(guardado)
    : { nombre: "Caballero Viajero", nivelMagia: 3 };
}

function guardarComprador(comprador) {
  localStorage.setItem(CLAVE_COMPRADOR, JSON.stringify(comprador));
}

function agregarAlCarrito(articulo, cantidad = 1) {
  const carrito = obtenerCarrito();
  const id = String(articulo._id);
  const cant = Number(cantidad);

  const indice = carrito.findIndex((item) => item.articuloId === id);

  if (indice >= 0) {
    carrito[indice].cantidad += cant;
  } else {
    carrito.push({
      articuloId: id,
      nombre: String(articulo.nombre),
      precioOro: Number(articulo.precioOro),
      cantidad: cant,
      tipo: String(articulo.tipo),
      stock: Number(articulo.stock),
      requiereLicenciaMagica: Boolean(articulo.requiereLicenciaMagica),
    });
  }

  guardarCarrito(carrito);
  return carrito;
}

function actualizarCantidad(articuloId, nuevaCantidad) {
  let carrito = obtenerCarrito();
  const cant = Number(nuevaCantidad);

  if (cant <= 0) {
    carrito = carrito.filter((item) => item.articuloId !== articuloId);
  } else {
    const item = carrito.find((i) => i.articuloId === articuloId);
    if (item) item.cantidad = cant;
  }

  guardarCarrito(carrito);
  return carrito;
}

function vaciarCarrito() {
  localStorage.removeItem(CLAVE_CARRITO);
}

/**
 * Calcula resumen del carrito en el frontend (preview antes de comprar).
 */
function calcularResumenCarrito(metodoEnvio) {
  const carrito = obtenerCarrito();
  let subtotal = 0;

  for (const item of carrito) {
    subtotal += item.precioOro * item.cantidad;
  }

  const impuestoRey = subtotal * (IMPUESTO_REY / 100);
  const costoEnvio = COSTOS_ENVIO[metodoEnvio] || COSTOS_ENVIO.paloma;
  const total = subtotal + impuestoRey + costoEnvio;

  return {
    subtotal,
    impuestoRey,
    costoEnvio,
    total,
    cantidadItems: carrito.reduce((suma, i) => suma + i.cantidad, 0),
  };
}

/**
 * Validación previa en cliente (el backend valida de nuevo).
 */
function validarCarritoLocal(nivelMagia) {
  const carrito = obtenerCarrito();
  const errores = [];
  const NIVEL_LICENCIA = 5;

  if (carrito.length === 0) {
    errores.push("Tu carrito está vacío.");
    return { valido: false, errores };
  }

  for (const item of carrito) {
    if (item.cantidad > item.stock) {
      errores.push(`"${item.nombre}": stock insuficiente (${item.stock} disponibles).`);
    }
    if (item.requiereLicenciaMagica && nivelMagia < NIVEL_LICENCIA) {
      errores.push(`"${item.nombre}" requiere licencia mágica (nivel 5+).`);
    }
  }

  const valido = errores.length === 0;
  return { valido, errores };
}
