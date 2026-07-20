"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrazabilidadModel = void 0;
const db_1 = require("../db");
const QUIMICOS_PROHIBIDOS = ['glifosato', 'paraquat', 'clorpirifos', 'cipermetrina'];
class TrazabilidadModel {
    static async registrarInsumoTransaction(data, tecnicoId) {
        const client = await db_1.pool.connect();
        try {
            await client.query('BEGIN');
            // 1. Validar que no sea químico prohibido
            const insumoNormalizado = data.nombre_insumo.toLowerCase();
            const esProhibido = QUIMICOS_PROHIBIDOS.some(q => insumoNormalizado.includes(q));
            // 2. Registrar el insumo
            await client.query(`INSERT INTO insumo_organico (trazabilidad_id, nombre, fecha_aplicacion, tecnico_id)
         VALUES ($1, $2, $3, $4)`, [data.trazabilidad_id, data.nombre_insumo, data.fecha_aplicacion, tecnicoId]);
            // 3. Si es prohibido, actualizar estado_organico a false en trazabilidad y parcela
            let mensaje = 'Insumo orgánico registrado correctamente';
            let estado_organico = true;
            if (esProhibido) {
                const trazResult = await client.query(`UPDATE trazabilidad SET estado_organico = false WHERE id = $1 RETURNING parcela_id`, [data.trazabilidad_id]);
                if (trazResult.rows.length > 0) {
                    const parcela_id = trazResult.rows[0].parcela_id;
                    await client.query(`UPDATE parcela SET estado_organico = false WHERE id = $1`, [parcela_id]);
                }
                mensaje = 'ALERTA: Se detectó insumo prohibido. Estado orgánico revocado para este lote y parcela.';
                estado_organico = false;
            }
            await client.query('COMMIT');
            return { message: mensaje, estado_organico };
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    static async getAllTrazabilidad() {
        const result = await db_1.pool.query(`
      SELECT 
        t.id as trazabilidad_id,
        t.estado_organico,
        t.certificacion_id,
        e.id as entrega_id,
        e.peso_kg,
        e.calidad,
        e.fecha_entrega,
        e.tipo_cacao,
        e.codigo_qr,
        p.id as parcela_id,
        p.codigo as parcela_codigo,
        p.variedad,
        p.anio_plantacion,
        p.etapa,
        u_socio.nombre as socio_nombre
      FROM trazabilidad t
      JOIN entrega e ON t.entrega_id = e.id
      JOIN parcela p ON t.parcela_id = p.id
      JOIN socio s ON p.socio_id = s.id
      JOIN usuario u_socio ON s.usuario_id = u_socio.id
      ORDER BY e.fecha_entrega DESC
    `);
        return result.rows;
    }
    static async getInsumosByTrazabilidadId(trazabilidadId) {
        const result = await db_1.pool.query(`SELECT io.id, io.nombre, io.fecha_aplicacion, u.nombre as tecnico_nombre
       FROM insumo_organico io
       JOIN usuario u ON io.tecnico_id = u.id
       WHERE io.trazabilidad_id = $1
       ORDER BY io.fecha_aplicacion DESC`, [trazabilidadId]);
        return result.rows;
    }
}
exports.TrazabilidadModel = TrazabilidadModel;
