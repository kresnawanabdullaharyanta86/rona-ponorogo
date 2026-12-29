import 'dotenv/config';
import { pool } from '../src/config/database.js';

async function clearCoordinates() {
  let client;

  try {
    client = await pool.connect();
    await client.query('BEGIN');

    const result = await client.query(`
      UPDATE destinations
      SET latitude = NULL,
          longitude = NULL
      WHERE latitude IS NOT NULL
         OR longitude IS NOT NULL
      RETURNING name;
    `);

    await client.query('COMMIT');

    console.log('Koordinat lama berhasil dikosongkan.');
    console.log('Jumlah destinasi dibersihkan:', result.rowCount);
    console.table(result.rows);
  } catch (error) {
    if (client) await client.query('ROLLBACK');
    console.error('Gagal:', error.message);
    process.exitCode = 1;
  } finally {
    client?.release();
    await pool.end();
  }
}

await clearCoordinates();
