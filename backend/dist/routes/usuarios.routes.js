"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = require("../db");
const authJWT_1 = require("../middlewares/authJWT");
const router = (0, express_1.Router)();
// RF-01: Registro de Socio
// POST /api/usuarios/socios
router.post('/socios', authJWT_1.verifyToken, authJWT_1.isAdmin, async (req, res) => {
    const { nombre, ci, telefono, email, password, sindicato } = req.body;
    if (!nombre || !email || !password || !sindicato) {
        res.status(400).json({ error: 'Nombre, email, password y sindicato son requeridos' });
        return;
    }
    const client = await db_1.pool.connect();
    try {
        // Iniciar transacción
        await client.query('BEGIN');
        // 1. Obtener ID del rol "Socio"
        const rolResult = await client.query('SELECT id FROM rol WHERE nombre = $1', ['Socio']);
        if (rolResult.rows.length === 0) {
            throw new Error('Rol de Socio no encontrado en la base de datos');
        }
        const rolId = rolResult.rows[0].id;
        // 2. Crear usuario
        const userResult = await client.query(`INSERT INTO usuario (nombre, ci, telefono, email, password_hash, rol_id)
       VALUES ($1, $2, $3, $4, crypt($5, gen_salt('bf')), $6) RETURNING id`, [nombre, ci, telefono, email, password, rolId]);
        const usuarioId = userResult.rows[0].id;
        // 3. Crear registro en socio
        const socioResult = await client.query(`INSERT INTO socio (usuario_id, sindicato) VALUES ($1, $2) RETURNING id`, [usuarioId, sindicato]);
        // Confirmar transacción
        await client.query('COMMIT');
        res.status(201).json({
            message: 'Socio registrado exitosamente',
            socio: {
                id: socioResult.rows[0].id,
                usuario_id: usuarioId,
                nombre,
                email,
                sindicato
            }
        });
    }
    catch (error) {
        await client.query('ROLLBACK');
        console.error('Error al registrar socio:', error);
        // Manejo de errores de unicidad
        if (error.code === '23505') {
            res.status(400).json({ error: 'El email o CI ya está registrado' });
            return;
        }
        res.status(500).json({ error: 'Error interno del servidor' });
    }
    finally {
        client.release();
    }
});
// GET /api/usuarios/socios
// Obtener lista de todos los socios
router.get('/socios', authJWT_1.verifyToken, authJWT_1.isAdmin, async (req, res) => {
    try {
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
        res.json(result.rows);
    }
    catch (error) {
        console.error('Error al obtener la lista de socios:', error);
        res.status(500).json({ error: 'Error interno del servidor al obtener socios' });
    }
});
exports.default = router;
