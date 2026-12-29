import { calculateUtility } from './utilityCalculation.js';
import { calculateBelief } from './beliefCalculation.js';
import { aggregateEvidence } from './aggregation.js';
import { rankAlternatives } from './ranking.js';

/**
 * Orkestrasi awal proses rekomendasi:
 * 1) gunakan penilaian alternatif dari database,
 * 2) bentuk utility dan belief per kriteria,
 * 3) agregasikan berdasarkan bobot,
 * 4) urutkan alternatif.
 *
 * Catatan akademik: implementasi ini merupakan baseline prototipe.
 * Validasi persamaan ER, distribusi belief, bobot, dan penanganan data
 * kosong harus dilakukan sebelum hasil dipakai sebagai temuan skripsi.
 */
export function calculateRecommendations({ criteria, destinations, userRatings = [] }) {
  const preference = new Map(userRatings.map(item => [item.criterion_code, item.value]));
  const usableCriteria = criteria.filter(item => Number(item.weight) > 0);

  const scored = destinations.map(destination => {
    const weightedUtilities = usableCriteria.map(criterion => {
      const raw = destination.assessments?.[criterion.code];
      const value = raw == null ? Number(criterion.scale_min ?? 0) : Number(raw);
      const utility = calculateUtility(
        value,
        Number(criterion.scale_min ?? 0),
        Number(criterion.scale_max ?? 5),
        criterion.attribute_type
      );
      const belief = calculateBelief(
        value,
        Number(criterion.scale_min ?? 0),
        Number(criterion.scale_max ?? 5)
      );
      const preferenceValue = preference.get(criterion.code);
      const preferenceUtility = preferenceValue == null ? utility :
        calculateUtility(preferenceValue, 0, 5, 'benefit');
      return {
        criterionCode: criterion.code,
        weight: Number(criterion.weight),
        utility: (utility + preferenceUtility) / 2,
        belief
      };
    });
    return {
      destination_id: destination.id,
      destination_name: destination.name,
      score: aggregateEvidence(weightedUtilities)
    };
  });

  return rankAlternatives(scored);
}
