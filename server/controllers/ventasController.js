const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");
const {
  IMPUESTO_REY_PORCENTAJE,
  NIVEL_MAGIA_MINIMO_LICENCIA,
  COSTOS_ENVIO,
  COLECCION_ARTICULOS,
  COLECCION_VENTAS,
} = require("../config/constants");

/**
 * Calcula totales de una venta.
 * Demuestra: operadores aritméticos (+, *, /).
 */
function calcularTotales(items, metodoEnvio) {
  // Aritmético: sumar subtotal de cada línea
  let subtotal = 0;
  for (const item of items) {
    subtotal += item.precioUnitario * item.cantidad;
  }

  // Aritmético: impuesto del Rey (10%)
  const impuestoRey = subtotal * (IMPUESTO_REY_PORCENTAJE / 100);

  // Object lookup + Number: costo según método de envío
  const costoEnvio = COSTOS_ENVIO[metodoEnvio] || COSTOS_ENVIO.paloma;

  const total = subtotal + impuestoRey + costoEnvio;

  return { subtotal, impuestoRey, costoEnvio, total };
}

/**
 * Valida si el comprador puede adquirir los artículos.
 * Demuestra: operadores relacionales (>, <, ===) y lógicos (&&, ||, !).
 */
function validarCondicionesCompra(articulo, cantidad, nivelMagiaComprador) {
  const errores = [];

  // Lógico + relacional: stock y disponibilidad
  if (!articulo.disponible || articulo.stock <= 0) {
    errores.push(`"${articulo.nombre}" no está disponible en el reino.`);
  }

  if (cantidad > articulo.stock) {
    errores.push(
      `Solo quedan ${articulo.stock} unidades de "${articulo.nombre}" (pediste ${cantidad}).`
    );
  }

  // Lógico: licencia mágica requerida
  if (
    articulo.requiereLicenciaMagica &&
    nivelMagiaComprador < NIVEL_MAGIA_MINIMO_LICENCIA
  ) {
    errores.push(
      `"${articulo.nombre}" requiere licencia mágica (nivel ${NIVEL_MAGIA_MINIMO_LICENCIA}+). Tu nivel: ${nivelMagiaComprador}.`
    );
  }

  // Relacional: dragones muy peligrosos requieren nivel extra
  if (
    articulo.tipo === "dragon" &&
    articulo.peligrosidad >= 8 &&
    nivelMagiaComprador < 8
  ) {
    errores.push(
      `El dragón "${articulo.nombre}" es demasiado peligroso (nivel 8+ requerido).`
    );
  }

  const puedeComprar = errores.length === 0;
  return { puedeComprar, errores };
}

/**
 * Registra una venta y decrementa stock.
 * Demuestra: operador de asignación compuesta (stock -= cantidad).
 */
async function registrarVenta(req, res) {
  try {
    const db = getDB();
    const coleccionArticulos = db.collection(COLECCION_ARTICULOS);
    const coleccionVentas = db.collection(COLECCION_VENTAS);

    const cuerpo = req.body;

    // Object: datos del comprador
    const comprador = {
      nombre: String(cuerpo.comprador?.nombre || "Viajero Anónimo"),
      nivelMagia: Number(cuerpo.comprador?.nivelMagia ?? 1),
    };

    const metodoEnvio = String(cuerpo.metodoEnvio || "paloma");
    const itemsPedido = Array.isArray(cuerpo.items) ? cuerpo.items : [];

    if (itemsPedido.length === 0) {
      return res.status(400).json({
        exito: false,
        mensaje: "El carrito está vacío como una bolsa de cobre.",
      });
    }

    if (metodoEnvio !== "paloma" && metodoEnvio !== "teletransporte") {
      return res.status(400).json({
        exito: false,
        mensaje: "Método de envío inválido. Usa: paloma | teletransporte",
      });
    }

    const lineasVenta = [];
    const erroresGlobales = [];

    // Procesar cada ítem del pedido
    for (const item of itemsPedido) {
      const articuloId = String(item.articuloId || "");
      const cantidad = Number(item.cantidad || 1);

      if (!ObjectId.isValid(articuloId) || cantidad < 1) {
        erroresGlobales.push("Ítem con ID o cantidad inválida.");
        continue;
      }

      const articulo = await coleccionArticulos.findOne({
        _id: new ObjectId(articuloId),
      });

      if (!articulo) {
        erroresGlobales.push(`Artículo ${articuloId} no existe en el catálogo.`);
        continue;
      }

      const validacion = validarCondicionesCompra(
        articulo,
        cantidad,
        comprador.nivelMagia
      );

      if (!validacion.puedeComprar) {
        erroresGlobales.push(...validacion.errores);
        continue;
      }

      // Asignación compuesta: decrementar stock en memoria antes de persistir
      let stockActual = articulo.stock;
      stockActual -= cantidad;

      await coleccionArticulos.updateOne(
        { _id: articulo._id },
        {
          $set: {
            stock: stockActual,
            disponible: stockActual > 0,
          },
        }
      );

      lineasVenta.push({
        articuloId: articulo._id,
        nombre: articulo.nombre,
        tipo: articulo.tipo,
        cantidad,
        precioUnitario: articulo.precioOro,
        subtotalLinea: articulo.precioOro * cantidad,
      });
    }

    if (erroresGlobales.length > 0 || lineasVenta.length === 0) {
      return res.status(400).json({
        exito: false,
        mensaje: "No se pudo completar la compra",
        errores: erroresGlobales,
      });
    }

    const totales = calcularTotales(lineasVenta, metodoEnvio);

    // Object: documento de venta para colección ventas
    const venta = {
      fecha: new Date(),
      comprador,
      items: lineasVenta,
      metodoEnvio,
      subtotal: totales.subtotal,
      impuestoRey: totales.impuestoRey,
      porcentajeImpuesto: IMPUESTO_REY_PORCENTAJE,
      costoEnvio: totales.costoEnvio,
      total: totales.total,
      estado: "completada",
    };

    const resultado = await coleccionVentas.insertOne(venta);

    res.status(201).json({
      exito: true,
      mensaje: "¡Gloria al Reino! Compra registrada en el Libro de Ventas.",
      ventaId: resultado.insertedId,
      venta,
    });
  } catch (error) {
    res.status(500).json({ exito: false, mensaje: error.message });
  }
}

/**
 * Historial de ventas.
 */
async function obtenerVentas(req, res) {
  try {
    const ventas = await getDB()
      .collection(COLECCION_VENTAS)
      .find({})
      .sort({ fecha: -1 })
      .limit(50)
      .toArray();

    res.json({ exito: true, total: ventas.length, ventas });
  } catch (error) {
    res.status(500).json({ exito: false, mensaje: error.message });
  }
}

module.exports = {
  registrarVenta,
  obtenerVentas,
  calcularTotales,
  validarCondicionesCompra,
};
