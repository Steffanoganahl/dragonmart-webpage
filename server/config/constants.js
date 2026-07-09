// Numbers: valores numéricos de configuración del reino
const IMPUESTO_REY_PORCENTAJE = 10; // 10% de impuesto real
const NIVEL_MAGIA_MINIMO_LICENCIA = 5;

// Object: costos de envío según método
const COSTOS_ENVIO = {
  paloma: 15,
  teletransporte: 75,
};

// String: nombres de colecciones en MongoDB
const COLECCION_ARTICULOS = "articulos";
const COLECCION_VENTAS = "ventas";

module.exports = {
  IMPUESTO_REY_PORCENTAJE,
  NIVEL_MAGIA_MINIMO_LICENCIA,
  COSTOS_ENVIO,
  COLECCION_ARTICULOS,
  COLECCION_VENTAS,
};
