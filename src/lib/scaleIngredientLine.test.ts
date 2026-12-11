import { describe, expect, it } from 'vitest';
import { scaleIngredientLine } from './scaleIngredientLine';

describe('scaleIngredientLine', () => {
  it('scales a plain amount with a unit', () => {
    expect(scaleIngredientLine('200 g', 0.5)).toBe('100 g');
  });

  it('scales a decimal comma amount', () => {
    expect(scaleIngredientLine('1,5 dl', 2)).toBe('3 dl');
  });

  it('scales a decimal dot amount', () => {
    expect(scaleIngredientLine('1.5 dl', 2)).toBe('3 dl');
  });

  it('scales a simple fraction into a decimal with a comma', () => {
    expect(scaleIngredientLine('1/2 dl', 0.5)).toBe('0,25 dl');
  });

  it('scales a mixed number', () => {
    expect(scaleIngredientLine('1 1/2 dl', 2)).toBe('3 dl');
    expect(scaleIngredientLine('1 1/2 dl', 0.5)).toBe('0,75 dl');
  });

  it('prints the decimal comma and drops trailing zeros', () => {
    expect(scaleIngredientLine('2 dl', 0.5)).toBe('1 dl');
    expect(scaleIngredientLine('1 dl', 3)).toBe('3 dl');
    expect(scaleIngredientLine('1/4 dl', 2)).toBe('0,5 dl');
    expect(scaleIngredientLine('1/3 dl', 1)).toBe('0,33 dl');
  });

  it('scales an amount without a unit', () => {
    expect(scaleIngredientLine('2', 3)).toBe('6');
  });

  it('scales a unit-bearing amount of any single word', () => {
    expect(scaleIngredientLine('2 kpl', 3)).toBe('6 kpl');
    expect(scaleIngredientLine('3 tl', 2)).toBe('6 tl');
  });

  it('keeps lines that do not start with a number', () => {
    expect(scaleIngredientLine('ripaus suolaa', 2)).toBe('ripaus suolaa');
  });

  it('keeps an empty line', () => {
    expect(scaleIngredientLine('', 2)).toBe('');
  });

  it('is a no-op for a factor of one', () => {
    expect(scaleIngredientLine('200 g', 1)).toBe('200 g');
    expect(scaleIngredientLine('1/2 dl', 1)).toBe('0,5 dl');
  });

  it('scales with a zero factor to zero', () => {
    expect(scaleIngredientLine('200 g', 0)).toBe('0 g');
  });

  it('ignores factors that are not finite numbers', () => {
    expect(scaleIngredientLine('200 g', Number.NaN)).toBe('200 g');
    expect(scaleIngredientLine('200 g', Number.POSITIVE_INFINITY)).toBe(
      '200 g'
    );
  });

  it('keeps lines with an unusable fraction', () => {
    expect(scaleIngredientLine('1/0 dl', 2)).toBe('1/0 dl');
  });
});
