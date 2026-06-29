import { pool } from './src/db';

async function runMigration() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Create tables
    await client.query(`
      CREATE TABLE IF NOT EXISTS permiso (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(50) UNIQUE NOT NULL,
        descripcion TEXT
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS usuario_permiso (
        usuario_id INTEGER REFERENCES usuario(id) ON DELETE CASCADE,
        permiso_id INTEGER REFERENCES permiso(id) ON DELETE CASCADE,
        PRIMARY KEY (usuario_id, permiso_id)
      );
    `);

    // Insert default permissions
    await client.query(`
      INSERT INTO permiso (nombre, descripcion) VALUES
      ('crear_usuarios', 'Permite registrar nuevos usuarios en el sistema'),
      ('editar_roles', 'Permite cambiar el rol de un usuario existente'),
      ('asignar_permisos', 'Permite otorgar o revocar permisos a usuarios'),
      ('ver_reportes', 'Permite visualizar dashboards y estadisticas de acopio'),
      ('registrar_parcelas', 'Permite registrar y georreferenciar parcelas de socios'),
      ('registrar_entregas', 'Permite crear tickets de acopio (entregas) y generar QRs'),
      ('auditar_trazabilidad', 'Permite registrar inspecciones e insumos organicos')
      ON CONFLICT (nombre) DO NOTHING;
    `);

    await client.query('COMMIT');
    console.log('Migración de permisos completada con éxito.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error en migración:', err);
  } finally {
    client.release();
    process.exit(0);
  }
}

runMigration();
