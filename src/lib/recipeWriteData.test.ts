import { describe, expect, it } from 'vitest';
import {
  buildRecipeWriteData,
  stripUndefinedFields,
} from '@/lib/recipeWriteData';

describe('stripUndefinedFields', () => {
  it('omits keys whose value is undefined', () => {
    const result = stripUndefinedFields({
      name: 'Täytekakku',
      notes: undefined,
      servings: undefined,
      category: 'Jälkiruuat',
    });

    expect(result).toEqual({
      name: 'Täytekakku',
      category: 'Jälkiruuat',
    });
    expect(Object.prototype.hasOwnProperty.call(result, 'notes')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(result, 'servings')).toBe(
      false
    );
  });
});

describe('buildRecipeWriteData', () => {
  it('saves a new single-component recipe with fractions and empty optionals', () => {
    const payload = buildRecipeWriteData({
      name: 'Täytekakku',
      category: 'Jälkiruuat',
      notes: '',
      servings: '',
      prepMinutes: '',
      cookMinutes: '',
      createdBy: 'user-uid-123',
      isMultiComponent: false,
      ingredients: [
        '1 1/2 dl sokeria',
        '2 dl vehnäjauhoja',
        '1 tl leivinjauhetta',
        '100 g voita',
        '2 kananmunaa',
      ],
      steps: [
        'Vatkaa voi ja sokeri.',
        'Lisää munat yksi kerrallaan.',
        'Sekoita jauhot ja leivinjauhe.',
      ],
      components: [],
    });

    expect(payload).toEqual({
      name: 'Täytekakku',
      category: 'Jälkiruuat',
      createdBy: 'user-uid-123',
      notes: '',
      ingredients: [
        '1 1/2 dl sokeria',
        '2 dl vehnäjauhoja',
        '1 tl leivinjauhetta',
        '100 g voita',
        '2 kananmunaa',
      ],
      steps: [
        'Vatkaa voi ja sokeri.',
        'Lisää munat yksi kerrallaan.',
        'Sekoita jauhot ja leivinjauhe.',
      ],
    });
    expect(payload).not.toHaveProperty('servings');
    expect(payload).not.toHaveProperty('prepMinutes');
    expect(payload).not.toHaveProperty('cookMinutes');
    expect(payload).not.toHaveProperty('components');
    expect(Object.values(payload).every(value => value !== undefined)).toBe(
      true
    );
  });

  it('includes notes and servings when provided', () => {
    const payload = buildRecipeWriteData({
      name: 'Keitto',
      category: 'Keitot',
      notes: 'Mausta lopuksi',
      servings: 4,
      prepMinutes: '',
      cookMinutes: '',
      createdBy: 'uid',
      isMultiComponent: false,
      ingredients: ['1 l vettä'],
      steps: ['Keitä'],
      components: [],
    });

    expect(payload.notes).toBe('Mausta lopuksi');
    expect(payload.servings).toBe(4);
  });

  it('includes prep and cook minutes when provided', () => {
    const payload = buildRecipeWriteData({
      name: 'Uunilohi',
      category: 'Uuniruuat',
      notes: '',
      servings: '',
      prepMinutes: 15,
      cookMinutes: 25,
      createdBy: 'uid',
      isMultiComponent: false,
      ingredients: ['400 g lohta'],
      steps: ['Paista'],
      components: [],
    });

    expect(payload.prepMinutes).toBe(15);
    expect(payload.cookMinutes).toBe(25);
  });
});
