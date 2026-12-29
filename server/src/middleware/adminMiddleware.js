import { query } from '../config/database.js';

export async function requireAdmin(req, res, next) {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        success: false,
        message: 'Silakan login terlebih dahulu.'
      });
    }

    const result = await query(
      `SELECT role
       FROM users
       WHERE id = $1
       LIMIT 1`,
      [req.user.id]
    );

    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Akun tidak ditemukan.'
      });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Akses khusus administrator.'
      });
    }

    req.user.role = user.role;
    next();
  } catch (error) {
    next(error);
  }
}
