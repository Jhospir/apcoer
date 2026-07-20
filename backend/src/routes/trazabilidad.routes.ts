import { Router } from 'express';
import { verifyToken, isTecnico } from '../middlewares/authJWT';
import { TrazabilidadController } from '../controllers/trazabilidad.controller';

const router = Router();

// HU-10: Auditoría Insumos Orgánicos
router.post('/insumos', verifyToken, isTecnico, TrazabilidadController.registrarInsumo);

// Obtener todos los lotes de trazabilidad con detalles
router.get('/', verifyToken, TrazabilidadController.getTrazabilidad);

// Obtener historial de insumos registrados para un lote específico
router.get('/:id/insumos', verifyToken, TrazabilidadController.getInsumos);

export default router;

