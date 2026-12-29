import { query } from '../config/database.js';

export async function findAll() {
  const { rows } = await query(
    `SELECT
       id, name, slug, category, short_description,
       address, image_url
     FROM destinations
     WHERE is_active = TRUE
     ORDER BY name ASC`
  );

  return rows;
}

export async function findById(id) {
  const { rows } = await query(
    `SELECT
       id,
       name,
       slug,
       category,
       short_description,
       description,
       address,
       latitude,
       longitude,
       image_url,
       facilities,
       ticket_price,
       opening_hours,
       activities,
       information_source,
       information_updated_at
     FROM destinations
     WHERE id = $1 AND is_active = TRUE`,
    [id]
  );

  return rows[0] || null;
}

export async function findAllWithAssessments() {
  const { rows } = await query(
    `SELECT
       d.id,
       d.name,
       d.category,
       d.short_description,
       d.address,
       d.image_url,
       c.code AS criterion_code,
       a.score
     FROM destinations d
     LEFT JOIN criteria c
       ON c.is_active = TRUE
     LEFT JOIN assessments a
       ON a.destination_id = d.id
       AND a.criterion_id = c.id
     WHERE d.is_active = TRUE
     ORDER BY d.id ASC, c.sort_order ASC, c.name ASC`
  );

  const map = new Map();

  for (const row of rows) {
    if (!map.has(row.id)) {
      map.set(row.id, {
        id: row.id,
        name: row.name,
        category: row.category,
        short_description: row.short_description,
        address: row.address,
        image_url: row.image_url,
        assessments: {}
      });
    }

    if (
      row.criterion_code &&
      row.score !== null &&
      row.score !== undefined
    ) {
      map.get(row.id).assessments[row.criterion_code] =
        Number(row.score);
    }
  }

  return [...map.values()];
}
