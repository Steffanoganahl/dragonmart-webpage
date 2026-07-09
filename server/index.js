const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const { connectDB } = require("./config/db");
const articulosRoutes = require("./routes/articulos");
const ventasRoutes = require("./routes/ventas");

// Number: puerto del servidor
const PORT = Number(process.env.PORT) || 3000;

const app = express();

app.use(cors());
app.use(express.json());

// Servir frontend estático
app.use(express.static(path.join(__dirname, "..", "public")));

// API REST
app.use("/api/articulos", articulosRoutes);
app.use("/api/ventas", ventasRoutes);

// Ruta de salud
app.get("/api/salud", (req, res) => {
  res.json({
    exito: true,
    mensaje: "DragonMart operativo — Año 1342 d.C.",
    reino: "Internet Medieval",
  });
});

async function iniciarServidor() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`🐉 DragonMart escuchando en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Error al iniciar:", error.message);
    process.exit(1);
  }
}

iniciarServidor();
