import * as repository from '../repositories/criteriaRepository.js';
import { success } from '../utils/response.js';

export async function getAll(_req, res, next) {
  try { return success(res, await repository.findActive()); } catch (error) { next(error); }
}
