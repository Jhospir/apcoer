import { Response } from 'express';
import { AuthRequest } from '../middlewares/authJWT';
import { NotificacionModel } from '../models/notificacion.model';
import { catchAsync, UnauthorizedError, BadRequestError } from '../utils/errors';

export class NotificacionController {
  static getNotificaciones = catchAsync(async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedError('No autorizado');
    }

    const notificaciones = await NotificacionModel.getNotificacionesByUser(userId);
    const unreadCount = await NotificacionModel.getUnreadCountByUser(userId);

    res.json({
      notificaciones,
      unreadCount
    });
  });

  static markAsRead = catchAsync(async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      throw new UnauthorizedError('No autorizado');
    }

    if (!id) {
      throw new BadRequestError('ID de notificación obligatorio');
    }

    await NotificacionModel.markAsRead(Number(id), userId);
    res.json({ message: 'Notificación marcada como leída' });
  });

  static markAllAsRead = catchAsync(async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedError('No autorizado');
    }

    await NotificacionModel.markAllAsRead(userId);
    res.json({ message: 'Todas las notificaciones fueron marcadas como leídas' });
  });
}
