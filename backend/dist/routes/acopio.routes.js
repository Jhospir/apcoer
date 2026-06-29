"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = require("../db");
const authJWT_1 = require("../middlewares/authJWT");
const qrcode_1 = __importDefault(require("qrcode"));
const router = (0, express_1.Router)();
// RF-02: Registro Parcela Georreferenciada
// POST /api/acopio/parcelas
// Asumimos que también el Acopiador o Tecnico lo puede registrar, temporalmente usamos verifyToken
router.post('/parcelas', authJWT_1.verifyToken, async (req, res) => {
    const { socio_id, codigo, lat, lng, hectareas } = req.body;
    if (!socio_id || !codigo || lat === undefined || lng === undefined || !hectareas) {
        res.status(400).json({ error: 'socio_id, codigo, lat, lng y hectareas son obligatorios' });
        return;
    }
    try {
        const result = await db_1.pool.query(`INSERT INTO parcela (socio_id, codigo, geolocalizacion, hectareas) 
       VALUES ($1, $2, ST_SetSRID(ST_MakePoint($3, $4), 4326), $5) RETURNING id, codigo`, [socio_id, codigo, lng, lat, hectareas]);
        res.status(201).json({
            message: 'Parcela registrada exitosamente',
            parcela: result.rows[0]
        });
    }
    catch (error) {
        console.error('Error al registrar parcela:', error);
        if (error.code === '23505') {
            res.status(400).json({ error: 'El código de parcela ya existe' });
            return;
        }
        res.status(500).json({ error: 'Error interno del servidor al crear parcela' });
    }
});
// RF-10: Registro Entrega + Generación QR
// POST /api/acopio/entregas
// Solo rol Acopiador puede ejecutar.
router.post('/entregas', authJWT_1.verifyToken, authJWT_1.isAcopiador, async (req, res) => {
    const authReq = req;
    const { socio_id, parcela_id, peso_kg, calidad } = req.body;
    const acopiador_id = authReq.user?.id; // Extraido del JWT
    if (!socio_id || !parcela_id || !peso_kg || !calidad) {
        res.status(400).json({ error: 'socio_id, parcela_id, peso_kg y calidad son obligatorios' });
        return;
    }
    const client = await db_1.pool.connect();
    try {
        await client.query('BEGIN');
        // 1. Valida socio y parcela
        const parcelaResult = await client.query('SELECT id FROM parcela WHERE id = $1 AND socio_id = $2', [parcela_id, socio_id]);
        if (parcelaResult.rows.length === 0) {
            throw new Error('La parcela no existe o no pertenece al socio indicado');
        }
        // 2. Crea entrega (con código QR temporal para generar el ID, y luego se actualiza)
        const entregaResult = await client.query(`INSERT INTO entrega (socio_id, acopiador_id, parcela_id, peso_kg, calidad)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`, [socio_id, acopiador_id, parcela_id, peso_kg, calidad]);
        const entrega_id = entregaResult.rows[0].id;
        // 3. Genera codigo_qr = APCOER-{entrega_id}-{Date.now()}
        const codigo_qr = `APCOER-${entrega_id}-${Date.now()}`;
        await client.query('UPDATE entrega SET codigo_qr = $1 WHERE id = $2', [codigo_qr, entrega_id]);
        // Generar imagen QR en base64 para retornar en la respuesta
        const qr_url = await qrcode_1.default.toDataURL(codigo_qr);
        // 4. Crea registro en tabla trazabilidad vinculado
        await client.query(`INSERT INTO trazabilidad (entrega_id, parcela_id) VALUES ($1, $2)`, [entrega_id, parcela_id]);
        await client.query('COMMIT');
        // 5. Retorna entrega + qr_url
        res.status(201).json({
            message: 'Entrega registrada exitosamente',
            entrega: {
                id: entrega_id,
                socio_id,
                parcela_id,
                peso_kg,
                calidad,
                codigo_qr
            },
            qr_url
        });
    }
    catch (error) {
        await client.query('ROLLBACK');
        console.error('Error al registrar entrega:', error);
        if (error.message === 'La parcela no existe o no pertenece al socio indicado') {
            res.status(400).json({ error: error.message });
            return;
        }
        res.status(500).json({ error: 'Error interno del servidor al crear entrega' });
    }
    finally {
        client.release();
    }
});
exports.default = router;
