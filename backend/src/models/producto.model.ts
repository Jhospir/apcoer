import { pool } from '../db';

export class ProductoModel {
  static async getAllProductos(): Promise<any[]> {
    const result = await pool.query(`
      SELECT 
        id, 
        nombre, 
        precio_unitario, 
        stock_kg, 
        trazabilidad_disponible as trazable,
        imagen_url as imagen,
        descripcion,
        organico,
        certificaciones,
        qr_lote,
        socios_count,
        parcelas_count
      FROM producto 
      ORDER BY id ASC
    `);
    return result.rows;
  }

  static async createProducto(data: {
    nombre: string;
    precio_unitario: number;
    stock_kg?: number;
    trazable?: boolean;
    imagen?: string;
    descripcion?: string;
    organico?: boolean;
    certificaciones?: any[];
    qr_lote?: string;
    socios_count?: number;
    parcelas_count?: number;
  }): Promise<any> {
    const result = await pool.query(`
      INSERT INTO producto (
        nombre, 
        precio_unitario, 
        stock_kg, 
        trazabilidad_disponible, 
        imagen_url, 
        descripcion, 
        organico, 
        certificaciones, 
        qr_lote, 
        socios_count, 
        parcelas_count
      ) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING 
        id, 
        nombre, 
        precio_unitario, 
        stock_kg, 
        trazabilidad_disponible as trazable,
        imagen_url as imagen,
        descripcion,
        organico,
        certificaciones,
        qr_lote,
        socios_count,
        parcelas_count
    `, [
      data.nombre,
      data.precio_unitario,
      data.stock_kg || 0,
      data.trazable !== undefined ? data.trazable : true,
      data.imagen || '',
      data.descripcion || '',
      data.organico !== undefined ? data.organico : true,
      JSON.stringify(data.certificaciones || []),
      data.qr_lote || '',
      data.socios_count || 0,
      data.parcelas_count || 0
    ]);
    return result.rows[0];
  }

  static async getPaymentConfig(): Promise<any | null> {
    const result = await pool.query('SELECT * FROM configuracion_pago WHERE id = 1');
    if (result.rows.length === 0) return null;
    return result.rows[0];
  }

  static async updatePaymentConfig(data: {
    banco_detalles?: string;
    qr_pago_url?: string;
    usdt_binance_address?: string;
    usdt_binance_qr?: string;
    usdt_bitget_address?: string;
    usdt_bitget_qr?: string;
    usdt_bybit_address?: string;
    usdt_bybit_qr?: string;
  }): Promise<any> {
    const result = await pool.query(`
      UPDATE configuracion_pago 
      SET 
        banco_detalles = COALESCE($1, banco_detalles),
        qr_pago_url = COALESCE($2, qr_pago_url),
        usdt_binance_address = COALESCE($3, usdt_binance_address),
        usdt_binance_qr = COALESCE($4, usdt_binance_qr),
        usdt_bitget_address = COALESCE($5, usdt_bitget_address),
        usdt_bitget_qr = COALESCE($6, usdt_bitget_qr),
        usdt_bybit_address = COALESCE($7, usdt_bybit_address),
        usdt_bybit_qr = COALESCE($8, usdt_bybit_qr)
      WHERE id = 1
      RETURNING *
    `, [
      data.banco_detalles,
      data.qr_pago_url,
      data.usdt_binance_address,
      data.usdt_binance_qr,
      data.usdt_bitget_address,
      data.usdt_bitget_qr,
      data.usdt_bybit_address,
      data.usdt_bybit_qr
    ]);
    return result.rows[0];
  }

  static async updateProducto(id: number, data: {
    nombre: string;
    precio_unitario: number;
    stock_kg?: number;
    trazable?: boolean;
    imagen?: string;
    descripcion?: string;
    organico?: boolean;
    certificaciones?: any[];
    qr_lote?: string;
    socios_count?: number;
    parcelas_count?: number;
  }): Promise<any | null> {
    const result = await pool.query(`
      UPDATE producto 
      SET 
        nombre = $1, 
        precio_unitario = $2, 
        stock_kg = $3, 
        trazabilidad_disponible = $4, 
        imagen_url = $5, 
        descripcion = $6, 
        organico = $7, 
        certificaciones = $8, 
        qr_lote = $9, 
        socios_count = $10, 
        parcelas_count = $11
      WHERE id = $12
      RETURNING 
        id, 
        nombre, 
        precio_unitario, 
        stock_kg, 
        trazabilidad_disponible as trazable,
        imagen_url as imagen,
        descripcion,
        organico,
        certificaciones,
        qr_lote,
        socios_count,
        parcelas_count
    `, [
      data.nombre,
      data.precio_unitario,
      data.stock_kg,
      data.trazable !== undefined ? data.trazable : true,
      data.imagen || '',
      data.descripcion || '',
      data.organico !== undefined ? data.organico : true,
      JSON.stringify(data.certificaciones || []),
      data.qr_lote || '',
      data.socios_count || 0,
      data.parcelas_count || 0,
      id
    ]);

    if (result.rows.length === 0) return null;
    return result.rows[0];
  }

  static async deleteProducto(id: number): Promise<boolean> {
    const result = await pool.query('DELETE FROM producto WHERE id = $1 RETURNING id', [id]);
    return result.rows.length > 0;
  }

