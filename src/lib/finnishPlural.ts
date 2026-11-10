/** Finnish count labels: 1 uses the nominative singular, others the partitive. */
export function pluralFi(count: number, singular: string, partitive: string) {
  return `${count} ${count === 1 ? singular : partitive}`;
}

export const servingsLabel = (n: number) => pluralFi(n, 'annos', 'annosta');
export const recipesCountLabel = (n: number) =>
  pluralFi(n, 'resepti', 'reseptiä');
export const personsLabel = (n: number) => pluralFi(n, 'henkilö', 'henkilöä');
