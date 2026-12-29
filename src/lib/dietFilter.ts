import type { MenuCategory, MenuItem } from '../data/menu';

export type DietFilter = 'all' | 'veg' | 'non-veg';

const VEG_OPTIONS: readonly string[] = ['Veg', 'Paneer'];

function filterItem(item: MenuItem, wantsVeg: boolean): MenuItem | null {
  if (item.options) {
    const options = item.options.filter((o) => VEG_OPTIONS.includes(o.label) === wantsVeg);
    return options.length > 0 ? { ...item, options } : null;
  }
  // The PDF prints no diet mark on shakes; they are part of its veg combos, so they count as veg.
  const isVeg = (item.diet ?? 'veg') === 'veg';
  return isVeg === wantsVeg ? item : null;
}

/** Drops non-matching dishes, prices and empty categories. Egg counts as non-veg. */
export function filterByDiet(menu: readonly MenuCategory[], filter: DietFilter): readonly MenuCategory[] {
  if (filter === 'all') return menu;
  return menu
    .map((category) => ({
      ...category,
      items: category.items.map((i) => filterItem(i, filter === 'veg')).filter((i) => i !== null),
    }))
    .filter((category) => category.items.length > 0);
}
