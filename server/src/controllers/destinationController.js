import * as repository from '../repositories/destinationRepository.js';
import { success } from '../utils/response.js';

export async function getAll(_req, res, next) {
  try { return success(res, await repository.findAll()); } catch (error) { next(error); }
}
export async function getById(req, res, next) {
  try {
    const item = await repository.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Destinasi tidak ditemukan.' });
    return success(res, item);
  } catch (error) { next(error); }
}
