import { Router, Request, Response } from 'express';
import { pool } from '../db';

const router = Router();

// GET /api/productos
// Ruta pública para listar productos disponibles en el catálogo
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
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
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener productos:', error);
    res.status(500).json({ error: 'Error interno del servidor al obtener productos' });
  }
});

export default router;
