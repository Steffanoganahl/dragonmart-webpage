/**
 * Página principal — catálogo de DragonMart.
 */

const contenedorCatalogo = document.getElementById("catalogo");
const filtroTipo = document.getElementById("filtro-tipo");
const contadorCarrito = document.getElementById("contador-carrito");
const mensajeToast = document.getElementById("toast");

let articulosCache = [];

function actualizarContadorCarrito(animar = false) {
  const carrito = obtenerCarrito();
  const total = carrito.reduce((suma, item) => suma + item.cantidad, 0);
  if (contadorCarrito) {
    contadorCarrito.textContent = String(total);
    contadorCarrito.hidden = total === 0;
    if (animar && total > 0) {
      contadorCarrito.classList.remove("badge-carrito--pop");
      void contadorCarrito.offsetWidth;
      contadorCarrito.classList.add("badge-carrito--pop");
    }
  }
}

function mostrarToast(texto) {
  if (!mensajeToast) return;
  mensajeToast.textContent = texto;
  mensajeToast.classList.add("visible");
  setTimeout(() => mensajeToast.classList.remove("visible"), 2500);
}

// String: ruta pública de la imagen del producto
function urlImagenProducto(articulo) {
  const archivo = String(articulo.imagen || "").trim();
  if (!archivo || archivo === "default.svg") return "";
  return `/images/productos/${archivo}`;
}

function iconoFallback(articulo) {
  return articulo.tipo === "dragon" ? "🐉" : "✨";
}

function formatearDetalles(articulo) {
  // String template según tipo
  if (articulo.tipo === "dragon") {
    const habilidades = Array.isArray(articulo.habilidades)
      ? articulo.habilidades.join(", ")
      : "—";
    return `Edad: ${articulo.edad} años · Peligro: ${articulo.peligrosidad}/10 · Fuego: ${articulo.temperaturaFuego}°C · Habilidades: ${habilidades}`;
  }

  const ingredientes = Array.isArray(articulo.ingredientes)
    ? articulo.ingredientes.join(", ")
    : "—";
  return `Efecto: ${articulo.efecto} · Duración: ${articulo.duracionEfecto} min · Ingredientes: ${ingredientes}`;
}

function crearTarjetaArticulo(articulo) {
  const card = document.createElement("article");
  card.className = `tarjeta tarjeta--${articulo.tipo}`;

  const sinStock = !articulo.disponible || articulo.stock <= 0;
  const badgeLicencia = articulo.requiereLicenciaMagica
    ? '<span class="badge badge--licencia">Licencia mágica</span>'
    : "";

  const rutaImagen = urlImagenProducto(articulo);
  const fallback = iconoFallback(articulo);
  const bloqueImagen = rutaImagen
    ? `<div class="tarjeta__media">
        <img class="tarjeta__imagen" src="${rutaImagen}" alt="${articulo.nombre}"
          loading="lazy"
          onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
        <div class="tarjeta__icono tarjeta__icono--fallback" aria-hidden="true">${fallback}</div>
      </div>`
    : `<div class="tarjeta__icono" aria-hidden="true">${fallback}</div>`;

  card.innerHTML = `
    ${bloqueImagen}
    <div class="tarjeta__cuerpo">
      <div class="tarjeta__badges">
        <span class="badge badge--tipo">${articulo.tipo === "dragon" ? "Dragón" : "Magia"}</span>
        ${badgeLicencia}
      </div>
      <h3 class="tarjeta__titulo">${articulo.nombre}</h3>
      <p class="tarjeta__desc">${articulo.descripcion}</p>
      <p class="tarjeta__detalles">${formatearDetalles(articulo)}</p>
      <div class="tarjeta__pie">
        <span class="precio"><span class="precio__moneda">🪙</span> ${articulo.precioOro}</span>
        <span class="stock">${articulo.stock} en bodega</span>
      </div>
      <button class="btn btn--agregar" data-id="${articulo._id}" ${sinStock ? "disabled" : ""}>
        ${sinStock ? "Agotado" : "Añadir al carrito"}
      </button>
    </div>
  `;

  const btn = card.querySelector(".btn--agregar");
  if (!sinStock) {
    btn.addEventListener("click", () => {
      agregarAlCarrito(articulo, 1);
      actualizarContadorCarrito(true);
      btn.classList.remove("btn--pulse");
      void btn.offsetWidth;
      btn.classList.add("btn--pulse");
      mostrarToast(`"${articulo.nombre}" añadido al carrito.`);
    });
  }

  return card;
}

function renderizarCatalogo(articulos) {
  contenedorCatalogo.innerHTML = "";

  if (articulos.length === 0) {
    contenedorCatalogo.innerHTML =
      '<p class="vacio">El Archivo Real no tiene artículos. Ejecuta <code>npm run seed</code>.</p>';
    return;
  }

  articulos.forEach((articulo) => {
    contenedorCatalogo.appendChild(crearTarjetaArticulo(articulo));
  });
}

function filtrarYMostrar() {
  const tipo = filtroTipo ? filtroTipo.value : "";
  let lista = articulosCache;

  if (tipo === "dragon" || tipo === "magia") {
    lista = articulosCache.filter((a) => a.tipo === tipo);
  }

  renderizarCatalogo(lista);
}

async function cargarCatalogo() {
  try {
    const respuesta = await obtenerArticulos();
    articulosCache = respuesta.articulos || [];
    filtrarYMostrar();
  } catch (error) {
    contenedorCatalogo.innerHTML = `<p class="error">Error: ${error.message}. ¿Está el servidor corriendo?</p>`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  actualizarContadorCarrito();
  cargarCatalogo();

  if (filtroTipo) {
    filtroTipo.addEventListener("change", filtrarYMostrar);
  }
});
