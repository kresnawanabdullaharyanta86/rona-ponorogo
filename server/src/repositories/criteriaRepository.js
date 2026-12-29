import { query } from '../config/database.js';

export async function findActive() {
  const { rows } = await query(
    `SELECT id, code, name, description, weight, attribute_type, scale_min, scale_max
     FROM criteria WHERE is_active = TRUE ORDER BY sort_order ASC, name ASC`
  );
  return rows.map(row => ({ ...row, weight: Number(row.weight) }));
}
