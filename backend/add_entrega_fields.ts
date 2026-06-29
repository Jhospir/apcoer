import { pool } from './src/db';

async function migrate() {
  try {
    await pool.query(`
      ALTER TABLE entrega 
      ADD COLUMN IF NOT EXISTS tipo_cacao VARCHAR(50) DEFAULT 'Grano',
      ADD COLUMN IF NOT EXISTS precio_compra DECIMAL(10, 2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS total_pago DECIMAL(10, 2) DEFAULT 0;
    `);
    console.log('✅ Columnas tipo_cacao, precio_compra y total_pago agregadas exitosamente');
  } catch (error) {
    console.error('❌ Error al agregar columnas a la tabla entrega:', error);
  } finally {
    process.exit(0);
  }
}

migrate();
