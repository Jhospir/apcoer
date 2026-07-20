"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authJWT_1 = require("../middlewares/authJWT");
const trazabilidad_controller_1 = require("../controllers/trazabilidad.controller");
const router = (0, express_1.Router)();
// HU-10: Auditoría Insumos Orgánicos
router.post('/insumos', authJWT_1.verifyToken, authJWT_1.isTecnico, trazabilidad_controller_1.TrazabilidadController.registrarInsumo);
// Obtener todos los lotes de trazabilidad con detalles
router.get('/', authJWT_1.verifyToken, trazabilidad_controller_1.TrazabilidadController.getTrazabilidad);
// Obtener historial de insumos registrados para un lote específico
router.get('/:id/insumos', authJWT_1.verifyToken, trazabilidad_controller_1.TrazabilidadController.getInsumos);
exports.default = router;
