import { pool } from './src/db';

async function runMigration() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Add new columns to producto
    await client.query(`
      ALTER TABLE producto 
      ADD COLUMN IF NOT EXISTS imagen_url VARCHAR(255),
      ADD COLUMN IF NOT EXISTS descripcion TEXT,
      ADD COLUMN IF NOT EXISTS organico BOOLEAN DEFAULT true,
      ADD COLUMN IF NOT EXISTS certificaciones JSONB DEFAULT '[]',
      ADD COLUMN IF NOT EXISTS qr_lote VARCHAR(100),
      ADD COLUMN IF NOT EXISTS socios_count INTEGER DEFAULT 0,
      ADD COLUMN IF NOT EXISTS parcelas_count INTEGER DEFAULT 0;
    `);

    // Clean existing data for seed
    await client.query('DELETE FROM producto');

    // Insert Seed Data
    await client.query(`
      INSERT INTO producto (nombre, precio_unitario, stock_kg, trazabilidad_disponible, imagen_url, descripcion, organico, certificaciones, qr_lote, socios_count, parcelas_count) VALUES
      (
        'Cacao Criollo Orgánico en Grano', 
        85.00, 
        2450.00, 
        true, 
        'https://images.unsplash.com/photo-1558234380-53bc180dc35b?auto=format&fit=crop&q=80', 
        'Producido por más de 200 socios en El Abra, Cochabamba. Grano de exportación, secado al sol.', 
        true, 
        '["SENASAG", "FLO", "SPG"]', 
        'APCOER-2026-L15', 
        23, 
        45
      ),
      (
        'Pasta de Cacao 100% Orgánica', 
        120.00, 
        800.00, 
        true, 
        'https://images.unsplash.com/photo-1620189507195-68309c04c4d0?auto=format&fit=crop&q=80', 
        'Procesado artesanalmente, sin azúcar añadida. Ideal para chocolatería fina.', 
        true, 
        '["SENASAG", "SPG"]', 
        'APCOER-2026-L22', 
        15, 
        20
      ),
      (
        'Manteca de Cacao Pura', 
        150.00, 
        450.00, 
        true, 
        'https://images.unsplash.com/photo-1615486171431-7bc9b371ed50?auto=format&fit=crop&q=80', 
        'Extracción en frío para conservar todas sus propiedades cosméticas y alimenticias.', 
        true, 
        '["SENASAG"]', 
        'APCOER-2026-L30', 
        10, 
        12
      );
    `);

    await client.query('COMMIT');
    console.log('Migración de productos completada con éxito.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error en migración:', err);
  } finally {
    client.release();
    process.exit(0);
  }
}

runMigration();
