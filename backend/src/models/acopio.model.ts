import { pool } from '../db';

export class AcopioModel {
  static async createParcela(data: {
    socio_id: number;
    codigo: string;
    lat: number;
    lng: number;
    hectareas: number;
    variedad?: string;
    anio_plantacion?: number;
    etapa?: string;
  }): Promise<any> {
    const result = await pool.query(
      `INSERT INTO parcela (socio_id, codigo, geolocalizacion, hectareas, variedad, anio_plantacion, etapa) 
       VALUES ($1, $2, ST_SetSRID(ST_MakePoint($3, $4), 4326), $5, $6, $7, $8) RETURNING id, codigo`,
      [
        data.socio_id,
        data.codigo,
        data.lng,
        data.lat,
        data.hectareas,
        data.variedad || 'Cacao Criollo',
        data.anio_plantacion || 2024,
        data.etapa || 'Desarrollo vegetativo'
      ]
    );
    return result.rows[0];
  }

  static async registrarEntregaTransaction(
    data: {
      socio_id: number;
      parcela_id: number;
      peso_kg: number;
      calidad: string;
      tipo_cacao: string;
      precio_compra: number;
      total_pago: number;
      producto_id?: number;
    },
    acopiadorId: number
  ): Promise<{ id: number; codigo_qr: string }> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Validar socio y parcela
      const parcelaResult = await client.query(
        'SELECT id FROM parcela WHERE id = $1 AND socio_id = $2', 
        [data.parcela_id, data.socio_id]
      );
      
      if (parcelaResult.rows.length === 0) {
        throw new Error('La parcela no existe o no pertenece al socio indicado');
      }

