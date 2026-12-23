import { describe, expect, it } from 'vitest';
import { minutesLabel, parseOptionalMinutes } from './recipeMinutes';

describe('parseOptionalMinutes', () => {
  it('accepts positive numbers and numeric strings', () => {
    expect(parseOptionalMinutes(20)).toBe(20);
    expect(parseOptionalMinutes(15.8)).toBe(15);
    expect(parseOptionalMinutes('35 min')).toBe(35);
  });

  it('rejects empty, zero, and invalid values', () => {
    expect(parseOptionalMinutes('')).toBeUndefined();
    expect(parseOptionalMinutes(0)).toBeUndefined();
    expect(parseOptionalMinutes(-5)).toBeUndefined();
    expect(parseOptionalMinutes(undefined)).toBeUndefined();
    expect(parseOptionalMinutes('ei aikaa')).toBeUndefined();
  });
});

describe('minutesLabel', () => {
  it('formats minutes in Finnish', () => {
    expect(minutesLabel(1)).toBe('1 min');
    expect(minutesLabel(45)).toBe('45 min');
  });
});
