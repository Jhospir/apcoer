import { pool } from './src/db';

async function addColumn() {
  try {
    await pool.query(`
      ALTER TABLE usuario 
      ADD COLUMN IF NOT EXISTS foto_perfil TEXT;
    `);
    console.log('✅ Columna foto_perfil agregada exitosamente (o ya existía)');
  } catch (error) {
    console.error('❌ Error al agregar columna foto_perfil:', error);
  } finally {
    process.exit(0);
  }
}

addColumn();
