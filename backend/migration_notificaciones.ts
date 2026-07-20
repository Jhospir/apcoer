import { pool } from './src/db';

async function migrateNotificaciones() {
  try {
    console.log('Iniciando migración de notificaciones...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS notificacion (
          id SERIAL PRIMARY KEY,
          usuario_id INTEGER REFERENCES usuario(id) ON DELETE CASCADE,
          titulo VARCHAR(255) NOT NULL,
          mensaje TEXT NOT NULL,
          tipo VARCHAR(50) DEFAULT 'COMPRA_PENDIENTE',
          leido BOOLEAN DEFAULT false,
          link VARCHAR(255) DEFAULT '/dashboard/admin/ordenes',
          fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('Tabla notificacion creada exitosamente.');
    process.exit(0);
  } catch (error) {
    console.error('Error al migrar la tabla notificacion:', error);
    process.exit(1);
  }
}

migrateNotificaciones();
