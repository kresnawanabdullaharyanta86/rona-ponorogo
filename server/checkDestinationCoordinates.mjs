import 'dotenv/config';
import { pool } from './src/config/database.js';

try {
  const result = await pool.query(`
    SELECT id, name, slug, latitude, longitude
    FROM destinations
    ORDER BY name ASC
  `);

  console.table(result.rows);
} catch (error) {
  console.error(error.message);
} finally {
  await pool.end();
}
