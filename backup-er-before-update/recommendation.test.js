import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateBelief } from '../src/services/recommendation/beliefCalculation.js';
import { calculateUtility } from '../src/services/recommendation/utilityCalculation.js';
import { aggregateEvidence } from '../src/services/recommendation/aggregation.js';
import { rankAlternatives } from '../src/services/recommendation/ranking.js';

test('belief linear menghasilkan nilai 0..1', () => {
  assert.deepEqual(calculateBelief(5, 0, 5), { low: 0, high: 1 });
  assert.deepEqual(calculateBelief(0, 0, 5), { low: 1, high: 0 });
});

test('utility cost membalik nilai benefit', () => {
  assert.equal(calculateUtility(0, 0, 5, 'cost'), 1);
  assert.equal(calculateUtility(5, 0, 5, 'cost'), 0);
});

test('agregasi berbobot menormalisasi bobot', () => {
  assert.equal(aggregateEvidence([{ weight: 1, utility: 1 }, { weight: 1, utility: 0 }]), 0.5);
});

test('ranking mengurutkan skor terbesar lebih dahulu', () => {
  const result = rankAlternatives([{ name: 'A', score: 0.2 }, { name: 'B', score: 0.9 }]);
  assert.equal(result[0].name, 'B');
  assert.equal(result[0].rank, 1);
});
