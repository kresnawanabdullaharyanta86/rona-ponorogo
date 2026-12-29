/**
 * Mengubah nilai crisp menjadi derajat keyakinan pada skala 0..1.
 * Baseline linear ini hanya contoh pemetaan awal; tetapkan fungsi
 * transformasi final berdasarkan instrumen penelitian dan literatur.
 */
export function calculateBelief(value, min = 0, max = 5) {
  if (max <= min) throw new Error('Batas maksimum harus lebih besar dari minimum.');
  const normalized = (Number(value) - min) / (max - min);
  const bounded = Math.min(1, Math.max(0, normalized));
  return { low: 1 - bounded, high: bounded };
}
