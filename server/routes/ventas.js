const express = require("express");
const router = express.Router();
const { registrarVenta, obtenerVentas } = require("../controllers/ventasController");

router.get("/", obtenerVentas);
router.post("/", registrarVenta);

module.exports = router;
