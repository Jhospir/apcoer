import { Router, Request, Response } from 'express';
import { pool } from '../db';
import { verifyToken, isAcopiador, isRole, AuthRequest } from '../middlewares/authJWT';
import QRCode from 'qrcode';

const router = Router();

// RF-02: Registro Parcela Georreferenciada
// POST /api/acopio/parcelas
// Asumimos que también el Acopiador o Tecnico lo puede registrar, temporalmente usamos verifyToken
router.post('/parcelas', verifyToken, async (req: Request, res: Response): Promise<void> => {
  const { socio_id, codigo, lat, lng, hectareas } = req.body;

  if (!socio_id || !codigo || lat === undefined || lng === undefined || !hectareas) {
    res.status(400).json({ error: 'socio_id, codigo, lat, lng y hectareas son obligatorios' });
    return;
  }

  try {
    const result = await pool.query(
      `INSERT INTO parcela (socio_id, codigo, geolocalizacion, hectareas) 
       VALUES ($1, $2, ST_SetSRID(ST_MakePoint($3, $4), 4326), $5) RETURNING id, codigo`,
      [socio_id, codigo, lng, lat, hectareas]
    );

    res.status(201).json({
      message: 'Parcela registrada exitosamente',
      parcela: result.rows[0]
    });
  } catch (error: any) {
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
// Roles permitidos: Acopiador o Administrador
router.post('/entregas', verifyToken, isRole(['Acopiador', 'Administrador']), async (req: Request, res: Response): Promise<void> => {
  const authReq = req as AuthRequest;
  const { socio_id, parcela_id, peso_kg, calidad, tipo_cacao, precio_compra, total_pago } = req.body;
  const acopiador_id = authReq.user?.id; // Extraido del JWT

  if (!socio_id || !parcela_id || !peso_kg || !calidad || !tipo_cacao || precio_compra === undefined || total_pago === undefined) {
    res.status(400).json({ error: 'socio_id, parcela_id, peso_kg, calidad, tipo_cacao, precio_compra y total_pago son obligatorios' });
    return;
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Valida socio y parcela
    const parcelaResult = await client.query(
      'SELECT id FROM parcela WHERE id = $1 AND socio_id = $2', 
      [parcela_id, socio_id]
    );
    
    if (parcelaResult.rows.length === 0) {
      throw new Error('La parcela no existe o no pertenece al socio indicado');
    }

    // 2. Crea entrega (con código QR temporal para generar el ID, y luego se actualiza)
    const entregaResult = await client.query(
      `INSERT INTO entrega (socio_id, acopiador_id, parcela_id, peso_kg, calidad, tipo_cacao, precio_compra, total_pago)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      [socio_id, acopiador_id, parcela_id, peso_kg, calidad, tipo_cacao, precio_compra, total_pago]
    );
    const entrega_id = entregaResult.rows[0].id;

    // 3. Genera codigo_qr = APCOER-{entrega_id}-{Date.now()}
    const codigo_qr = `APCOER-${entrega_id}-${Date.now()}`;
    
    await client.query(
      'UPDATE entrega SET codigo_qr = $1 WHERE id = $2',
      [codigo_qr, entrega_id]
    );

    // Generar imagen QR en base64 para retornar en la respuesta
    const qr_url = await QRCode.toDataURL(codigo_qr);

    // 4. Crea registro en tabla trazabilidad vinculado
    await client.query(
      `INSERT INTO trazabilidad (entrega_id, parcela_id) VALUES ($1, $2)`,
      [entrega_id, parcela_id]
    );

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
        tipo_cacao,
        precio_compra,
        total_pago,
        codigo_qr
      },
      qr_url
    });

  } catch (error: any) {
    await client.query('ROLLBACK');
    console.error('Error al registrar entrega:', error);
    if (error.message === 'La parcela no existe o no pertenece al socio indicado') {
      res.status(400).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Error interno del servidor al crear entrega' });
  } finally {
    client.release();
  }
});

// GET /api/acopio/entregas
// Obtener todas las entregas para el panel de administración
router.get('/entregas', verifyToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query(`
      SELECT e.id, e.peso_kg, e.calidad, e.codigo_qr, e.fecha_entrega,
             e.tipo_cacao, e.precio_compra, e.total_pago,
             u_socio.nombre AS socio_nombre,
             p.codigo AS parcela_codigo,
             u_acopiador.nombre AS acopiador_nombre
      FROM entrega e
      JOIN socio s ON e.socio_id = s.id
      JOIN usuario u_socio ON s.usuario_id = u_socio.id
      JOIN parcela p ON e.parcela_id = p.id
      JOIN usuario u_acopiador ON e.acopiador_id = u_acopiador.id
      ORDER BY e.fecha_entrega DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener entregas:', error);
    res.status(500).json({ error: 'Error interno al obtener entregas' });
  }
});

// DELETE /api/acopio/entregas/:id
// Solo para administradores: anular una entrega
router.delete('/entregas/:id', verifyToken, async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    // Eliminar trazabilidad asociada primero
    await client.query('DELETE FROM trazabilidad WHERE entrega_id = $1', [id]);
    
    // Eliminar entrega
    const result = await client.query('DELETE FROM entrega WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      throw new Error('Entrega no encontrada');
    }

    await client.query('COMMIT');
    res.json({ message: 'Entrega anulada y eliminada exitosamente' });
  } catch (error: any) {
    await client.query('ROLLBACK');
    console.error('Error al eliminar entrega:', error);
    res.status(500).json({ error: error.message || 'Error interno al eliminar entrega' });
  } finally {
    client.release();
  }
});

// PUT /api/acopio/entregas/:id
// Roles permitidos: Acopiador o Administrador
router.put('/entregas/:id', verifyToken, isRole(['Acopiador', 'Administrador']), async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { socio_id, parcela_id, peso_kg, calidad, tipo_cacao, precio_compra, total_pago } = req.body;

  if (!socio_id || !parcela_id || !peso_kg || !calidad || !tipo_cacao || precio_compra === undefined || total_pago === undefined) {
    res.status(400).json({ error: 'socio_id, parcela_id, peso_kg, calidad, tipo_cacao, precio_compra y total_pago son obligatorios' });
    return;
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Valida socio y parcela
    const parcelaResult = await client.query(
      'SELECT id FROM parcela WHERE id = $1 AND socio_id = $2', 
      [parcela_id, socio_id]
    );
    
    if (parcelaResult.rows.length === 0) {
      throw new Error('La parcela no existe o no pertenece al socio indicado');
    }

    // 2. Actualizar entrega
    const updateResult = await client.query(
      `UPDATE entrega 
       SET socio_id = $1, parcela_id = $2, peso_kg = $3, calidad = $4, tipo_cacao = $5, precio_compra = $6, total_pago = $7
       WHERE id = $8 RETURNING id`,
      [socio_id, parcela_id, peso_kg, calidad, tipo_cacao, precio_compra, total_pago, id]
    );

    if (updateResult.rows.length === 0) {
      throw new Error('Entrega no encontrada');
    }

    // 3. Actualizar parcela_id en trazabilidad
    await client.query(
      `UPDATE trazabilidad 
       SET parcela_id = $1 
       WHERE entrega_id = $2`,
      [parcela_id, id]
    );

    await client.query('COMMIT');
    res.json({ message: 'Entrega actualizada exitosamente' });
  } catch (error: any) {
    await client.query('ROLLBACK');
    console.error('Error al actualizar entrega:', error);
    if (error.message === 'La parcela no existe o no pertenece al socio indicado' || error.message === 'Entrega no encontrada') {
      res.status(400).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Error interno al actualizar entrega' });
  } finally {
    client.release();
  }
});

// GET /api/acopio/entregas/:id/qr
// Generar QR en formato base64 para impresión de recibo
router.get('/entregas/:id/qr', verifyToken, async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT codigo_qr FROM entrega WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Entrega no encontrada' });
      return;
    }
    const qr_url = await QRCode.toDataURL(result.rows[0].codigo_qr);
    res.json({ qr_url });
  } catch (error) {
    console.error('Error al generar QR:', error);
    res.status(500).json({ error: 'Error al generar QR' });
  }
});


