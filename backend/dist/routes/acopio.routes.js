"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authJWT_1 = require("../middlewares/authJWT");
const acopio_controller_1 = require("../controllers/acopio.controller");
const router = (0, express_1.Router)();
// Rutas estáticas para Parcelas
router.post('/parcelas', authJWT_1.verifyToken, acopio_controller_1.AcopioController.createParcela);
router.get('/parcelas', authJWT_1.verifyToken, acopio_controller_1.AcopioController.getParcelas);
router.get('/mis-parcelas', authJWT_1.verifyToken, acopio_controller_1.AcopioController.getMisParcelas);
// Rutas estáticas para Entregas
router.post('/entregas', authJWT_1.verifyToken, (0, authJWT_1.isRole)(['Acopiador', 'Administrador']), acopio_controller_1.AcopioController.createEntrega);
router.get('/entregas', authJWT_1.verifyToken, acopio_controller_1.AcopioController.getEntregas);
router.get('/mis-entregas', authJWT_1.verifyToken, acopio_controller_1.AcopioController.getMisEntregas);
// Rutas parametrizadas para Entregas
router.get('/entregas/:id/qr', authJWT_1.verifyToken, acopio_controller_1.AcopioController.getEntregaQR);
router.put('/entregas/:id', authJWT_1.verifyToken, (0, authJWT_1.isRole)(['Acopiador', 'Administrador']), acopio_controller_1.AcopioController.updateEntrega);
router.delete('/entregas/:id', authJWT_1.verifyToken, acopio_controller_1.AcopioController.deleteEntrega);
// Rutas parametrizadas para Parcelas
router.put('/parcelas/:id', authJWT_1.verifyToken, acopio_controller_1.AcopioController.updateParcela);
router.delete('/parcelas/:id', authJWT_1.verifyToken, acopio_controller_1.AcopioController.deleteParcela);
exports.default = router;
