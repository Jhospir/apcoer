"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificacionController = void 0;
const notificacion_model_1 = require("../models/notificacion.model");
const errors_1 = require("../utils/errors");
class NotificacionController {
    static getNotificaciones = (0, errors_1.catchAsync)(async (req, res) => {
        const userId = req.user?.id;
        if (!userId) {
            throw new errors_1.UnauthorizedError('No autorizado');
        }
        const notificaciones = await notificacion_model_1.NotificacionModel.getNotificacionesByUser(userId);
        const unreadCount = await notificacion_model_1.NotificacionModel.getUnreadCountByUser(userId);
        res.json({
            notificaciones,
            unreadCount
        });
    });
    static markAsRead = (0, errors_1.catchAsync)(async (req, res) => {
        const userId = req.user?.id;
        const { id } = req.params;
        if (!userId) {
            throw new errors_1.UnauthorizedError('No autorizado');
        }
        if (!id) {
            throw new errors_1.BadRequestError('ID de notificación obligatorio');
        }
        await notificacion_model_1.NotificacionModel.markAsRead(Number(id), userId);
        res.json({ message: 'Notificación marcada como leída' });
    });
    static markAllAsRead = (0, errors_1.catchAsync)(async (req, res) => {
        const userId = req.user?.id;
        if (!userId) {
            throw new errors_1.UnauthorizedError('No autorizado');
        }
        await notificacion_model_1.NotificacionModel.markAllAsRead(userId);
        res.json({ message: 'Todas las notificaciones fueron marcadas como leídas' });
    });
}
exports.NotificacionController = NotificacionController;