      // 2. Crear entrega
      const entregaResult = await client.query(
        `INSERT INTO entrega (socio_id, acopiador_id, parcela_id, peso_kg, calidad, tipo_cacao, precio_compra, total_pago, producto_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
        [
          data.socio_id,
          acopiadorId,
          data.parcela_id,
          data.peso_kg,
          data.calidad,
          data.tipo_cacao,
          data.precio_compra,
          data.total_pago,
          data.producto_id || null
        ]
      );
      const entrega_id = entregaResult.rows[0].id;

      // 3. Generar y guardar codigo_qr
      const codigo_qr = `APCOER-${entrega_id}-${Date.now()}`;
      await client.query(
        'UPDATE entrega SET codigo_qr = $1 WHERE id = $2',
        [codigo_qr, entrega_id]
      );

      // 4. Crear registro en trazabilidad
      await client.query(
        `INSERT INTO trazabilidad (entrega_id, parcela_id) VALUES ($1, $2)`,
        [entrega_id, data.parcela_id]
      );

      // 5. Actualizar stock del producto si aplica
      if (data.producto_id) {
        await client.query(
          'UPDATE producto SET stock_kg = stock_kg + $1 WHERE id = $2',
          [parseFloat(data.peso_kg as any), data.producto_id]
        );
      }

      await client.query('COMMIT');
      return { id: entrega_id, codigo_qr };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async getAllEntregas(): Promise<any[]> {
    const result = await pool.query(`
      SELECT e.id, e.peso_kg, e.calidad, e.codigo_qr, e.fecha_entrega,
             e.tipo_cacao, e.precio_compra, e.total_pago, e.producto_id,
             u_socio.nombre AS socio_nombre,
             p.codigo AS parcela_codigo,
             u_acopiador.nombre AS acopiador_nombre,
             prod.nombre AS producto_nombre
      FROM entrega e
      JOIN socio s ON e.socio_id = s.id
      JOIN usuario u_socio ON s.usuario_id = u_socio.id
      JOIN parcela p ON e.parcela_id = p.id
      JOIN usuario u_acopiador ON e.acopiador_id = u_acopiador.id
      LEFT JOIN producto prod ON e.producto_id = prod.id
      ORDER BY e.fecha_entrega DESC
    `);
    return result.rows;
  }

  static async anularEntregaTransaction(id: number): Promise<void> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const oldResult = await client.query(
        'SELECT peso_kg, producto_id FROM entrega WHERE id = $1',
        [id]
      );
      
      if (oldResult.rows.length === 0) {
        throw new Error('Entrega no encontrada');
      }

      const oldPeso = parseFloat(oldResult.rows[0].peso_kg);
      const oldProductId = oldResult.rows[0].producto_id;
      if (oldProductId) {
        await client.query(
          'UPDATE producto SET stock_kg = stock_kg - $1 WHERE id = $2',
          [oldPeso, oldProductId]
        );
      }

      await client.query('DELETE FROM trazabilidad WHERE entrega_id = $1', [id]);
      await client.query('DELETE FROM entrega WHERE id = $1', [id]);

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async actualizarEntregaTransaction(
    id: number,
    data: {
      socio_id: number;
      parcela_id: number;
      peso_kg: number;
      calidad: string;
      tipo_cacao: string;
      precio_compra: number;
      total_pago: number;
      producto_id?: number;
    }
  ): Promise<void> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Validar socio y parcela
      const parcelaResult = await client.query(
        'SELECT id FROM parcela WHERE id = $1 AND socio_id = $2', 
        [data.parcela_id, data.socio_id]
      );
      
      if (parcelaResult.rows.length === 0) {
        throw new Error('La parcela no existe o no pertenece al socio indicado');
      }

      // Get old weight and product_id
      const oldResult = await client.query(
        'SELECT peso_kg, producto_id FROM entrega WHERE id = $1',
        [id]
      );
      if (oldResult.rows.length === 0) {
        throw new Error('Entrega no encontrada');
      }
      const oldPeso = parseFloat(oldResult.rows[0].peso_kg);
      const oldProductId = oldResult.rows[0].producto_id;

      // Update entrega
      const updateResult = await client.query(
        `UPDATE entrega 
         SET socio_id = $1, parcela_id = $2, peso_kg = $3, calidad = $4, tipo_cacao = $5, precio_compra = $6, total_pago = $7, producto_id = $8
         WHERE id = $9 RETURNING id`,
        [data.socio_id, data.parcela_id, data.peso_kg, data.calidad, data.tipo_cacao, data.precio_compra, data.total_pago, data.producto_id || null, id]
      );

      if (updateResult.rows.length === 0) {
        throw new Error('Entrega no encontrada');
      }

      // Adjust stock
      if (oldProductId) {
        await client.query(
          'UPDATE producto SET stock_kg = stock_kg - $1 WHERE id = $2',
          [oldPeso, oldProductId]
        );
      }
      if (data.producto_id) {
        await client.query(
          'UPDATE producto SET stock_kg = stock_kg + $1 WHERE id = $2',
          [parseFloat(data.peso_kg as any), data.producto_id]
        );
      }

      // Actualizar parcela_id en trazabilidad
      await client.query(
        `UPDATE trazabilidad 
         SET parcela_id = $1 
         WHERE entrega_id = $2`,
        [data.parcela_id, id]
      );

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async getEntregaQR(id: number): Promise<string | null> {
    const result = await pool.query('SELECT codigo_qr FROM entrega WHERE id = $1', [id]);
    if (result.rows.length === 0) return null;
    return result.rows[0].codigo_qr;
  }

  static async getAllParcelas(): Promise<any[]> {
    const result = await pool.query(`
      SELECT p.id, p.socio_id, p.codigo, p.hectareas, p.estado_organico,
             p.variedad, p.anio_plantacion, p.etapa,
             ST_X(p.geolocalizacion::geometry) as lng, 
             ST_Y(p.geolocalizacion::geometry) as lat,
             u.nombre as socio_nombre
      FROM parcela p
      JOIN socio s ON p.socio_id = s.id
      JOIN usuario u ON s.usuario_id = u.id
      ORDER BY p.id DESC
    `);
    return result.rows;
  }

  static async updateParcela(
    id: number,
    data: {
      codigo: string;
      hectareas: number;
      estado_organico: boolean;
      variedad?: string;
      anio_plantacion?: number;
      etapa?: string;
      lat?: number;
      lng?: number;
    }
  ): Promise<void> {
    let query = `
      UPDATE parcela 
      SET codigo = $1, hectareas = $2, estado_organico = $3, variedad = $4, anio_plantacion = $5, etapa = $6
    `;
    const params: any[] = [
      data.codigo, 
      data.hectareas, 
      data.estado_organico, 
      data.variedad || 'Cacao Criollo', 
      data.anio_plantacion || 2024, 
      data.etapa || 'Desarrollo vegetativo'
    ];
    
    if (data.lat !== undefined && data.lng !== undefined) {
      query += `, geolocalizacion = ST_SetSRID(ST_MakePoint($7, $8), 4326)`;
      params.push(data.lng, data.lat);
    }
    
    query += ` WHERE id = $${params.length + 1}`;
    params.push(id);

    await pool.query(query, params);
  }

  static async deleteParcela(id: number): Promise<void> {
    await pool.query('DELETE FROM parcela WHERE id = $1', [id]);
  }

  static async getParcelasBySocioUsuarioId(usuarioId: number): Promise<any[]> {
    const result = await pool.query(`
      SELECT p.id, p.codigo, p.hectareas, p.estado_organico,
             p.variedad, p.anio_plantacion, p.etapa,
             ST_X(p.geolocalizacion::geometry) as lng, 
             ST_Y(p.geolocalizacion::geometry) as lat
      FROM parcela p
      JOIN socio s ON p.socio_id = s.id
      WHERE s.usuario_id = $1
      ORDER BY p.id DESC
    `, [usuarioId]);
    return result.rows;
  }

  static async getEntregasBySocioUsuarioId(usuarioId: number): Promise<any[]> {
    const result = await pool.query(`
      SELECT e.id, e.peso_kg, e.calidad, e.codigo_qr, e.fecha_entrega,
             e.tipo_cacao, e.precio_compra, e.total_pago,
             p.codigo as parcela_codigo,
             u_acopiador.nombre as acopiador_nombre
      FROM entrega e
      JOIN socio s ON e.socio_id = s.id
      JOIN parcela p ON e.parcela_id = p.id
      LEFT JOIN usuario u_acopiador ON e.acopiador_id = u_acopiador.id
      WHERE s.usuario_id = $1
      ORDER BY e.fecha_entrega DESC
    `, [usuarioId]);
    return result.rows;
  }
}
