import { Router } from 'express';
import { verifyToken, isRole } from '../middlewares/authJWT';
import { ProductoController } from '../controllers/producto.controller';

const router = Router();

// Rutas estáticas públicas y protegidas primero
router.get('/', ProductoController.getProductos);
router.get('/configuracion-pago', ProductoController.getPaymentConfig);
router.put('/configuracion-pago', verifyToken, isRole(['Administrador']), ProductoController.updatePaymentConfig);

router.get('/ordenes', verifyToken, isRole(['Administrador']), ProductoController.getOrdenes);
router.get('/mis-ordenes', verifyToken, ProductoController.getMisOrdenes);
router.post('/comprar', verifyToken, ProductoController.comprarProducto);
router.post('/upload', verifyToken, ProductoController.uploadImage);

// Rutas parametrizadas
router.post('/ordenes/:id/comprobante', verifyToken, ProductoController.subirComprobante);
router.put('/ordenes/:id/estado', verifyToken, isRole(['Administrador']), ProductoController.updateOrdenEstado);

router.get('/qr/:qr_lote', ProductoController.getProductoByQRLote);
router.get('/:id/trazabilidad', ProductoController.getProductoTrazabilidad);

// Rutas para manipulación de productos por ID (Admin, Acopiador)
router.post('/', verifyToken, isRole(['Administrador', 'Acopiador']), ProductoController.createProducto);
router.put('/:id', verifyToken, isRole(['Administrador', 'Acopiador']), ProductoController.updateProducto);
router.delete('/:id', verifyToken, isRole(['Administrador', 'Acopiador']), ProductoController.deleteProducto);

export default router;

