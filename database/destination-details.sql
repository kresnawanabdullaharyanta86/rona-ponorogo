
-- Detail destinasi Rona Ponorogo
-- Data bersumber dari halaman resmi Disbudparpora Ponorogo.
-- Kolom yang belum memiliki informasi resmi dibiarkan NULL.

UPDATE destinations
SET
  facilities = 'Tempat parkir, masjid, MCK, transportasi DAMRI, restoran, hotel atau penginapan.',
  ticket_price = 'Rp15.000',
  opening_hours = '24 jam',
  activities = 'Menikmati pemandangan Telaga Ngebel, naik perahu santai, dan speed boat.',
  information_source = 'https://disbudparpora.ponorogo.go.id/destinasi/telaga-ngebel',
  information_updated_at = NOW(),
  updated_at = NOW()
WHERE slug = 'telaga-ngebel';

UPDATE destinations
SET
  facilities = 'Gazebo, tempat parkir, MCK, mushola, dan warung.',
  ticket_price = 'Rp10.000',
  opening_hours = '08.00-18.00 WIB',
  activities = 'Menikmati taman bunga, berfoto, piknik, menikmati pemandangan, dan berkemah.',
  information_source = 'https://disbudparpora.ponorogo.go.id/destinasi/mloko-sewu',
  information_updated_at = NOW(),
  updated_at = NOW()
WHERE slug = 'mloko-sewu';

UPDATE destinations
SET
  facilities = 'Tempat parkir, MCK, mushola, dan warung.',
  ticket_price = 'Rp5.000',
  opening_hours = '07.00-18.00 WIB',
  activities = 'Beristirahat, menikmati suasana taman bunga, dan berfoto.',
  information_source = 'https://disbudparpora.ponorogo.go.id/destinasi/sumorobangun-flowers',
  information_updated_at = NOW(),
  updated_at = NOW()
WHERE slug = 'sumorobangun-flowers';

UPDATE destinations
SET
  facilities = 'Tempat parkir, MCK, mushola, warung, dan gazebo.',
  ticket_price = 'Rp8.000',
  opening_hours = '07.00-18.00 WIB',
  activities = 'Menikmati pemandangan perbukitan, beristirahat di gazebo, dan menikmati kuliner.',
  information_source = 'https://disbudparpora.ponorogo.go.id/destinasi/bukit-soeharto',
  information_updated_at = NOW(),
  updated_at = NOW()
WHERE slug = 'bukit-soeharto';

UPDATE destinations
SET
  facilities = 'Tempat parkir dan MCK.',
  ticket_price = NULL,
  opening_hours = '08.00-17.00 WIB',
  activities = 'Menikmati pemandangan perbukitan dan melakukan kegiatan berkemah.',
  information_source = 'https://disbudparpora.ponorogo.go.id/destinasi/gunung-masjid',
  information_updated_at = NOW(),
  updated_at = NOW()
WHERE slug = 'gunung-masjid';

UPDATE destinations
SET
  facilities = 'Gazebo, tempat parkir, warung, dan MCK.',
  ticket_price = 'Rp5.000',
  opening_hours = '08.00-15.00 WIB',
  activities = 'Menikmati suasana air terjun dan kawasan aliran sungai di sekitarnya.',
  information_source = 'https://disbudparpora.ponorogo.go.id/destinasi/air-terjun-selo-kambang',
  information_updated_at = NOW(),
  updated_at = NOW()
WHERE slug = 'air-terjun-selo-kambang';

UPDATE destinations
SET
  facilities = NULL,
  ticket_price = NULL,
  opening_hours = NULL,
  activities = NULL,
  information_source = 'https://disbudparpora.ponorogo.go.id/berita/monumen-reog-bukan-sekadar-ikon-ponorogo-tapi-warisan-bangsa',
  information_updated_at = NOW(),
  updated_at = NOW()
WHERE slug = 'monumen-reog-ponorogo';

UPDATE destinations
SET
  facilities = 'Area bermain anak, kolam renang anak, tempat memberi makan ikan, dan warung atau kafe.',
  ticket_price = 'Rp5.000 (anak-anak) - Rp7.000 (dewasa)',
  opening_hours = '08.00-16.00 WIB',
  activities = 'Bermain di area anak, berenang, memberi makan ikan, mengamati hewan dan ikan, serta menikmati kuliner.',
  information_source = 'https://disbudparpora.ponorogo.go.id/destinasi/taman-wisata-ngembag',
  information_updated_at = NOW(),
  updated_at = NOW()
WHERE slug = 'taman-wisata-ngembag';

UPDATE destinations
SET
  facilities = 'Tempat parkir dan MCK.',
  ticket_price = 'Gratis atau sukarela',
  opening_hours = '24 jam',
  activities = 'Ziarah dan wisata religi di makam pendiri Ponorogo.',
  information_source = 'https://disbudparpora.ponorogo.go.id/destinasi/makam-bathoro-katong',
  information_updated_at = NOW(),
  updated_at = NOW()
WHERE slug = 'makam-bathoro-katong';

UPDATE destinations
SET
  facilities = 'Tempat parkir, MCK, mushola, dan warung.',
  ticket_price = 'Gratis atau sukarela',
  opening_hours = '24 jam',
  activities = 'Menikmati taman hijau dan mengenal tanaman endemik serta tanaman langka.',
  information_source = 'https://disbudparpora.ponorogo.go.id/destinasi/wengker-park',
  information_updated_at = NOW(),
  updated_at = NOW()
WHERE slug = 'wengker-park';

