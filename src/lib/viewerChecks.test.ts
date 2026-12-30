import { describe, expect, it } from 'vitest';
import { parseChecks, viewerChecksStorageKey } from '@/lib/viewerChecks';

describe('parseChecks', () => {
  it('returns empty lists for invalid JSON', () => {
    expect(parseChecks('not json', 3, 2)).toEqual({
      ingredients: [],
      steps: [],
    });
    expect(parseChecks('{', 3, 2)).toEqual({ ingredients: [], steps: [] });
  });

  it('returns empty lists for a null or empty raw value', () => {
    expect(parseChecks(null, 3, 2)).toEqual({ ingredients: [], steps: [] });
    expect(parseChecks('', 3, 2)).toEqual({ ingredients: [], steps: [] });
  });

  it('returns empty lists when the parsed value is not an object', () => {
    expect(parseChecks('[1,2]', 3, 2)).toEqual({ ingredients: [], steps: [] });
    expect(parseChecks('"hello"', 3, 2)).toEqual({
      ingredients: [],
      steps: [],
    });
    expect(parseChecks('42', 3, 2)).toEqual({ ingredients: [], steps: [] });
  });

  it('treats a missing key as an empty list', () => {
    expect(parseChecks('{"ingredients":[0,1]}', 3, 2)).toEqual({
      ingredients: [0, 1],
      steps: [],
    });
    expect(parseChecks('{"steps":[0]}', 3, 2)).toEqual({
      ingredients: [],
      steps: [0],
    });
    expect(parseChecks('{}', 3, 2)).toEqual({ ingredients: [], steps: [] });
  });

  it('drops indices that fall outside the current counts', () => {
    expect(parseChecks('{"ingredients":[0,5,1],"steps":[0,9]}', 3, 2)).toEqual({
      ingredients: [0, 1],
      steps: [0],
    });
  });

  it('drops negative, fractional and non-number entries', () => {
    expect(parseChecks('{"ingredients":[-1,1.5,"2",true,null],"steps":[1]}', 3, 2)).toEqual({
      ingredients: [],
      steps: [1],
    });
  });

  it('keeps in-range indices in stored order and drops duplicates', () => {
    expect(parseChecks('{"ingredients":[2,0,0],"steps":[]}', 3, 2)).toEqual({
      ingredients: [2, 0],
      steps: [],
    });
  });
});

describe('viewerChecksStorageKey', () => {
  it('namespaces the key per recipe', () => {
    expect(viewerChecksStorageKey('abc123')).toBe('reseptori-checks:abc123');
  });
});
