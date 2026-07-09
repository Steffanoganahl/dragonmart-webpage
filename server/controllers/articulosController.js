const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");
const { COLECCION_ARTICULOS } = require("../config/constants");

/**
 * Obtiene todos los artículos (dragones y objetos mágicos).
 * Demuestra: Arrays al mapear resultados, Objects en cada documento.
 */
async function obtenerArticulos(req, res) {
  try {
    const db = getDB();
    const coleccion = db.collection(COLECCION_ARTICULOS);

    // String: filtro opcional por tipo (?tipo=dragon o ?tipo=magia)
    const tipoFiltro = req.query.tipo || "";

    const filtro = {};
    if (tipoFiltro === "dragon" || tipoFiltro === "magia") {
      filtro.tipo = tipoFiltro;
    }

    const articulos = await coleccion.find(filtro).toArray();
    res.json({ exito: true, total: articulos.length, articulos });
  } catch (error) {
    res.status(500).json({ exito: false, mensaje: error.message });
  }
}

/**
 * Obtiene un artículo por ID.
 */
async function obtenerArticuloPorId(req, res) {
  try {
    const db = getDB();
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ exito: false, mensaje: "ID inválido" });
    }

    const articulo = await db.collection(COLECCION_ARTICULOS).findOne({
      _id: new ObjectId(id),
    });

    if (!articulo) {
      return res.status(404).json({ exito: false, mensaje: "Artículo no encontrado" });
    }

    res.json({ exito: true, articulo });
  } catch (error) {
    res.status(500).json({ exito: false, mensaje: error.message });
  }
}

/**
 * Crea un artículo nuevo (esquema flexible NoSQL).
 */
async function crearArticulo(req, res) {
  try {
    const cuerpo = req.body;

    // String, Number, Boolean: validación básica de campos comunes
    const nombre = String(cuerpo.nombre || "").trim();
    const tipo = String(cuerpo.tipo || "");
    const precioOro = Number(cuerpo.precioOro);
    const stock = Number(cuerpo.stock ?? 0);
    const disponible = Boolean(cuerpo.disponible !== false);
    const requiereLicenciaMagica = Boolean(cuerpo.requiereLicenciaMagica);

    // Relacionales y lógicos: validar datos obligatorios
    if (!nombre || (tipo !== "dragon" && tipo !== "magia")) {
      return res.status(400).json({
        exito: false,
        mensaje: "Nombre y tipo (dragon | magia) son obligatorios",
      });
    }

    if (precioOro <= 0 || stock < 0) {
      return res.status(400).json({
        exito: false,
        mensaje: "Precio debe ser mayor a 0 y stock no puede ser negativo",
      });
    }

    // Object: documento base con campos comunes
    const articulo = {
      tipo,
      nombre,
      precioOro,
      stock,
      disponible,
      requiereLicenciaMagica,
      descripcion: String(cuerpo.descripcion || ""),
      imagen: String(cuerpo.imagen || "default.svg"),
    };

    // Esquema flexible: campos específicos según tipo
    if (tipo === "dragon") {
      // Array: habilidades del dragón
      articulo.habilidades = Array.isArray(cuerpo.habilidades)
        ? cuerpo.habilidades
        : ["vuelo", "fuego"];
      articulo.edad = Number(cuerpo.edad || 1);
      articulo.peligrosidad = Number(cuerpo.peligrosidad || 1);
      articulo.temperaturaFuego = Number(cuerpo.temperaturaFuego || 500);
    } else {
      articulo.ingredientes = Array.isArray(cuerpo.ingredientes)
        ? cuerpo.ingredientes
        : ["hierbas", "agua bendita"];
      articulo.duracionEfecto = Number(cuerpo.duracionEfecto || 10);
      articulo.efecto = String(cuerpo.efecto || "desconocido");
    }

    const resultado = await getDB().collection(COLECCION_ARTICULOS).insertOne(articulo);
    res.status(201).json({
      exito: true,
      mensaje: "Artículo registrado en el Archivo del Reino",
      id: resultado.insertedId,
      articulo,
    });
  } catch (error) {
    res.status(500).json({ exito: false, mensaje: error.message });
  }
}

module.exports = {
  obtenerArticulos,
  obtenerArticuloPorId,
  crearArticulo,
};
