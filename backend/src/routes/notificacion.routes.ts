import { Router } from 'express';
import { NotificacionController } from '../controllers/notificacion.controller';
import { verifyToken } from '../middlewares/authJWT';

const router = Router();

router.use(verifyToken);

router.get('/', NotificacionController.getNotificaciones);
router.put('/marcar-todas', NotificacionController.markAllAsRead);
router.put('/:id/leer', NotificacionController.markAsRead);

export default router;
