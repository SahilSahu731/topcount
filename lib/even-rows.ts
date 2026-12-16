/** Spreads `n` cards over rows of at most `most`, so no row ends in a gap. Returns each card's share of 12 columns. */
export const evenRows = (n: number, most: number): number[] => {
  const rows = Math.ceil(n / most);
  return Array.from({ length: rows }, (_, r) => Math.floor(n / rows) + (r < n % rows ? 1 : 0)).flatMap((k) => Array<number>(k).fill(12 / k));
};
