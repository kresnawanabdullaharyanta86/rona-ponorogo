import { z } from 'zod';
import { pool } from '../config/database.js';
import { success } from '../utils/response.js';

const textField = z.union([z.string(), z.null()]).optional();

const destinationSchema = z.object({
  name: z.string().trim().min(2).max(180),
  category: textField,
  short_description: textField,
  description: textField,
  address: textField,
  image_url: textField,
  facilities: textField,
  ticket_price: textField,
  opening_hours: textField,
  activities: textField,
  information_source: textField,
  is_active: z.boolean().optional(),
  assessments: z.record(
    z.string(),
    z.number().finite()
  )
});

function slugify(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function validId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

async function validateAssessments(client, assessments) {
  const result = await client.query(
    `SELECT id, code, scale_min, scale_max
     FROM criteria
     WHERE is_active = TRUE
     ORDER BY sort_order ASC, name ASC`
  );

  const criteria = result.rows;

  if (!criteria.length) {
    throw Object.assign(new Error('Belum ada kriteria aktif.'), {
      status: 422
    });
  }

  const expected = new Set(criteria.map(item => item.code));
  const submitted = Object.keys(assessments);

  const missing = [...expected].filter(code => !(code in assessments));
  const unknown = submitted.filter(code => !expected.has(code));

  if (missing.length || unknown.length) {
    throw Object.assign(
      new Error('Penilaian harus diisi tepat satu kali untuk setiap kriteria aktif.'),
      { status: 400, details: { missing, unknown } }
    );
  }

  for (const criterion of criteria) {
    const value = assessments[criterion.code];
    const min = Number(criterion.scale_min);
    const max = Number(criterion.scale_max);

    if (
      !Number.isFinite(value) ||
      value < min ||
      value > max
    ) {
      throw Object.assign(
        new Error(`Nilai ${criterion.code} harus berada pada skala ${min} sampai ${max}.`),
        { status: 400 }
      );
    }
  }

  return criteria;
}

function destinationValues(data) {
  return {
    name: data.name.trim(),
    slug: slugify(data.name),
    category: data.category ?? null,
    short_description: data.short_description ?? null,
    description: data.description ?? null,
    address: data.address ?? null,
    image_url: data.image_url ?? null,
    facilities: data.facilities ?? null,
    ticket_price: data.ticket_price ?? null,
    opening_hours: data.opening_hours ?? null,
    activities: data.activities ?? null,
    information_source: data.information_source ?? null,
    is_active: data.is_active ?? true
  };
}

async function saveAssessments(client, destinationId, criteria, assessments) {
  for (const criterion of criteria) {
    await client.query(
      `INSERT INTO assessments (destination_id, criterion_id, score)
       VALUES ($1, $2, $3)
       ON CONFLICT (destination_id, criterion_id)
       DO UPDATE SET score = EXCLUDED.score`,
      [destinationId, criterion.id, assessments[criterion.code]]
    );
  }
}

export async function getAll(_req, res, next) {
  try {
    const result = await pool.query(
      `SELECT
         d.id, d.name, d.slug, d.category,
         d.short_description, d.description, d.address,
         d.image_url, d.facilities, d.ticket_price,
         d.opening_hours, d.activities, d.information_source,
         d.information_updated_at, d.is_active,
         d.created_at, d.updated_at,
         COALESCE(
           jsonb_object_agg(c.code, a.score)
             FILTER (WHERE c.code IS NOT NULL),
           '{}'::jsonb
         ) AS assessments
       FROM destinations d
       LEFT JOIN assessments a ON a.destination_id = d.id
       LEFT JOIN criteria c
         ON c.id = a.criterion_id AND c.is_active = TRUE
       GROUP BY d.id
       ORDER BY d.created_at DESC`
    );

    return success(res, result.rows);
  } catch (error) {
    next(error);
  }
}

export async function create(req, res, next) {
  const client = await pool.connect();

  try {
    const parsed = destinationSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Data destinasi atau penilaian tidak valid.',
        errors: parsed.error.flatten()
      });
    }

    await client.query('BEGIN');

    const data = destinationValues(parsed.data);
    const criteria = await validateAssessments(
      client,
      parsed.data.assessments
    );

    const result = await client.query(
      `INSERT INTO destinations (
         name, slug, category, short_description, description,
         address, image_url, facilities, ticket_price,
         opening_hours, activities, information_source,
         is_active, information_updated_at
       )
       VALUES (
         $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12,
         $13, NOW()
       )
       RETURNING *`,
      [
        data.name, data.slug, data.category,
        data.short_description, data.description,
        data.address, data.image_url, data.facilities,
        data.ticket_price, data.opening_hours,
        data.activities, data.information_source,
        data.is_active
      ]
    );

    const destination = result.rows[0];

    await saveAssessments(
      client,
      destination.id,
      criteria,
      parsed.data.assessments
    );

    await client.query('COMMIT');

    return success(res, destination, 201);
  } catch (error) {
    await client.query('ROLLBACK');

    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'Nama atau slug destinasi sudah digunakan.'
      });
    }

    if (error.status) {
      return res.status(error.status).json({
        success: false,
        message: error.message,
        details: error.details
      });
    }

    next(error);
  } finally {
    client.release();
  }
}

export async function update(req, res, next) {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: 'ID destinasi tidak valid.'
    });
  }

  const client = await pool.connect();

  try {
    const parsed = destinationSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Data destinasi atau penilaian tidak valid.',
        errors: parsed.error.flatten()
      });
    }

    await client.query('BEGIN');

    const data = destinationValues(parsed.data);
    const criteria = await validateAssessments(
      client,
      parsed.data.assessments
    );

    const result = await client.query(
      `UPDATE destinations SET
         name = $1,
         slug = $2,
         category = $3,
         short_description = $4,
         description = $5,
         address = $6,
         image_url = $7,
         facilities = $8,
         ticket_price = $9,
         opening_hours = $10,
         activities = $11,
         information_source = $12,
         is_active = $13,
         updated_at = NOW(),
         information_updated_at = NOW()
       WHERE id = $14
       RETURNING *`,
      [
        data.name, data.slug, data.category,
        data.short_description, data.description,
        data.address, data.image_url, data.facilities,
        data.ticket_price, data.opening_hours,
        data.activities, data.information_source,
        data.is_active, id
      ]
    );

    if (!result.rows[0]) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false,
        message: 'Destinasi tidak ditemukan.'
      });
    }

    await saveAssessments(
      client,
      id,
      criteria,
      parsed.data.assessments
    );

    await client.query('COMMIT');

    return success(res, result.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');

    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'Nama atau slug destinasi sudah digunakan.'
      });
    }

    if (error.status) {
      return res.status(error.status).json({
        success: false,
        message: error.message,
        details: error.details
      });
    }

    next(error);
  } finally {
    client.release();
  }
}

export async function remove(req, res, next) {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: 'ID destinasi tidak valid.'
    });
  }

  try {
    const result = await pool.query(
      `DELETE FROM destinations
       WHERE id = $1
       RETURNING id, name`,
      [id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({
        success: false,
        message: 'Destinasi tidak ditemukan.'
      });
    }

    return success(res, {
      message: 'Destinasi berhasil dihapus.',
      destination: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}