  static async getProductoTrazabilidad(id: number): Promise<{ producto: any; parcelas: any[]; insumos: any[] } | null> {
    // 1. Obtener detalles del producto
    const prodResult = await pool.query(`
      SELECT id, nombre, qr_lote, organico, trazabilidad_disponible as trazable, stock_kg
      FROM producto WHERE id = $1
    `, [id]);

    if (prodResult.rows.length === 0) {
      return null;
    }

    const producto = prodResult.rows[0];

    // 2. Obtener parcelas que aportaron
    const parcelasResult = await pool.query(`
      SELECT DISTINCT p.id, p.codigo, p.hectareas, p.estado_organico,
             ST_X(p.geolocalizacion::geometry) as lng, 
             ST_Y(p.geolocalizacion::geometry) as lat,
             u.nombre as socio_nombre,
             s.sindicato
      FROM parcela p
      JOIN socio s ON p.socio_id = s.id
      JOIN usuario u ON s.usuario_id = u.id
      JOIN entrega e ON e.parcela_id = p.id
      WHERE e.producto_id = $1
    `, [id]);

    // 3. Obtener insumos aplicados
    const insumosResult = await pool.query(`
      SELECT DISTINCT io.nombre, io.fecha_aplicacion, u_tec.nombre as tecnico_nombre
      FROM insumo_organico io
      JOIN trazabilidad t ON io.trazabilidad_id = t.id
      JOIN entrega e ON t.entrega_id = e.id
      JOIN usuario u_tec ON io.tecnico_id = u_tec.id
      WHERE e.producto_id = $1
      ORDER BY io.fecha_aplicacion DESC
    `, [id]);

    return {
      producto,
      parcelas: parcelasResult.rows,
      insumos: insumosResult.rows
    };
  }

  static async findProductoIdByQRLote(qrLote: string): Promise<number | null> {
    const result = await pool.query('SELECT id FROM producto WHERE qr_lote = $1', [qrLote]);
    if (result.rows.length === 0) return null;
    return result.rows[0].id;
  }

  static async comprarProductoTransaction(
    clienteId: number,
    productoId: number,
    cantidadKg: number,
    direccionEntrega: string,
    formaPago: string
  ): Promise<{ ordenId: number; total: number }> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const prodRes = await client.query(
        'SELECT id, nombre, stock_kg, precio_unitario FROM producto WHERE id = $1 FOR UPDATE',
        [productoId]
      );

      if (prodRes.rows.length === 0) {
        throw new Error('El producto seleccionado no existe');
      }

      const product = prodRes.rows[0];
      const stockActual = parseFloat(product.stock_kg);
      const compraKg = parseFloat(cantidadKg as any);

      if (stockActual < compraKg) {
        throw new Error(`Stock insuficiente. Solo quedan ${stockActual.toFixed(2)} kg disponibles.`);
      }

      const totalPago = compraKg * parseFloat(product.precio_unitario);

      await client.query(
        'UPDATE producto SET stock_kg = stock_kg - $1 WHERE id = $2',
        [compraKg, productoId]
      );

      const orderRes = await client.query(
        `INSERT INTO orden (cliente_id, producto_id, cantidad_kg, total, estado, direccion_entrega, forma_pago)
         VALUES ($1, $2, $3, $4, 'PENDIENTE', $5, $6) RETURNING id`,
        [clienteId, productoId, compraKg, totalPago, direccionEntrega || '', formaPago || '']
      );

      await client.query('COMMIT');

      return {
        ordenId: orderRes.rows[0].id,
        total: totalPago
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async getAllOrdenes(): Promise<any[]> {
    const result = await pool.query(`
      SELECT 
        o.id,
        o.cliente_id,
        u.nombre as cliente_nombre,
        u.email as cliente_email,
        o.producto_id,
        p.nombre as producto_nombre,
        o.cantidad_kg,
        o.fecha_orden,
        o.estado,
        o.total,
        o.direccion_entrega,
        o.forma_pago,
        o.comprobante_url
      FROM orden o
      LEFT JOIN usuario u ON o.cliente_id = u.id
      LEFT JOIN producto p ON o.producto_id = p.id
      ORDER BY o.fecha_orden DESC
    `);
    return result.rows;
  }

  static async getOrdenesByClienteId(clienteId: number): Promise<any[]> {
    const result = await pool.query(`
      SELECT 
        o.id,
        o.producto_id,
        p.nombre as producto_nombre,
        p.imagen_url as producto_imagen,
        o.cantidad_kg,
        o.fecha_orden,
        o.estado,
        o.total,
        o.direccion_entrega,
        o.forma_pago,
        o.comprobante_url
      FROM orden o
      LEFT JOIN producto p ON o.producto_id = p.id
      WHERE o.cliente_id = $1
      ORDER BY o.fecha_orden DESC
    `, [clienteId]);
    return result.rows;
  }

  static async updateOrdenEstado(id: number, estado: string): Promise<any | null> {
    const result = await pool.query(
      'UPDATE orden SET estado = $1 WHERE id = $2 RETURNING *',
      [estado, id]
    );
    if (result.rows.length === 0) return null;
    return result.rows[0];
  }

  static async getOrdenClienteId(id: number): Promise<number | null> {
    const result = await pool.query('SELECT cliente_id FROM orden WHERE id = $1', [id]);
    if (result.rows.length === 0) return null;
    return result.rows[0].cliente_id;
  }

  static async updateOrdenComprobante(id: number, comprobanteUrl: string): Promise<any> {
    const result = await pool.query(
      'UPDATE orden SET comprobante_url = $1 WHERE id = $2 RETURNING *',
      [comprobanteUrl, id]
    );
    return result.rows[0];
  }
}
