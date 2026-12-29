import { describe, expect, test } from 'vitest';
import { filterByDiet } from '../lib/dietFilter';
import { QR_MENU } from './qrMenu';

const item = (name: string) => QR_MENU.flatMap((c) => c.items).find((i) => i.name === name);

describe('QR menu matches the PDF', () => {
  test('has every printed item', () => {
    expect(QR_MENU.map((c) => [c.label, c.items.length])).toEqual([
      ['Fries', 7],
      ['Burgers', 10],
      ['Wraps', 8],
      ['Combos', 5],
      ['Salad Bowls', 4],
      ['Beverages', 5],
      ['Pookies', 6],
      ['Add ons', 7],
    ]);
  });

  test('uses the PDF price where the website differs', () => {
    expect(item('Big Bite Loaded Fries')?.price).toBe(249);
    expect(item('Truffle Fries')?.price).toBe(303);
  });
});

describe('filterByDiet', () => {
  test('returns everything for "all"', () => {
    expect(filterByDiet(QR_MENU, 'all')).toBe(QR_MENU);
  });

  test('keeps only the matching prices of dishes with several', () => {
    const bowl = (diet: 'veg' | 'non-veg') =>
      filterByDiet(QR_MENU, diet)
        .find((c) => c.id === 'salads')
        ?.items[0].options?.map((o) => o.label);
    expect(bowl('veg')).toEqual(['Paneer']);
    expect(bowl('non-veg')).toEqual(['Egg', 'Chicken']);
  });

  test('counts egg as non-veg and unmarked shakes as veg', () => {
    const names = filterByDiet(QR_MENU, 'veg').flatMap((c) => c.items.map((i) => i.name));
    expect(names).toContain('Oreo Madness');
    expect(names).not.toContain('Egg');
    expect(names).not.toContain('The Ghostfather');
  });
});
