import { pool } from '../db';

export interface UserDB {
  id: number;
  nombre: string;
  email: string;
  rol: string;
  foto_perfil?: string;
  ci?: string;
  telefono?: string;
}

export class AuthModel {
  static async verifyCredentials(email: string, passwordPlain: string): Promise<UserDB | null> {
    const result = await pool.query(
      `SELECT u.id, u.nombre, u.email, u.foto_perfil, u.ci, u.telefono, r.nombre as rol 
       FROM usuario u 
       JOIN rol r ON u.rol_id = r.id 
       WHERE u.email = $1 AND u.password_hash = crypt($2, u.password_hash)`,
      [email, passwordPlain]
    );

    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  static async checkEmailExists(email: string, excludeUserId?: number): Promise<boolean> {
    let query = 'SELECT id FROM usuario WHERE email = $1';
    const params = [email];
    if (excludeUserId !== undefined) {
      query += ' AND id != $2';
      params.push(excludeUserId as any);
    }
    const result = await pool.query(query, params);
    return result.rows.length > 0;
  }

  static async checkCIExists(ci: string, excludeUserId?: number): Promise<boolean> {
    let query = 'SELECT id FROM usuario WHERE ci = $1';
    const params = [ci];
    if (excludeUserId !== undefined) {
      query += ' AND id != $2';
      params.push(excludeUserId as any);
    }
    const result = await pool.query(query, params);
    return result.rows.length > 0;
  }

  static async getUserById(userId: number): Promise<UserDB | null> {
    const result = await pool.query(
      `SELECT u.id, u.nombre, u.email, u.foto_perfil, u.ci, u.telefono, r.nombre as rol 
       FROM usuario u 
       JOIN rol r ON u.rol_id = r.id 
       WHERE u.id = $1`,
      [userId]
    );
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  static async updateUserProfile(
    userId: number,
    data: {
      nombre: string;
      email: string;
      ci?: string;
      telefono?: string;
      foto_perfil?: string;
      password?: string;
    }
  ): Promise<void> {
    const { nombre, email, ci, telefono, foto_perfil, password } = data;
    let query = 'UPDATE usuario SET nombre = $1, email = $2, ci = $3, telefono = $4, foto_perfil = $5';
    const params = [nombre, email, ci || null, telefono || null, foto_perfil || null];

    if (password && password.trim() !== '') {
      query += `, password_hash = crypt($6, gen_salt('bf')) WHERE id = $7`;
      params.push(password);
      params.push(userId as any);
    } else {
      query += ' WHERE id = $6';
      params.push(userId as any);
    }

    await pool.query(query, params);
  }

  static async getRoleIdByName(roleName: string): Promise<number | null> {
    const result = await pool.query('SELECT id FROM rol WHERE nombre = $1', [roleName]);
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0].id;
  }

  static async registerClientUser(data: {
    nombre: string;
    email: string;
    passwordPlain: string;
    rolId: number;
    ci?: string;
    telefono?: string;
  }): Promise<{ id: number; nombre: string; email: string; ci?: string; telefono?: string }> {
    const { nombre, email, passwordPlain, rolId, ci, telefono } = data;
    const result = await pool.query(
      `INSERT INTO usuario (nombre, email, password_hash, rol_id, ci, telefono)
       VALUES ($1, $2, crypt($3, gen_salt('bf')), $4, $5, $6)
       RETURNING id, nombre, email, ci, telefono`,
      [nombre, email, passwordPlain, rolId, ci || null, telefono || null]
    );
    return result.rows[0];
  }
}
