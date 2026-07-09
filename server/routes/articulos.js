const express = require("express");
const router = express.Router();
const {
  obtenerArticulos,
  obtenerArticuloPorId,
  crearArticulo,
} = require("../controllers/articulosController");

router.get("/", obtenerArticulos);
router.get("/:id", obtenerArticuloPorId);
router.post("/", crearArticulo);

module.exports = router;
