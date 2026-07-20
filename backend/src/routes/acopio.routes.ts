import { Router } from 'express';
import { verifyToken, isRole } from '../middlewares/authJWT';
import { AcopioController } from '../controllers/acopio.controller';

const router = Router();

// Rutas estáticas para Parcelas
router.post('/parcelas', verifyToken, AcopioController.createParcela);
router.get('/parcelas', verifyToken, AcopioController.getParcelas);
router.get('/mis-parcelas', verifyToken, AcopioController.getMisParcelas);

// Rutas estáticas para Entregas
router.post('/entregas', verifyToken, isRole(['Acopiador', 'Administrador']), AcopioController.createEntrega);
router.get('/entregas', verifyToken, AcopioController.getEntregas);
router.get('/mis-entregas', verifyToken, AcopioController.getMisEntregas);

// Rutas parametrizadas para Entregas
router.get('/entregas/:id/qr', verifyToken, AcopioController.getEntregaQR);
router.put('/entregas/:id', verifyToken, isRole(['Acopiador', 'Administrador']), AcopioController.updateEntrega);
router.delete('/entregas/:id', verifyToken, AcopioController.deleteEntrega);

// Rutas parametrizadas para Parcelas
router.put('/parcelas/:id', verifyToken, AcopioController.updateParcela);
router.delete('/parcelas/:id', verifyToken, AcopioController.deleteParcela);

export default router;


