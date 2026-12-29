import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function requireAuth(req, res, next) {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Silakan login terlebih dahulu.'
    });
  }

  const token = authorization.split(' ')[1];

  try {
    if (!env.jwtSecret) {
      return res.status(500).json({
        success: false,
        message: 'Konfigurasi JWT_SECRET belum tersedia.'
      });
    }

    const decoded = jwt.verify(token, env.jwtSecret);

    req.user = {
      id: decoded.id,
      role: decoded.role
    };

    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Token tidak valid atau sudah kedaluwarsa.'
    });
  }
}