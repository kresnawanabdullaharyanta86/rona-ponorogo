import { calculateUtility } from './utilityCalculation.js';
import { calculateBelief } from './beliefCalculation.js';
import { aggregateEvidence } from './aggregation.js';
import { rankAlternatives } from './ranking.js';

/**
 * Personalisasi bobot: bobot dasar dikalikan tingkat kepentingan pengguna,
 * kemudian dinormalisasi agar total bobot akhir sama dengan 1.
 * Preferensi 0 berarti kriteria tidak diprioritaskan; 5 berarti sangat penting.
 */
export function calculatePersonalizedWeights(criteria, userRatings = []) {
  if (!Array.isArray(criteria) || criteria.length === 0) {
    throw new Error('Kriteria aktif belum tersedia.');
  }

  const preference = new Map(userRatings.map(item => [item.criterion_code, Number(item.value)]));
  const weighted = criteria.map(criterion => {
    const code = criterion.code;
    if (!preference.has(code)) throw new Error(`Preferensi untuk kriteria ${code} belum diisi.`);

    const preferenceValue = preference.get(code);
    const baseWeight = Number(criterion.weight);
    if (!Number.isFinite(preferenceValue) || preferenceValue < 0 || preferenceValue > 5) {
      throw new Error(`Preferensi ${code} harus berada pada rentang 0 sampai 5.`);
    }
    if (!Number.isFinite(baseWeight) || baseWeight < 0) {
      throw new Error(`Bobot dasar ${code} tidak valid.`);
    }

    return {
      criterion,
      rawWeight: baseWeight * (preferenceValue / 5)
    };
  });

  const totalRawWeight = weighted.reduce((sum, item) => sum + item.rawWeight, 0);
  if (totalRawWeight <= 0) {
    throw new Error('Pilih minimal satu kriteria dengan preferensi di atas 0.');
  }

  return weighted
    .filter(item => item.rawWeight > 0)
    .map(item => ({
      criterion: item.criterion,
      weight: item.rawWeight / totalRawWeight
    }));
}

export function calculateRecommendations({ criteria, destinations, userRatings = [] }) {
  if (!Array.isArray(destinations) || destinations.length === 0) {
    throw new Error('Belum ada destinasi wisata aktif untuk direkomendasikan.');
  }

  // Pastikan semua data penilaian tersedia sebelum menghitung ranking.
  for (const destination of destinations) {
    for (const criterion of criteria) {
      const rawValue = destination.assessments?.[criterion.code];
      const min = Number(criterion.scale_min ?? 0);
      const max = Number(criterion.scale_max ?? 5);
      const value = Number(rawValue);
      if (rawValue === null || rawValue === undefined || !Number.isFinite(value)) {
        throw new Error(`Penilaian ${criterion.name} untuk ${destination.name} belum tersedia.`);
      }
      if (value < min || value > max) {
        throw new Error(`Penilaian ${criterion.name} untuk ${destination.name} di luar skala ${min} sampai ${max}.`);
      }
    }
  }

  const personalizedWeights = calculatePersonalizedWeights(criteria, userRatings);

  const scored = destinations.map(destination => {
    const weightedEvidence = personalizedWeights.map(({ criterion, weight }) => {
      const value = Number(destination.assessments[criterion.code]);
      const beliefs = calculateBelief(
        value,
        Number(criterion.scale_min ?? 0),
        Number(criterion.scale_max ?? 5),
        criterion.attribute_type ?? 'benefit'
      );
      return { criterionCode: criterion.code, weight, beliefs };
    });

    const combined = aggregateEvidence(weightedEvidence);
    const expectedKnownUtility = combined.beliefs.reduce((sum, item) => (
      sum + item.belief * calculateUtility(item.grade, 0, 5, 'benefit')
    ), 0);

    // Jika ada ignorance, tampilkan interval utility; skor ranking memakai titik tengah.
    const utilityLower = expectedKnownUtility;
    const utilityUpper = expectedKnownUtility + combined.ignorance;
    const score = (utilityLower + utilityUpper) / 2;

    return {
      destination_id: destination.id,
      destination_name: destination.name,
      score,
      utility_lower: utilityLower,
      utility_upper: utilityUpper,
      uncertainty: combined.ignorance,
      belief_distribution: combined.beliefs
    };
  });

  return rankAlternatives(scored);
}
