import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { pool } from '../src/config/database.js';

try {
  const schema = await readFile(new URL('../../database/schema.sql', import.meta.url), 'utf8');
  await pool.query(schema);
  console.log('Skema database berhasil dibuat / diperbarui.');
} catch (error) {
  console.error('Inisialisasi database gagal:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
