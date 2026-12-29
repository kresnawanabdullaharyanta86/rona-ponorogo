import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateBelief } from '../src/services/recommendation/beliefCalculation.js';
import { calculateUtility } from '../src/services/recommendation/utilityCalculation.js';
import { aggregateEvidence } from '../src/services/recommendation/aggregation.js';
import {
  calculatePersonalizedWeights,
  calculateRecommendations
} from '../src/services/recommendation/evidentialReasoning.js';
import { rankAlternatives } from '../src/services/recommendation/ranking.js';

const twoCriteria = [
  { id: 1, code: 'AKSES', name: 'Aksesibilitas', weight: 0.5, attribute_type: 'benefit', scale_min: 0, scale_max: 5 },
  { id: 2, code: 'INDAH', name: 'Keindahan', weight: 0.5, attribute_type: 'benefit', scale_min: 0, scale_max: 5 }
];

test('belief crisp menghasilkan satu grade dengan keyakinan penuh', () => {
  assert.deepEqual(calculateBelief(4, 0, 5), [{ grade: 4, belief: 1 }]);
});

test('belief di antara dua grade dibagi secara proporsional', () => {
  assert.deepEqual(calculateBelief(3.5, 0, 5), [
    { grade: 3, belief: 0.5 },
    { grade: 4, belief: 0.5 }
  ]);
});

test('belief untuk atribut cost membalik arah grade', () => {
  assert.deepEqual(calculateBelief(0, 0, 5, 'cost'), [{ grade: 5, belief: 1 }]);
  assert.deepEqual(calculateBelief(5, 0, 5, 'cost'), [{ grade: 0, belief: 1 }]);
});

test('utility cost membalik nilai benefit', () => {
  assert.equal(calculateUtility(0, 0, 5, 'cost'), 1);
  assert.equal(calculateUtility(5, 0, 5, 'cost'), 0);
});

test('bobot personalisasi mempertahankan bobot dasar jika semua preferensi sama', () => {
  const result = calculatePersonalizedWeights(twoCriteria, [
    { criterion_code: 'AKSES', value: 3 },
    { criterion_code: 'INDAH', value: 3 }
  ]);
  assert.deepEqual(result.map(item => item.weight), [0.5, 0.5]);
});

test('bobot personalisasi memberi prioritas lebih besar pada preferensi tinggi', () => {
  const result = calculatePersonalizedWeights(twoCriteria, [
    { criterion_code: 'AKSES', value: 5 },
    { criterion_code: 'INDAH', value: 1 }
  ]);
  assert.ok(result[0].weight > result[1].weight);
  assert.ok(Math.abs(result.reduce((sum, item) => sum + item.weight, 0) - 1) < 1e-10);
});

test('ER menggabungkan dua bukti berbeda dan menghasilkan distribusi valid', () => {
  const result = aggregateEvidence([
    { weight: 0.5, beliefs: [{ grade: 4, belief: 1 }] },
    { weight: 0.5, beliefs: [{ grade: 2, belief: 1 }] }
  ]);
  assert.ok(Math.abs(result.beliefs.find(item => item.grade === 4).belief - 0.5) < 1e-10);
  assert.ok(Math.abs(result.beliefs.find(item => item.grade === 2).belief - 0.5) < 1e-10);
  assert.ok(Math.abs(result.ignorance) < 1e-10);
});

test('ER mempertahankan ignorance ketika ada penilaian yang tidak lengkap', () => {
  const result = aggregateEvidence([
    { weight: 0.5, beliefs: [{ grade: 3, belief: 0.8 }] },
    { weight: 0.5, beliefs: [{ grade: 3, belief: 1 }] }
  ]);
  assert.ok(result.ignorance > 0);
  const total = result.beliefs.reduce((sum, item) => sum + item.belief, 0) + result.ignorance;
  assert.ok(Math.abs(total - 1) < 1e-10);
});

test('ER memenuhi konsensus jika semua bukti tepat pada grade yang sama', () => {
  const result = aggregateEvidence([
    { weight: 0.4, beliefs: [{ grade: 3, belief: 1 }] },
    { weight: 0.6, beliefs: [{ grade: 3, belief: 1 }] }
  ]);
  assert.deepEqual(result.beliefs, [{ grade: 3, belief: 1 }]);
  assert.equal(result.ignorance, 0);
});

test('preferensi mengubah urutan rekomendasi destinasi', () => {
  const destinations = [
    { id: 1, name: 'Wisata A', assessments: { AKSES: 5, INDAH: 0 } },
    { id: 2, name: 'Wisata B', assessments: { AKSES: 0, INDAH: 5 } }
  ];
  const prioritizeAccess = calculateRecommendations({
    criteria: twoCriteria,
    destinations,
    userRatings: [
      { criterion_code: 'AKSES', value: 5 },
      { criterion_code: 'INDAH', value: 0 }
    ]
  });
  const prioritizeBeauty = calculateRecommendations({
    criteria: twoCriteria,
    destinations,
    userRatings: [
      { criterion_code: 'AKSES', value: 0 },
      { criterion_code: 'INDAH', value: 5 }
    ]
  });
  assert.equal(prioritizeAccess[0].destination_name, 'Wisata A');
  assert.equal(prioritizeBeauty[0].destination_name, 'Wisata B');
});

test('preferensi semua nol ditolak', () => {
  assert.throws(() => calculatePersonalizedWeights(twoCriteria, [
    { criterion_code: 'AKSES', value: 0 },
    { criterion_code: 'INDAH', value: 0 }
  ]), /minimal satu kriteria/);
});

test('destinasi dengan penilaian tidak lengkap ditolak, bukan diberi nilai default', () => {
  assert.throws(() => calculateRecommendations({
    criteria: twoCriteria,
    destinations: [{ id: 1, name: 'Wisata A', assessments: { AKSES: 4 } }],
    userRatings: [
      { criterion_code: 'AKSES', value: 3 },
      { criterion_code: 'INDAH', value: 3 }
    ]
  }), /belum tersedia/);
});

test('ranking mengurutkan skor terbesar lebih dahulu', () => {
  const result = rankAlternatives([
    { name: 'A', score: 0.2 },
    { name: 'B', score: 0.9 }
  ]);
  assert.equal(result[0].name, 'B');
  assert.equal(result[0].rank, 1);
});