// GET /api/acopio/parcelas
router.get('/parcelas', verifyToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query(`
      SELECT p.id, p.socio_id, p.codigo, p.hectareas, p.estado_organico,
             ST_X(p.geolocalizacion::geometry) as lng, 
             ST_Y(p.geolocalizacion::geometry) as lat,
             u.nombre as socio_nombre
      FROM parcela p
      JOIN socio s ON p.socio_id = s.id
      JOIN usuario u ON s.usuario_id = u.id
      ORDER BY p.id DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener parcelas:', error);
    res.status(500).json({ error: 'Error interno al obtener parcelas' });
  }
});

// PUT /api/acopio/parcelas/:id
router.put('/parcelas/:id', verifyToken, async (req: Request, res: Response): Promise<void> => {
  const { codigo, hectareas, estado_organico, lat, lng } = req.body;
  try {
    let query = `
      UPDATE parcela 
      SET codigo = $1, hectareas = $2, estado_organico = $3
    `;
    const params: any[] = [codigo, hectareas, estado_organico];
    
    if (lat !== undefined && lng !== undefined) {
      query += `, geolocalizacion = ST_SetSRID(ST_MakePoint($4, $5), 4326)`;
      params.push(lng, lat);
    }
    
    query += ` WHERE id = $${params.length + 1}`;
    params.push(req.params.id);

    await pool.query(query, params);
    res.json({ message: 'Parcela actualizada exitosamente' });
  } catch (error) {
    console.error('Error al actualizar parcela:', error);
    res.status(500).json({ error: 'Error al actualizar parcela' });
  }
});

// DELETE /api/acopio/parcelas/:id
router.delete('/parcelas/:id', verifyToken, async (req: Request, res: Response): Promise<void> => {
  try {
    await pool.query('DELETE FROM parcela WHERE id = $1', [req.params.id]);
    res.json({ message: 'Parcela eliminada exitosamente' });
  } catch (error: any) {
    console.error('Error al eliminar parcela:', error);
    if (error.code === '23503') { // foreign_key_violation
      res.status(400).json({ error: 'No se puede eliminar la parcela porque tiene entregas registradas. Deberías desactivar su estado orgánico en lugar de eliminarla.' });
      return;
    }
    res.status(500).json({ error: 'Error interno al eliminar parcela' });
  }
});

export default router;
