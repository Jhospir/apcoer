import { pool } from './src/db';

async function runMigration() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    console.log('Adding column producto_id to entrega table...');
    // 1. Add column to table entrega
    await client.query(`
      ALTER TABLE entrega 
      ADD COLUMN IF NOT EXISTS producto_id INTEGER REFERENCES producto(id) ON DELETE SET NULL;
    `);

    console.log('Mapping existing entregas to their corresponding products...');
    // 2. Map existing entregas based on their tipo_cacao
    await client.query(`
      UPDATE entrega 
      SET producto_id = CASE 
        WHEN tipo_cacao ILIKE '%Pasta%' THEN (SELECT id FROM producto WHERE nombre ILIKE '%Pasta%' LIMIT 1)
        WHEN tipo_cacao ILIKE '%Manteca%' THEN (SELECT id FROM producto WHERE nombre ILIKE '%Manteca%' LIMIT 1)
        ELSE (SELECT id FROM producto WHERE nombre ILIKE '%Grano%' LIMIT 1)
      END
      WHERE producto_id IS NULL AND EXISTS (SELECT 1 FROM producto);
    `);

    console.log('Updating product stocks based on total delivered weight...');
    // 3. Recalculate stock_kg of products as sum of all weight delivered
    // Note: To preserve seed data, we only update products that have deliveries
    await client.query(`
      UPDATE producto p
      SET stock_kg = COALESCE(
        (SELECT SUM(peso_kg) FROM entrega e WHERE e.producto_id = p.id),
        0
      )
      WHERE EXISTS (SELECT 1 FROM entrega e WHERE e.producto_id = p.id);
    `);

    await client.query('COMMIT');
    console.log('✅ Migration of stock completed successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Error in migration_stock:', err);
  } finally {
    client.release();
    process.exit(0);
  }
}

runMigration();
