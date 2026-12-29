Rona Ponorogo

Rona Ponorogo adalah aplikasi web rekomendasi destinasi wisata di Kabupaten Ponorogo, Jawa Timur. Aplikasi ini dikembangkan untuk membantu pengguna mengenali berbagai destinasi wisata serta memperoleh rekomendasi tempat wisata berdasarkan preferensi dan kriteria yang diinginkan.

Sistem rekomendasi menggunakan metode Revised Evidential Reasoning (ER) untuk mengolah penilaian terhadap sejumlah kriteria dan menghasilkan peringkat alternatif destinasi wisata.

✨ Fitur Utama

- Jelajahi Destinasi — Menampilkan informasi berbagai destinasi wisata di Kabupaten Ponorogo.
- Detail Destinasi — Menyediakan informasi deskripsi, kategori, fasilitas, harga tiket, jam operasional, aktivitas, dan alamat.
- Rekomendasi Wisata — Memberikan rekomendasi destinasi berdasarkan preferensi pengguna.
- Perhitungan Revised Evidential Reasoning — Mengolah penilaian berdasarkan lima kriteria untuk menghasilkan peringkat rekomendasi.
- Personalisasi Preferensi — Memungkinkan pengguna menentukan tingkat prioritas setiap kriteria.
- Autentikasi Pengguna — Mendukung pendaftaran, login, dan pengelolaan akses pengguna.
- Dashboard Admin — Memungkinkan administrator mengelola data destinasi dan penilaian.

🧮 Kriteria Penilaian

Sistem rekomendasi menggunakan lima kriteria dengan bobot awal sebagai berikut:

Kriteria| Bobot
Aksesibilitas| 25%
Biaya| 20%
Fasilitas| 20%
Keindahan| 20%
Keamanan| 15%
Total| 100%

Bobot preferensi dapat disesuaikan melalui masukan pengguna untuk menghasilkan rekomendasi yang lebih sesuai dengan kebutuhan.

🏞️ Destinasi Wisata

Beberapa destinasi yang tersedia dalam sistem:

1. Telaga Ngebel
2. Bukit Soeharto
3. Wengker Park
4. Sumorobangun Flowers
5. Gunung Masjid
6. Air Terjun Selo Kambang
7. Monumen Reog Ponorogo
8. Taman Wisata Ngembag
9. Makam Bathoro Katong
10. Mloko Sewu

🛠️ Teknologi yang Digunakan

Frontend

- React
- Vite
- CSS

Backend

- Node.js
- Express.js

Database

- PostgreSQL
- Supabase

Metode Sistem Pendukung Keputusan

- Revised Evidential Reasoning (ER)

📁 Struktur Proyek

rona-ponorogo/
├── client/       # Aplikasi frontend
├── server/       # REST API dan logika backend
├── database/     # Struktur dan inisialisasi database
├── docs/         # Dokumentasi proyek
├── tests/        # Pengujian
└── backup-er/    # Cadangan implementasi ER

🚀 Menjalankan Proyek

1. Clone repository

git clone https://github.com/kresnawanabdullaharyanta86/rona-ponorogo.git
cd rona-ponorogo

2. Instalasi dependencies

npm install --prefix client
npm install --prefix server

3. Konfigurasi environment

Buat file ".env" pada folder "server" berdasarkan ".env.example" yang tersedia. Sesuaikan konfigurasi database Supabase dan variabel lingkungan lainnya.

Jangan unggah file ".env" yang berisi kredensial atau informasi rahasia ke repository publik.

4. Inisialisasi database

Jalankan script inisialisasi database yang tersedia pada proyek:

npm run db:init --prefix server

Pastikan konfigurasi koneksi database sudah benar sebelum menjalankan perintah tersebut.

5. Menjalankan aplikasi

Jalankan backend:

npm run dev --prefix server

Jalankan frontend pada terminal terpisah:

npm run dev --prefix client

Aplikasi frontend dapat diakses melalui:

http://localhost:5173

🎓 Tujuan Pengembangan

Rona Ponorogo dikembangkan sebagai proyek tugas akhir (skripsi) dengan fokus pada penerapan metode Revised Evidential Reasoning dalam sistem rekomendasi destinasi wisata. Diharapkan aplikasi ini dapat membantu pengguna memperoleh informasi dan menentukan pilihan destinasi wisata di Kabupaten Ponorogo berdasarkan preferensi mereka.

---

Rona Ponorogo — Jelajahi wisata, temukan cerita, kenali Ponorogo.