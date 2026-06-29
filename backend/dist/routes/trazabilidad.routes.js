"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = require("../db");
const authJWT_1 = require("../middlewares/authJWT");
const router = (0, express_1.Router)();
// Lista básica de químicos prohibidos (puede moverse a BD en el futuro)
const QUIMICOS_PROHIBIDOS = ['glifosato', 'paraquat', 'clorpirifos', 'cipermetrina'];
// HU-10: Auditoría Insumos Orgánicos
// POST /api/trazabilidad/insumos
// Solo rol Tecnico. Valida que no sea químico prohibido. Actualiza estado_organico.
router.post('/insumos', authJWT_1.verifyToken, authJWT_1.isTecnico, async (req, res) => {
    const authReq = req;
    const { trazabilidad_id, nombre_insumo, fecha_aplicacion, cantidad } = req.body;
    const tecnico_id = authReq.user?.id; // Extraído del JWT
    if (!trazabilidad_id || !nombre_insumo || !fecha_aplicacion || cantidad === undefined) {
        res.status(400).json({ error: 'trazabilidad_id, nombre_insumo, fecha_aplicacion y cantidad son requeridos' });
        return;
    }
    const client = await db_1.pool.connect();
    try {
        await client.query('BEGIN');
        // 1. Validar que no sea químico prohibido
        const insumoNormalizado = nombre_insumo.toLowerCase();
        const esProhibido = QUIMICOS_PROHIBIDOS.some(q => insumoNormalizado.includes(q));
        // 2. Registrar el insumo
        await client.query(`INSERT INTO insumo_organico (trazabilidad_id, nombre, fecha_aplicacion, tecnico_id)
       VALUES ($1, $2, $3, $4)`, [trazabilidad_id, nombre_insumo, fecha_aplicacion, tecnico_id]);
        // 3. Si es prohibido, actualizar estado_organico a false en trazabilidad y parcela
        let mensaje = 'Insumo orgánico registrado correctamente';
        let estado_organico = true;
        if (esProhibido) {
            // Actualiza trazabilidad
            const trazResult = await client.query(`UPDATE trazabilidad SET estado_organico = false WHERE id = $1 RETURNING parcela_id`, [trazabilidad_id]);
            if (trazResult.rows.length > 0) {
                const parcela_id = trazResult.rows[0].parcela_id;
                // Actualiza parcela
                await client.query(`UPDATE parcela SET estado_organico = false WHERE id = $1`, [parcela_id]);
            }
            mensaje = 'ALERTA: Se detectó insumo prohibido. Estado orgánico revocado para este lote y parcela.';
            estado_organico = false;
        }
        await client.query('COMMIT');
        res.status(201).json({
            message: mensaje,
            estado_organico
        });
    }
    catch (error) {
        await client.query('ROLLBACK');
        console.error('Error al registrar insumo:', error);
        res.status(500).json({ error: 'Error interno del servidor al registrar insumo' });
    }
    finally {
        client.release();
    }
});
exports.default = router;
