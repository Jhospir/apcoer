"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsuarioModel = void 0;
const db_1 = require("../db");
class UsuarioModel {
    static async getRoleIdByName(roleName) {
        const result = await db_1.pool.query('SELECT id FROM rol WHERE nombre = $1', [roleName]);
        if (result.rows.length === 0)
            return null;
        return result.rows[0].id;
    }
    static async getRoleNameById(roleId) {
        const result = await db_1.pool.query('SELECT nombre FROM rol WHERE id = $1', [roleId]);
        if (result.rows.length === 0)
            return null;
        return result.rows[0].nombre;
    }
    static async createSocioTransaction(data) {
        const client = await db_1.pool.connect();
        try {
            await client.query('BEGIN');
            const rolResult = await client.query('SELECT id FROM rol WHERE nombre = $1', ['Socio']);
            if (rolResult.rows.length === 0) {
                throw new Error('Rol de Socio no encontrado en la base de datos');
            }
            const rolId = rolResult.rows[0].id;
            const userResult = await client.query(`INSERT INTO usuario (nombre, ci, telefono, email, password_hash, rol_id)
         VALUES ($1, $2, $3, $4, crypt($5, gen_salt('bf')), $6) RETURNING id`, [data.nombre, data.ci || null, data.telefono || null, data.email, data.passwordPlain, rolId]);
            const usuarioId = userResult.rows[0].id;
            const socioResult = await client.query(`INSERT INTO socio (usuario_id, sindicato) VALUES ($1, $2) RETURNING id`, [usuarioId, data.sindicato]);
            await client.query('COMMIT');
            return {
                id: socioResult.rows[0].id,
                usuario_id: usuarioId,
                nombre: data.nombre,
                email: data.email,
                sindicato: data.sindicato
            };
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    static async getAllSocios() {
        const result = await db_1.pool.query(`
      SELECT 
        s.id AS socio_id,
        u.id AS usuario_id,
        u.nombre,
        u.ci,
        u.telefono,
        u.email,
        s.sindicato,
        s.fecha_ingreso
      FROM socio s
      JOIN usuario u ON s.usuario_id = u.id
      ORDER BY s.fecha_ingreso DESC, u.nombre ASC
    `);
        return result.rows;
    }
    static async getAllRoles() {
        const result = await db_1.pool.query('SELECT id, nombre FROM rol ORDER BY id ASC');
        return result.rows;
    }
    static async getAllUsuarios() {
        const result = await db_1.pool.query(`
      SELECT u.id, u.nombre, u.ci, u.telefono, u.email, r.nombre as rol, s.sindicato, s.fecha_ingreso, s.id as socio_id 
      FROM usuario u 
      JOIN rol r ON u.rol_id = r.id 
      LEFT JOIN socio s ON u.id = s.usuario_id
      ORDER BY u.id DESC
    `);
        return result.rows;
    }
    static async createUsuarioGeneric(data) {
        const client = await db_1.pool.connect();
        try {
            await client.query('BEGIN');
            const rolResult = await client.query('SELECT nombre FROM rol WHERE id = $1', [data.rolId]);
            if (rolResult.rows.length === 0) {
                throw new Error('El rol seleccionado no existe');
            }
            const rolNombre = rolResult.rows[0].nombre;
            const isSocio = rolNombre === 'Socio';
            if (isSocio && !data.sindicato) {
                throw new Error('El sindicato es requerido para registrar a un Socio');
            }
            const userResult = await client.query(`INSERT INTO usuario (nombre, ci, telefono, email, password_hash, rol_id)
         VALUES ($1, $2, $3, $4, crypt($5, gen_salt('bf')), $6) RETURNING id`, [data.nombre, data.ci || null, data.telefono || null, data.email, data.passwordPlain, data.rolId]);
            const usuarioId = userResult.rows[0].id;
            if (isSocio) {
                await client.query(`INSERT INTO socio (usuario_id, sindicato, fecha_ingreso) VALUES ($1, $2, COALESCE($3, CURRENT_DATE))`, [usuarioId, data.sindicato, data.fecha_ingreso || null]);
            }
            await client.query('COMMIT');
            return {
                id: usuarioId,
                nombre: data.nombre,
                email: data.email,
                rol: rolNombre
            };
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    static async getAllPermisos() {
        const result = await db_1.pool.query('SELECT * FROM permiso ORDER BY id ASC');
        return result.rows;
    }
    static async getUserPermisos(userId) {
        const result = await db_1.pool.query('SELECT permiso_id FROM usuario_permiso WHERE usuario_id = $1', [userId]);
        return result.rows.map(r => r.permiso_id);
    }
    static async updateUserRol(userId, rolId, socioData) {
        const client = await db_1.pool.connect();
        try {
            await client.query('BEGIN');
            const rolResult = await client.query('SELECT nombre FROM rol WHERE id = $1', [rolId]);
            if (rolResult.rows.length === 0)
                throw new Error('Rol no existe');
            const rolNombre = rolResult.rows[0].nombre;
            const isSocio = rolNombre === 'Socio';
            if (isSocio && (!socioData || !socioData.sindicato)) {
                throw new Error('Sindicato requerido para rol Socio');
            }
            await client.query('UPDATE usuario SET rol_id = $1 WHERE id = $2', [rolId, userId]);
            const socioExist = await client.query('SELECT id FROM socio WHERE usuario_id = $1', [userId]);
            if (isSocio) {
                if (socioExist.rows.length > 0) {
                    await client.query('UPDATE socio SET sindicato = $1, fecha_ingreso = COALESCE($2, fecha_ingreso) WHERE usuario_id = $3', [socioData?.sindicato, socioData?.fecha_ingreso || null, userId]);
                }
                else {
                    await client.query('INSERT INTO socio (usuario_id, sindicato, fecha_ingreso) VALUES ($1, $2, COALESCE($3, CURRENT_DATE))', [userId, socioData?.sindicato, socioData?.fecha_ingreso || null]);
                }
            }
            else {
                if (socioExist.rows.length > 0) {
                    try {
                        await client.query('DELETE FROM socio WHERE usuario_id = $1', [userId]);
                    }
                    catch (e) {
                        throw new Error('No se puede remover el rol de Socio porque el usuario ya tiene parcelas o entregas registradas.');
                    }
                }
            }
            await client.query('COMMIT');
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    static async updateUserPermisos(userId, permisosIds) {
        const client = await db_1.pool.connect();
        try {
            await client.query('BEGIN');
            await client.query('DELETE FROM usuario_permiso WHERE usuario_id = $1', [userId]);
            if (permisosIds.length > 0) {
                const values = permisosIds.map((pId) => `(${userId}, ${pId})`).join(', ');
                await client.query(`INSERT INTO usuario_permiso (usuario_id, permiso_id) VALUES ${values}`);
            }
            await client.query('COMMIT');
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
}
exports.UsuarioModel = UsuarioModel;
