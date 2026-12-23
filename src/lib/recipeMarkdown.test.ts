import { describe, expect, it } from 'vitest';
import { parseRecipesFromMarkdown, recipesToMarkdown } from './recipeMarkdown';

const exportedAt = new Date('2026-12-23T10:00:00');

describe('recipesToMarkdown', () => {
  it('writes servings, times, ingredients, steps, and notes', () => {
    const markdown = recipesToMarkdown(
      [
        {
          name: 'Pannukakku',
          category: 'Leivonnaiset',
          ingredients: ['5 dl maitoa', '2 kananmunaa'],
          steps: ['Sekoita.', 'Paista uunissa.'],
          servings: 4,
          prepMinutes: 10,
          cookMinutes: 30,
          notes: 'Tarjoile hillon kanssa.',
        },
      ],
      exportedAt
    );

    expect(markdown).toContain('### Pannukakku');
    expect(markdown).toContain('**Annokset:** 4 henkilöä');
    expect(markdown).toContain('**Valmistusaika:** 10 min');
    expect(markdown).toContain('**Kypsennysaika:** 30 min');
    expect(markdown).toContain('- 5 dl maitoa');
    expect(markdown).toContain('1. Sekoita.');
    expect(markdown).toContain('Tarjoile hillon kanssa.');
  });
});

describe('parseRecipesFromMarkdown', () => {
  it('roundtrips the export format including components and times', () => {
    const markdown = recipesToMarkdown(
      [
        {
          name: 'Täytekakku',
          category: 'Jälkiruuat',
          ingredients: [],
          steps: [],
          components: [
            {
              name: 'Pohja',
              ingredients: ['3 kananmunaa'],
              steps: ['Vatkaa.'],
            },
            {
              name: 'Kuorrute',
              ingredients: ['2 dl kermaa'],
              steps: ['Vatkaa kermavaahto.'],
            },
          ],
          servings: 8,
          prepMinutes: 40,
          cookMinutes: 35,
          notes: 'Anna jäähtyä.',
        },
      ],
      exportedAt
    );

    expect(parseRecipesFromMarkdown(markdown)).toEqual([
      {
        name: 'Täytekakku',
        category: 'Jälkiruuat',
        ingredients: [],
        steps: [],
        components: [
          {
            name: 'Pohja',
            ingredients: ['3 kananmunaa'],
            steps: ['Vatkaa.'],
          },
          {
            name: 'Kuorrute',
            ingredients: ['2 dl kermaa'],
            steps: ['Vatkaa kermavaahto.'],
          },
        ],
        servings: 8,
        prepMinutes: 40,
        cookMinutes: 35,
        notes: 'Anna jäähtyä.',
      },
    ]);
  });

  it('parses a documented subset without the book header', () => {
    const markdown = `### Keitto

**Valmistusaika:** 15 min

**Ainekset:**

- 1 l vettä

**Valmistus:**

1. Keitä.
`;

    expect(parseRecipesFromMarkdown(markdown)).toEqual([
      {
        name: 'Keitto',
        category: '',
        ingredients: ['1 l vettä'],
        steps: ['Keitä.'],
        prepMinutes: 15,
      },
    ]);
  });

  it('returns an empty list when no recipes are found', () => {
    expect(
      parseRecipesFromMarkdown('# Muistiinpanoja\n\nEi reseptejä.')
    ).toEqual([]);
  });
});
