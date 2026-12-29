/**
 * Utility baseline untuk satu kriteria.
 * Benefit: nilai lebih tinggi lebih baik.
 * Cost: nilai lebih rendah lebih baik.
 */
export function calculateUtility(value, min = 0, max = 5, attributeType = 'benefit') {
  if (max <= min) throw new Error('Batas maksimum harus lebih besar dari minimum.');
  const normalized = (Number(value) - min) / (max - min);
  const bounded = Math.min(1, Math.max(0, normalized));
  return attributeType === 'cost' ? 1 - bounded : bounded;
}
