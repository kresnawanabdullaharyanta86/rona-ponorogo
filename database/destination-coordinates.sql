UPDATE destinations AS d
SET
  latitude = v.latitude,
  longitude = v.longitude,
  updated_at = NOW()
FROM (
  VALUES
    ('air-terjun-selo-kambang', -7.8376800, 111.6922387),
    ('bukit-soeharto', -7.8708974, 111.3149712),
    ('gunung-masjid', -7.9787037, 111.3697057),
    ('makam-bathoro-katong', -7.8509807, 111.4963794),
    ('mloko-sewu', -7.7915806, 111.6462055),
    ('sumorobangun-flowers', -7.8681657, 111.3050981),
    ('taman-wisata-ngembag', -7.8697268, 111.4962295),
    ('telaga-ngebel', -7.7970555, 111.6310263),
    ('wengker-park', -7.8293188, 111.4870742)
) AS v(slug, latitude, longitude)
WHERE d.slug = v.slug
RETURNING d.name, d.latitude, d.longitude;
