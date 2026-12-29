-- Contoh data awal. Jalankan setelah schema.sql.
INSERT INTO criteria (code, name, description, weight, attribute_type, scale_min, scale_max, sort_order)
VALUES
 ('AKSES', 'Aksesibilitas', 'Kemudahan akses menuju lokasi', 0.25, 'benefit', 0, 5, 1),
 ('BIAYA', 'Biaya', 'Keterjangkauan biaya kunjungan', 0.20, 'benefit', 0, 5, 2),
 ('FASILITAS', 'Fasilitas', 'Ketersediaan fasilitas wisata', 0.20, 'benefit', 0, 5, 3),
 ('KEINDAHAN', 'Keindahan', 'Daya tarik dan keindahan lokasi', 0.20, 'benefit', 0, 5, 4),
 ('KEAMANAN', 'Keamanan', 'Kondisi keamanan pengunjung', 0.15, 'benefit', 0, 5, 5)
ON CONFLICT (code) DO NOTHING;

-- Data destinasi dan penilaian dapat ditambahkan setelah data lapangan diverifikasi.
