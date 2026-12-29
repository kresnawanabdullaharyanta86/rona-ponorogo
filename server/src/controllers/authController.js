import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../config/database.js';
import { env } from '../config/env.js';
import { success } from '../utils/response.js';

function createToken(user) {
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET belum diatur di server/.env');
  }

  return jwt.sign(
    {
      id: user.id,
      role: user.role
    },
    env.jwtSecret,
    {
      expiresIn: env.jwtExpiresIn
    }
  );
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Nama, email, dan password wajib diisi.'
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2 || cleanName.length > 120) {
      return res.status(400).json({
        success: false,
        message: 'Nama harus terdiri dari 2–120 karakter.'
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Format email tidak valid.'
      });
    }

    if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
      return res.status(400).json({
        success: false,
        message: 'Password harus minimal 8 karakter dan maksimal 72 byte.'
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    let result;

    try {
      result = await query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id, name, email, role, created_at`,
        [cleanName, cleanEmail, passwordHash]
      );
    } catch (error) {
      if (error.code === '23505') {
        return res.status(409).json({
          success: false,
          message: 'Email sudah terdaftar.'
        });
      }

      throw error;
    }

    const user = result.rows[0];
    const token = createToken(user);

    return success(res, { user, token }, 201);
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'Email dan password wajib diisi.'
      });
    }

    const result = await query(
      `SELECT id, name, email, password_hash, role, created_at
       FROM users
       WHERE email = $1
       LIMIT 1`,
      [email.trim().toLowerCase()]
    );

    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.'
      });
    }

    const token = createToken(user);

    delete user.password_hash;

    return success(res, { user, token });
  } catch (error) {
    next(error);
  }
}

export async function me(req, res, next) {
  try {
    const result = await query(
      `SELECT id, name, email, role, created_at
       FROM users
       WHERE id = $1
       LIMIT 1`,
      [req.user.id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({
        success: false,
        message: 'Pengguna tidak ditemukan.'
      });
    }

    return success(res, result.rows[0]);
  } catch (error) {
    next(error);
  }
}