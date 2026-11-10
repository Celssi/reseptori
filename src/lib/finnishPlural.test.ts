import { describe, expect, it } from 'vitest';
import {
  recipesCountLabel,
  servingsLabel,
  personsLabel,
} from './finnishPlural';

describe('finnish plural labels', () => {
  it('uses the singular for one', () => {
    expect(servingsLabel(1)).toBe('1 annos');
    expect(recipesCountLabel(1)).toBe('1 resepti');
    expect(personsLabel(1)).toBe('1 henkilö');
  });
  it('uses the partitive for other counts', () => {
    expect(servingsLabel(4)).toBe('4 annosta');
    expect(recipesCountLabel(0)).toBe('0 reseptiä');
    expect(personsLabel(2)).toBe('2 henkilöä');
  });
});
