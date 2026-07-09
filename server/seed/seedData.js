/**
 * Script para poblar MongoDB Atlas con datos de ejemplo.
 * Ejecutar: npm run seed
 */
require("dotenv").config();
const { connectDB, getDB, closeDB } = require("../config/db");
const { COLECCION_ARTICULOS, COLECCION_VENTAS } = require("../config/constants");

// Array de Objects: catálogo inicial con esquemas flexibles
const articulosIniciales = [
  {
    tipo: "dragon",
    nombre: "Fafnir el Tímido",
    descripcion: "Dragón joven ideal para principiantes. Aún aprende a escupir fuego.",
    precioOro: 3500,
    stock: 3,
    disponible: true,
    requiereLicenciaMagica: true,
    imagen: "fafnir-timido.png",
    habilidades: ["vuelo bajo", "fuego débil", "ronquido"],
    edad: 45,
    peligrosidad: 4,
    temperaturaFuego: 600,
  },
  {
    tipo: "dragon",
    nombre: "Merlín Escamas de Plata",
    descripcion: "Dragón anciano y sabio. Conoce tres idiomas arcanos.",
    precioOro: 12000,
    stock: 1,
    disponible: true,
    requiereLicenciaMagica: true,
    imagen: "merlin-escamas-plata.png",
    habilidades: ["vuelo", "fuego azul", "telepatía", "invisibilidad parcial"],
    edad: 320,
    peligrosidad: 9,
    temperaturaFuego: 1800,
  },
  {
    tipo: "dragon",
    nombre: "Goblin Montado (no es dragón)",
    descripcion: "Error del inventario. Lo vendemos igual.",
    precioOro: 50,
    stock: 10,
    disponible: true,
    requiereLicenciaMagica: false,
    imagen: "goblin-montado.png",
    habilidades: ["grito molesto"],
    edad: 2,
    peligrosidad: 1,
    temperaturaFuego: 0,
  },
  {
    tipo: "magia",
    nombre: "Poción de Invisibilidad",
    descripcion: "Efecto temporal. No funciona si gritas.",
    precioOro: 180,
    stock: 25,
    disponible: true,
    requiereLicenciaMagica: false,
    imagen: "pocion-invisibilidad.png",
    ingredientes: ["musgo lunar", "polvo de hada", "agua de río"],
    duracionEfecto: 30,
    efecto: "invisibilidad",
  },
  {
    tipo: "magia",
    nombre: "Pergamino de Rayo",
    descripcion: "Un solo uso. El pergamino se quema dramáticamente.",
    precioOro: 420,
    stock: 8,
    disponible: true,
    requiereLicenciaMagica: true,
    imagen: "pergamino-rayo.png",
    ingredientes: ["piel de dragón (reciclada)", "tinta de calamar"],
    duracionEfecto: 1,
    efecto: "rayo devastador",
  },
  {
    tipo: "magia",
    nombre: "Anillo de Traducción Universal",
    descripcion: "Traduce cualquier idioma, incluido el de las cabras.",
    precioOro: 890,
    stock: 5,
    disponible: true,
    requiereLicenciaMagica: true,
    imagen: "anillo-traduccion.png",
    ingredientes: ["mithril", "gema del alba"],
    duracionEfecto: 9999,
    efecto: "comprensión universal",
  },
];

async function seed() {
  console.log("🌱 Sembrando el Archivo Real de DragonMart...");

  await connectDB();
  const db = getDB();

  const articulos = db.collection(COLECCION_ARTICULOS);
  const ventas = db.collection(COLECCION_VENTAS);

  // Limpiar colecciones (solo en desarrollo académico)
  await articulos.deleteMany({});
  await ventas.deleteMany({});

  await articulos.insertMany(articulosIniciales);

  console.log(`✅ ${articulosIniciales.length} artículos insertados en "${COLECCION_ARTICULOS}"`);
  console.log(`✅ Colección "${COLECCION_VENTAS}" lista (vacía hasta la primera compra)`);

  await closeDB();
  console.log("🏰 Seed completado.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Error en seed:", err);
  process.exit(1);
});
