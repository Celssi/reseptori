/** Parses a stored or imported minute value. Empty, zero, and invalid become undefined. */
export function parseOptionalMinutes(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 1) {
    return Math.floor(value);
  }
  if (typeof value === 'string' && value.trim()) {
    const match = value.trim().match(/^(\d+)/);
    if (!match) return undefined;
    const n = Number.parseInt(match[1], 10);
    if (Number.isFinite(n) && n >= 1) {
      return n;
    }
  }
  return undefined;
}

export function minutesLabel(minutes: number): string {
  return `${minutes} min`;
}
