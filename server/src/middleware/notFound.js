export function notFound(req, res) {
  res.status(404).json({ success: false, message: `Rute ${req.originalUrl} tidak ditemukan.` });
}
