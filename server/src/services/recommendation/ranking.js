export function rankAlternatives(alternatives) {
  return [...alternatives]
    .sort((a, b) => b.score - a.score)
    .map((item, index) => ({ ...item, rank: index + 1 }));
}
