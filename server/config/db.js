const { MongoClient } = require("mongodb");
require("dotenv").config();

// String: cadena de conexión desde variables de entorno
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/dragonmart";

let client = null;
let db = null;

async function connectDB() {
  if (db) return db;

  client = new MongoClient(MONGODB_URI);
  await client.connect();
  db = client.db(); 
  console.log("⚔️  Conexión establecida con el Archivo Real (MongoDB)");
  return db;
}

function getDB() {
  if (!db) {
    throw new Error("La base de datos no está conectada. Ejecuta connectDB() primero.");
  }
  return db;
}

async function closeDB() {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
}

module.exports = { connectDB, getDB, closeDB };
