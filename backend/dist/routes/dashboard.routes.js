"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = require("../db");
const router = (0, express_1.Router)();
router.get('/admin/stats', async (req, res) => {
    try {
        // Consulta 1: Total de Socios
        const sociosRes = await db_1.pool.query('SELECT count(*) as total FROM socio');
        const totalSocios = parseInt(sociosRes.rows[0].total) || 0;
        // Consulta 2: Total de Parcelas
        const parcelasRes = await db_1.pool.query('SELECT count(*) as total FROM parcela');
        const totalParcelas = parseInt(parcelasRes.rows[0].total) || 0;
        // Consulta 3: Acopio del Mes Actual (en TN, sabiendo que la DB guarda kg)
        const acopioRes = await db_1.pool.query(`
      SELECT COALESCE(SUM(peso_kg), 0) as total_kg 
      FROM entrega 
      WHERE extract(month from fecha_entrega) = extract(month from current_date) 
        AND extract(year from fecha_entrega) = extract(year from current_date)
    `);
        const totalKg = parseFloat(acopioRes.rows[0].total_kg) || 0;
        const acopioMensualTN = totalKg / 1000;
        // Consulta 4: Órdenes Activas
        const ordenesRes = await db_1.pool.query("SELECT count(*) as total FROM orden WHERE estado = 'PENDIENTE'");
        const ordenesActivas = parseInt(ordenesRes.rows[0].total) || 0;
        res.json({
            totalSocios,
            totalParcelas,
            acopioMensualTN,
            ordenesActivas
        });
    }
    catch (error) {
        console.error('Error obteniendo estadísticas del dashboard:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});
exports.default = router;
