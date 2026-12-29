/**
 * Mengubah nilai/tingkatan evaluasi menjadi utility pada rentang 0..1.
 * Benefit: nilai lebih tinggi lebih baik. Cost: nilai lebih rendah lebih baik.
 */
export function calculateUtility(value, min = 0, max = 5, attributeType = 'benefit') {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) throw new Error('Nilai utility harus berupa angka.');
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) {
    throw new Error('Batas maksimum harus lebih besar dari minimum.');
  }
  if (attributeType !== 'benefit' && attributeType !== 'cost') {
    throw new Error(`Jenis atribut tidak dikenal: ${attributeType}`);
  }

  const normalized = (numericValue - min) / (max - min);
  const bounded = Math.min(1, Math.max(0, normalized));
  return attributeType === 'cost' ? 1 - bounded : bounded;
}
