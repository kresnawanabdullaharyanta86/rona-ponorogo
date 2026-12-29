import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { pool } from '../src/config/database.js';

async function updateCoordinates() {
  let client;

  try {
    console.log('[1/5] Membaca file koordinat...');

    let sql = await readFile(
      new URL('../../database/destination-coordinates.sql', import.meta.url),
      'utf8'
    );

    sql = sql.replace(/^\uFEFF/, '');

    console.log('[2/5] Menghubungkan ke Supabase...');
    client = await pool.connect();

    console.log('[3/5] Memulai transaksi...');
    await client.query('BEGIN');

    console.log('[4/5] Memperbarui koordinat wisata...');
    const result = await client.query(sql);

    console.log('[5/5] Menyimpan perubahan...');
    await client.query('COMMIT');

    console.log('\nBERHASIL memperbarui koordinat!');
    console.table(result.rows);
    console.log('Jumlah destinasi diperbarui:', result.rowCount);
    console.log('Monumen Reog tetap belum diisi karena titiknya belum dipastikan.');
  } catch (error) {
    if (client) {
      try {
        await client.query('ROLLBACK');
        console.log('Transaksi dibatalkan.');
      } catch {
        console.log('Rollback gagal karena koneksi terputus.');
      }
    }

    console.error('GAGAL memperbarui koordinat.');
    console.error('Kode:', error.code);
    console.error('Pesan:', error.message);

    process.exitCode = 1;
  } finally {
    client?.release();
    await pool.end();
  }
}

await updateCoordinates();
