# Rona Ponorogo

Aplikasi pencarian dan rekomendasi destinasi wisata di Kabupaten Ponorogo.

## Stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Database online: PostgreSQL di Neon (Free plan)
- Metode rekomendasi: Evidential Reasoning, dipisah per modul

## Database online gratis (Neon)
Proyek ini memakai Neon PostgreSQL. Tidak perlu memasang PostgreSQL di laptop.
1. Buat akun di https://neon.com/ lalu buat project PostgreSQL.
2. Pilih project Free dan region yang paling dekat/tersedia.
3. Dari dashboard Neon, salin connection string PostgreSQL.
4. Buat file `server/.env` dengan menyalin `server/.env.example`.
5. Tempel connection string pada `DATABASE_URL`. Jangan pernah memasukkan connection string ke frontend atau mengunggah `.env` ke GitHub.

Neon Free saat ini mencakup 100 CU-hours per project per bulan, 1 GB PostgreSQL storage per project, dan 5 GB public network transfer per project per bulan. Compute otomatis scale-to-zero setelah 5 menit tidak aktif. Batas dapat berubah; cek halaman harga Neon sebelum deployment/penggunaan jangka panjang.

## Menjalankan proyek
Dari folder utama:
```bash
npm run install:all
```
Kemudian:
1. Isi `server/.env` berdasarkan `server/.env.example`.
2. Jalankan `npm run db:init` untuk membuat tabel.
3. Jalankan `npm run dev`.
4. Frontend: `http://localhost:5173`
5. API: `http://localhost:5000/health`

## Struktur
- `client/`: antarmuka React
- `server/`: API Express, query PostgreSQL, logika rekomendasi
- `database/`: skema dan seed data
- `docs/`: dokumentasi skripsi
- `server/tests/`: pengujian unit awal

## Arah desain
Antarmuka menggunakan pendekatan Liquid Glass yang lebih editorial: panel kaca dengan blur terukur, border tipis, tekstur lembut, warna hutan dan aksen lime, serta tipografi Manrope/DM Sans. Hindari menaruh efek blur pada setiap elemen agar keterbacaan tetap terjaga.

## Catatan akademik
Folder ini adalah fondasi modular, bukan salinan kode sumber lama. Rumus ER di `server/src/services/recommendation/` merupakan baseline prototipe dan wajib disesuaikan dengan definisi kriteria, skala penilaian, rumus dari referensi ilmiah, dan arahan dosen pembimbing sebelum dipakai sebagai hasil penelitian.
