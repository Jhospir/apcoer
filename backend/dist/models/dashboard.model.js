"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardModel = void 0;
const db_1 = require("../db");
class DashboardModel {
    static async getAdminStats() {
        // Consulta 1: Total de Socios
        const sociosRes = await db_1.pool.query('SELECT count(*) as total FROM socio');
        const totalSocios = parseInt(sociosRes.rows[0].total) || 0;
        // Consulta 2: Total de Parcelas
        const parcelasRes = await db_1.pool.query('SELECT count(*) as total FROM parcela');
        const totalParcelas = parseInt(parcelasRes.rows[0].total) || 0;
        // Consulta 3: Acopio del Mes Actual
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
        return {
            totalSocios,
            totalParcelas,
            acopioMensualTN,
            ordenesActivas
        };
    }
    static async getChartStats() {
        // 1. Acopio por mes (últimos 6 meses)
        const acopioMesRes = await db_1.pool.query(`
      SELECT 
        to_char(fecha_entrega, 'Month') as mes,
        COALESCE(SUM(peso_kg), 0) as total_kg
      FROM entrega
      WHERE fecha_entrega >= NOW() - INTERVAL '6 months'
      GROUP BY to_char(fecha_entrega, 'Month'), date_trunc('month', fecha_entrega)
      ORDER BY date_trunc('month', fecha_entrega) ASC
    `);
        // 2. Acopio por variedad de cacao
        const variedadRes = await db_1.pool.query(`
      SELECT 
        tipo_cacao,
        COALESCE(SUM(peso_kg), 0) as total_kg
      FROM entrega
      GROUP BY tipo_cacao
    `);
        return {
            acopioPorMes: acopioMesRes.rows.map(r => ({
                mes: r.mes.trim(),
                total_kg: parseFloat(r.total_kg) || 0
            })),
            acopioPorVariedad: variedadRes.rows.map(r => ({
                variedad: r.tipo_cacao,
                total_kg: parseFloat(r.total_kg) || 0
            }))
        };
    }
}
exports.DashboardModel = DashboardModel;
