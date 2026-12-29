/**
 * Memetakan skor numerik ke distribusi derajat keyakinan pada enam grade
 * evaluasi (0..5). Nilai di antara dua grade dibagi secara linear.
 * Untuk atribut cost, arah grade dibalik agar grade lebih tinggi selalu lebih baik.
 */
export function calculateBelief(
  value,
  min = 0,
  max = 5,
  attributeType = 'benefit',
  gradeCount = 6
) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) throw new Error('Nilai penilaian harus berupa angka.');
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) {
    throw new Error('Batas maksimum harus lebih besar dari minimum.');
  }
  if (numericValue < min || numericValue > max) {
    throw new Error(`Nilai ${numericValue} berada di luar skala ${min} sampai ${max}.`);
  }
  if (attributeType !== 'benefit' && attributeType !== 'cost') {
    throw new Error(`Jenis atribut tidak dikenal: ${attributeType}`);
  }
  if (!Number.isInteger(gradeCount) || gradeCount < 2) {
    throw new Error('Jumlah grade minimal dua.');
  }

  let normalized = (numericValue - min) / (max - min);
  if (attributeType === 'cost') normalized = 1 - normalized;

  const position = normalized * (gradeCount - 1);
  const lowerGrade = Math.floor(position + Number.EPSILON);
  const upperGrade = Math.ceil(position - Number.EPSILON);

  if (lowerGrade === upperGrade) {
    return [{ grade: lowerGrade, belief: 1 }];
  }

  const upperBelief = position - lowerGrade;
  const lowerBelief = 1 - upperBelief;
  return [
    { grade: lowerGrade, belief: lowerBelief },
    { grade: upperGrade, belief: upperBelief }
  ].filter(item => item.belief > 0);
}
