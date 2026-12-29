export function errorHandler(error, _req, res, _next) {
  console.error(error);
  res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' ? 'Terjadi kesalahan pada server.' : error.message
  });
}
