"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authJWT_1 = require("../middlewares/authJWT");
const producto_controller_1 = require("../controllers/producto.controller");
const router = (0, express_1.Router)();
// Rutas estáticas públicas y protegidas primero
router.get('/', producto_controller_1.ProductoController.getProductos);
router.get('/configuracion-pago', producto_controller_1.ProductoController.getPaymentConfig);
router.put('/configuracion-pago', authJWT_1.verifyToken, (0, authJWT_1.isRole)(['Administrador']), producto_controller_1.ProductoController.updatePaymentConfig);
router.get('/ordenes', authJWT_1.verifyToken, (0, authJWT_1.isRole)(['Administrador']), producto_controller_1.ProductoController.getOrdenes);
router.get('/mis-ordenes', authJWT_1.verifyToken, producto_controller_1.ProductoController.getMisOrdenes);
router.post('/comprar', authJWT_1.verifyToken, producto_controller_1.ProductoController.comprarProducto);
router.post('/upload', authJWT_1.verifyToken, producto_controller_1.ProductoController.uploadImage);
// Rutas parametrizadas
router.post('/ordenes/:id/comprobante', authJWT_1.verifyToken, producto_controller_1.ProductoController.subirComprobante);
router.put('/ordenes/:id/estado', authJWT_1.verifyToken, (0, authJWT_1.isRole)(['Administrador']), producto_controller_1.ProductoController.updateOrdenEstado);
router.get('/qr/:qr_lote', producto_controller_1.ProductoController.getProductoByQRLote);
router.get('/:id/trazabilidad', producto_controller_1.ProductoController.getProductoTrazabilidad);
// Rutas para manipulación de productos por ID (Admin, Acopiador)
router.post('/', authJWT_1.verifyToken, (0, authJWT_1.isRole)(['Administrador', 'Acopiador']), producto_controller_1.ProductoController.createProducto);
router.put('/:id', authJWT_1.verifyToken, (0, authJWT_1.isRole)(['Administrador', 'Acopiador']), producto_controller_1.ProductoController.updateProducto);
router.delete('/:id', authJWT_1.verifyToken, (0, authJWT_1.isRole)(['Administrador', 'Acopiador']), producto_controller_1.ProductoController.deleteProducto);
exports.default = router;
