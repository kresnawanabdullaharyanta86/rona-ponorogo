/**
 * Revised Evidential Reasoning (ER) aggregation, following Yang & Xu (2002).
 * Each evidence item has { weight, beliefs: [{ grade, belief }] }.
 * Weights must be in [0,1] and sum to 1.
 */
export function aggregateEvidence(weightedEvidence) {
  if (!Array.isArray(weightedEvidence) || weightedEvidence.length === 0) {
    throw new Error('Bukti ER tidak boleh kosong.');
  }

  const evidence = weightedEvidence
    .map(item => ({
      weight: Number(item.weight),
      beliefs: Array.isArray(item.beliefs) ? item.beliefs : []
    }))
    .filter(item => item.weight > 0);

  if (evidence.length === 0) throw new Error('Tidak ada kriteria dengan bobot positif.');
  if (evidence.some(item => !Number.isFinite(item.weight) || item.weight < 0 || item.weight > 1)) {
    throw new Error('Bobot ER harus berada pada rentang 0 sampai 1.');
  }

  const totalWeight = evidence.reduce((sum, item) => sum + item.weight, 0);
  if (Math.abs(totalWeight - 1) > 1e-8) {
    throw new Error(`Total bobot ER harus 1, tetapi ditemukan ${totalWeight}.`);
  }

  let maxGrade = -1;
  for (const item of evidence) {
    let beliefTotal = 0;
    for (const belief of item.beliefs) {
      const grade = Number(belief.grade);
      const degree = Number(belief.belief);
      if (!Number.isInteger(grade) || grade < 0 || !Number.isFinite(degree) || degree < 0 || degree > 1) {
        throw new Error('Distribusi belief mengandung grade atau derajat keyakinan tidak valid.');
      }
      maxGrade = Math.max(maxGrade, grade);
      beliefTotal += degree;
    }
    if (beliefTotal > 1 + 1e-8) {
      throw new Error('Total derajat keyakinan satu kriteria tidak boleh melebihi 1.');
    }
  }
  if (maxGrade < 0) throw new Error('Distribusi belief tidak memiliki grade evaluasi.');

  const gradeCount = maxGrade + 1;
  const toMasses = beliefs => {
    const masses = Array(gradeCount).fill(0);
    for (const item of beliefs) masses[Number(item.grade)] += Number(item.belief);
    return masses;
  };

  // Persamaan basic probability assignment: m_n,i = w_i * beta_n,i.
  const first = evidence[0];
  let combinedMasses = toMasses(first.beliefs).map(value => value * first.weight);
  const firstBeliefTotal = first.beliefs.reduce((sum, item) => sum + Number(item.belief), 0);
  let tildeH = first.weight * (1 - firstBeliefTotal); // ignorance from incomplete assessment
  let barH = 1 - first.weight; // unassigned mass due to relative attribute weight

  for (let index = 1; index < evidence.length; index += 1) {
    const current = evidence[index];
    const nextMasses = toMasses(current.beliefs).map(value => value * current.weight);
    const nextBeliefTotal = current.beliefs.reduce((sum, item) => sum + Number(item.belief), 0);
    const nextTildeH = current.weight * (1 - nextBeliefTotal);
    const nextBarH = 1 - current.weight;

    const currentH = tildeH + barH;
    const nextH = nextTildeH + nextBarH;

    // Conflict is the sum of products assigned to mutually exclusive grades.
    let conflict = 0;
    for (let left = 0; left < gradeCount; left += 1) {
      for (let right = 0; right < gradeCount; right += 1) {
        if (left !== right) conflict += combinedMasses[left] * nextMasses[right];
      }
    }

    const denominator = 1 - conflict;
    if (denominator <= 1e-12) {
      throw new Error('Bukti antar-kriteria terlalu bertentangan untuk digabungkan dengan ER.');
    }
    const normalizer = 1 / denominator;

    const nextCombinedMasses = Array(gradeCount).fill(0);
    for (let grade = 0; grade < gradeCount; grade += 1) {
      nextCombinedMasses[grade] = normalizer * (
        combinedMasses[grade] * nextMasses[grade] +
        combinedMasses[grade] * nextH +
        currentH * nextMasses[grade]
      );
    }

    const nextCombinedTildeH = normalizer * (
      tildeH * nextTildeH +
      barH * nextTildeH +
      tildeH * nextBarH
    );
    const nextCombinedBarH = normalizer * barH * nextBarH;

    combinedMasses = nextCombinedMasses;
    tildeH = nextCombinedTildeH;
    barH = nextCombinedBarH;
  }

  // Convert combined probability masses to the final combined belief degrees.
  const finalDenominator = 1 - barH;
  if (finalDenominator <= 1e-12) {
    throw new Error('Hasil ER tidak dapat dinormalisasi.');
  }

  const beliefs = combinedMasses.map((mass, grade) => ({
    grade,
    belief: Math.max(0, mass / finalDenominator)
  }));
  const ignorance = Math.max(0, tildeH / finalDenominator);
  const total = beliefs.reduce((sum, item) => sum + item.belief, 0) + ignorance;
  if (Math.abs(total - 1) > 1e-6) {
    throw new Error(`Hasil ER tidak valid: total belief dan ignorance = ${total}.`);
  }

  return {
    beliefs: beliefs.filter(item => item.belief > 1e-12),
    ignorance
  };
}
