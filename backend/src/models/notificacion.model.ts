import { pool } from '../db';

export interface Notificacion {
  id: number;
  usuario_id?: number | null;
  titulo: string;
  mensaje: string;
  tipo: string;
  leido: boolean;
  link: string;
  fecha_creacion: Date;
}

export class NotificacionModel {
  static async createNotificacion(data: {
    usuario_id?: number | null;
    titulo: string;
    mensaje: string;
    tipo?: string;
    link?: string;
  }): Promise<Notificacion> {
    const result = await pool.query(
      `INSERT INTO notificacion (usuario_id, titulo, mensaje, tipo, link)
       VALUES ($1, $2, $3, COALESCE($4, 'COMPRA_PENDIENTE'), COALESCE($5, '/dashboard/admin/ordenes'))
       RETURNING *`,
      [data.usuario_id || null, data.titulo, data.mensaje, data.tipo || 'COMPRA_PENDIENTE', data.link || '/dashboard/admin/ordenes']
    );
    return result.rows[0];
  }

  static async createAdminNotification(data: {
    titulo: string;
    mensaje: string;
    tipo?: string;
    link?: string;
  }): Promise<void> {
    // Buscar todos los IDs de administradores
    const adminRoleRes = await pool.query(`SELECT id FROM rol WHERE nombre = 'Administrador'`);
    if (adminRoleRes.rows.length === 0) return;
    const adminRoleId = adminRoleRes.rows[0].id;

    const adminsRes = await pool.query(`SELECT id FROM usuario WHERE rol_id = $1`, [adminRoleId]);
    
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

  static async getNotificacionesByUser(userId: number): Promise<Notificacion[]> {
    const result = await pool.query(
      `SELECT * FROM notificacion 
       WHERE usuario_id = $1 OR usuario_id IS NULL 
       ORDER BY fecha_creacion DESC LIMIT 30`,
      [userId]
    );
    return result.rows;
  }

  static async getUnreadCountByUser(userId: number): Promise<number> {
    const result = await pool.query(
      `SELECT COUNT(*)::int AS count FROM notificacion 
       WHERE (usuario_id = $1 OR usuario_id IS NULL) AND leido = false`,
      [userId]
    );
    return result.rows[0]?.count || 0;
  }

  static async markAsRead(id: number, userId: number): Promise<boolean> {
    const result = await pool.query(
      `UPDATE notificacion SET leido = true WHERE id = $1 AND (usuario_id = $2 OR usuario_id IS NULL)`,
      [id, userId]
    );
    return (result.rowCount ?? 0) > 0;
  }

  static async markAllAsRead(userId: number): Promise<void> {
    await pool.query(
      `UPDATE notificacion SET leido = true WHERE (usuario_id = $1 OR usuario_id IS NULL)`,
      [userId]
    );
  }

  static async getAdminEmails(): Promise<string[]> {
    const result = await pool.query(`
      SELECT u.email 
      FROM usuario u 
      JOIN rol r ON u.rol_id = r.id 
      WHERE r.nombre = 'Administrador'
    `);
    return result.rows.map(r => r.email);
  }
}
