"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificacionModel = void 0;
const db_1 = require("../db");
class NotificacionModel {
    static async createNotificacion(data) {
        const result = await db_1.pool.query(`INSERT INTO notificacion (usuario_id, titulo, mensaje, tipo, link)
       VALUES ($1, $2, $3, COALESCE($4, 'COMPRA_PENDIENTE'), COALESCE($5, '/dashboard/admin/ordenes'))
       RETURNING *`, [data.usuario_id || null, data.titulo, data.mensaje, data.tipo || 'COMPRA_PENDIENTE', data.link || '/dashboard/admin/ordenes']);
        return result.rows[0];
    }
    static async createAdminNotification(data) {
        // Buscar todos los IDs de administradores
        const adminRoleRes = await db_1.pool.query(`SELECT id FROM rol WHERE nombre = 'Administrador'`);
        if (adminRoleRes.rows.length === 0)
            return;
        const adminRoleId = adminRoleRes.rows[0].id;
        const adminsRes = await db_1.pool.query(`SELECT id FROM usuario WHERE rol_id = $1`, [adminRoleId]);
        for (const admin of adminsRes.rows) {
            await this.createNotificacion({
                usuario_id: admin.id,
                titulo: data.titulo,
                mensaje: data.mensaje,
                tipo: data.tipo,
                link: data.link
            });
        }
    }
    static async getNotificacionesByUser(userId) {
        const result = await db_1.pool.query(`SELECT * FROM notificacion 
       WHERE usuario_id = $1 OR usuario_id IS NULL 
       ORDER BY fecha_creacion DESC LIMIT 30`, [userId]);
        return result.rows;
    }
    static async getUnreadCountByUser(userId) {
        const result = await db_1.pool.query(`SELECT COUNT(*)::int AS count FROM notificacion 
       WHERE (usuario_id = $1 OR usuario_id IS NULL) AND leido = false`, [userId]);
        return result.rows[0]?.count || 0;
    }
    static async markAsRead(id, userId) {
        const result = await db_1.pool.query(`UPDATE notificacion SET leido = true WHERE id = $1 AND (usuario_id = $2 OR usuario_id IS NULL)`, [id, userId]);
        return (result.rowCount ?? 0) > 0;
    }
    static async markAllAsRead(userId) {
        await db_1.pool.query(`UPDATE notificacion SET leido = true WHERE (usuario_id = $1 OR usuario_id IS NULL)`, [userId]);
    }
    static async getAdminEmails() {
        const result = await db_1.pool.query(`
      SELECT u.email 
      FROM usuario u 
      JOIN rol r ON u.rol_id = r.id 
      WHERE r.nombre = 'Administrador'
    `);
        return result.rows.map(r => r.email);
    }
}
exports.NotificacionModel = NotificacionModel;
