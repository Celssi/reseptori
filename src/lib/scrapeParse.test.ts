import { describe, expect, it } from 'vitest';
import { parseAIResponse } from './scrapeParse';

describe('parseAIResponse', () => {
  it('parses a clean JSON object', () => {
    expect(
      parseAIResponse(
        JSON.stringify({
          name: 'Pannukakku',
          ingredients: ['2 dl maitoa'],
          steps: ['Paista'],
        })
      )
    ).toEqual({
      name: 'Pannukakku',
      ingredients: ['2 dl maitoa'],
      steps: ['Paista'],
    });
  });

  it('strips a markdown fence', () => {
    const parsed = parseAIResponse(
      '```json\n{"name":"Keitto","ingredients":[],"steps":[]}\n```'
    );
    expect(parsed?.name).toBe('Keitto');
  });

  it('returns null for an error payload', () => {
    expect(parseAIResponse('{"error":"Ei reseptiä"}')).toBeNull();
  });
});
