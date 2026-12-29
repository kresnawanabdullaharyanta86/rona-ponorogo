
import { z } from 'zod';
import * as criteriaRepository from '../repositories/criteriaRepository.js';
import * as destinationRepository from '../repositories/destinationRepository.js';
import {
  calculateRecommendations,
  calculatePersonalizedWeights
} from '../services/recommendation/evidentialReasoning.js';
import { success } from '../utils/response.js';

const requestSchema = z.object({
  ratings: z.array(z.object({
    criterion_code: z.string().min(1),
    value: z.number().min(0).max(5)
  })).min(1)
});

export async function create(req, res, next) {
  try {
    const parsed = requestSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Format preferensi tidak valid. Gunakan nilai 0 sampai 5.',
        errors: parsed.error.flatten()
      });
    }

    const criteria = await criteriaRepository.findActive();

    if (criteria.length === 0) {
      return res.status(422).json({
        success: false,
        message: 'Belum ada kriteria aktif.'
      });
    }

    const submittedCodes = parsed.data.ratings.map(
      item => item.criterion_code
    );
    const uniqueCodes = new Set(submittedCodes);
    const expectedCodes = new Set(criteria.map(item => item.code));

    const missingPreferences = [...expectedCodes].filter(
      code => !uniqueCodes.has(code)
    );
    const unknownPreferences = [...uniqueCodes].filter(
      code => !expectedCodes.has(code)
    );

    if (
      uniqueCodes.size !== submittedCodes.length ||
      missingPreferences.length ||
      unknownPreferences.length
    ) {
      return res.status(400).json({
        success: false,
        message: 'Isi preferensi tepat satu kali untuk setiap kriteria aktif.',
        missing_preferences: missingPreferences,
        unknown_preferences: unknownPreferences
      });
    }

    const destinations =
      await destinationRepository.findAllWithAssessments();

    if (destinations.length === 0) {
      return res.status(422).json({
        success: false,
        message: 'Belum ada destinasi wisata aktif.'
      });
    }

    const incomplete = [];

    for (const destination of destinations) {
      for (const criterion of criteria) {
        const rawValue = destination.assessments?.[criterion.code];
        const value = Number(rawValue);
        const min = Number(criterion.scale_min ?? 0);
        const max = Number(criterion.scale_max ?? 5);

        if (
          rawValue === null ||
          rawValue === undefined ||
          !Number.isFinite(value) ||
          value < min ||
          value > max
        ) {
          incomplete.push({
            destination: destination.name,
            criterion: criterion.code
          });
        }
      }
    }

    if (incomplete.length) {
      return res.status(422).json({
        success: false,
        message: 'Rekomendasi belum dapat dihitung karena ada penilaian destinasi yang belum lengkap atau di luar skala.',
        incomplete_assessments: incomplete
      });
    }

    const userRatings = parsed.data.ratings;

    const personalizedWeights = calculatePersonalizedWeights(
      criteria,
      userRatings
    );

    const weightMap = new Map(
      personalizedWeights.map(item => [
        item.criterion.code,
        item.weight
      ])
    );

    const ratingMap = new Map(
      userRatings.map(item => [
        item.criterion_code,
        item.value
      ])
    );

    const criteriaWeights = criteria.map(criterion => ({
      criterion_code: criterion.code,
      criterion_name: criterion.name,
      base_weight: Number(criterion.weight),
      preference: ratingMap.get(criterion.code),
      final_weight: weightMap.get(criterion.code) ?? 0
    }));

    const calculatedResults = calculateRecommendations({
      criteria,
      destinations,
      userRatings
    });

    const destinationMap = new Map(
      destinations.map(destination => [
        String(destination.id),
        destination
      ])
    );

    const results = calculatedResults.map(result => {
      const destination = destinationMap.get(
        String(result.destination_id)
      );

      return {
        ...result,
        category: destination?.category ?? null,
        short_description: destination?.short_description ?? null,
        address: destination?.address ?? null,
        image_url: destination?.image_url ?? null
      };
    });

    return success(res, {
      results,
      criteria_weights: criteriaWeights,
      method: 'Revised Evidential Reasoning (ER)',
      note: 'Preferensi pengguna digunakan untuk menyesuaikan bobot relatif kriteria. Penilaian destinasi pada data saat ini masih berupa data simulasi untuk pengujian.'
    });
  } catch (error) {
    next(error);
  }
}
