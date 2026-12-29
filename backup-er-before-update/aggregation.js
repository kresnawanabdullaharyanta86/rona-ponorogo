/**
 * Agregasi baseline berbobot atas utility tiap kriteria.
 * Ini belum mengklaim sebagai formulasi ER final. Ganti dengan
 * persamaan ER yang dipilih dalam Bab Metode dan uji dengan contoh hitung.
 */
export function aggregateEvidence(weightedUtilities) {
  const totalWeight = weightedUtilities.reduce((sum, item) => sum + item.weight, 0);
  if (!totalWeight) return 0;
  return weightedUtilities.reduce((sum, item) =>
    sum + (item.weight / totalWeight) * item.utility, 0
  );
}
