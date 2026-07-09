/**
 * Cliente API — comunicación con el backend Express.
 * Demuestra: String (URLs), async/await, Objects en payloads.
 */

// String: URL base de la API
const API_BASE = "/api";

/**
 * @param {string} endpoint
 * @param {Object} opciones
 */
async function peticionAPI(endpoint, opciones = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: { "Content-Type": "application/json" },
    ...opciones,
  };

  const respuesta = await fetch(url, config);
  const datos = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(datos.mensaje || "Error en la petición al reino");
  }

  return datos;
}

async function obtenerArticulos(tipo = "") {
  const query = tipo ? `?tipo=${tipo}` : "";
  return peticionAPI(`/articulos${query}`);
}

async function registrarVenta(datosVenta) {
  return peticionAPI("/ventas", {
    method: "POST",
    body: JSON.stringify(datosVenta),
  });
}

async function obtenerVentas() {
  return peticionAPI("/ventas");
}
