// One of: `1`, `1,5`, `1.5`, optionally followed by a fraction part for
// mixed numbers (`1 1/2`), or a simple fraction (`1/2`).
const LEADING_AMOUNT =
  /^(\d+(?:[.,]\d+)?(?:\s+\d+\s*\/\s*\d+)?|\d+\s*\/\s*\d+)(?=\s|$)(.*)$/;

export interface ParsedIngredientLine {
  amount: number;
  /** Everything after the amount, e.g. `dl maitoa`. */
  rest: string;
}

/** Splits a line into its leading amount and the rest, if it has an amount. */
export function parseIngredientLine(
  line: string
): ParsedIngredientLine | undefined {
  const match = LEADING_AMOUNT.exec(line);
  if (!match) {
    return undefined;
  }
  const amount = parseAmount(match[1]);
  if (amount === undefined) {
    return undefined;
  }
  return { amount, rest: match[2].trim() };
}

export function formatIngredientLine({
  amount,
  rest,
}: ParsedIngredientLine): string {
  const rounded = Math.round(amount * 100) / 100;
  const printed = String(rounded).replace('.', ',');
  return rest ? `${printed} ${rest}` : printed;
}

/**
 * Scales the leading amount of an ingredient line.
 *
 * Accepts plain numbers (`1`, `1,5`, `1.5`), simple fractions (`1/2`) and
 * mixed numbers (`1 1/2`). A single-word unit may follow the amount (`dl`,
 * `g`, `kg`, `tl`, `rkl`, `kpl` or any other single word); the unit is kept
 * unchanged. Lines that do not start with a number or fraction (e.g.
 * `ripaus suolaa`) and empty lines are returned unchanged. The scaled amount
 * is printed with a decimal comma and at most two decimals, without trailing
 * zeros.
 */
export function scaleIngredientLine(line: string, factor: number): string {
  const parsed = parseIngredientLine(line);
  if (!parsed) {
    return line;
  }

  const scaled = parsed.amount * factor;
  if (!Number.isFinite(scaled)) {
    return line;
  }

  return formatIngredientLine({ amount: scaled, rest: parsed.rest });
}

/**
 * Parses the supported amount shapes. Returns `undefined` for anything that
 * is not a finite number, e.g. a fraction with a zero denominator.
 */
function parseAmount(amountText: string): number | undefined {
  const trimmed = amountText.trim();

  const mixedMatch = /^(\d+(?:[.,]\d+)?)\s+(\d+)\s*\/\s*(\d+)$/.exec(trimmed);
  if (mixedMatch) {
    const denominator = Number(mixedMatch[3]);
    if (denominator === 0) {
      return undefined;
    }
    return (
      Number(mixedMatch[1].replace(',', '.')) +
      Number(mixedMatch[2]) / denominator
    );
  }

  const fractionMatch = /^(\d+)\s*\/\s*(\d+)$/.exec(trimmed);
  if (fractionMatch) {
    const denominator = Number(fractionMatch[2]);
    if (denominator === 0) {
      return undefined;
    }
    return Number(fractionMatch[1]) / denominator;
  }

  const parsed = Number(trimmed.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : undefined;
}
