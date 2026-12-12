import { PlateIngredient } from '../data/bistroOrders';
import { PlateSlot } from '../kitchen/renderer';

export function findSmartPlateFor(plates: PlateSlot[], ingredient: PlateIngredient): number {
  const emptyIdx = plates.findIndex((p) => p.ingredients.length === 0);

  if (ingredient === 'fries') {
    if (emptyIdx >= 0) return emptyIdx;
    return 0;
  }

  if (ingredient === 'glazed_donut') {
    const needsDonut = plates.findIndex(
      (p) => !p.ingredients.includes('glazed_donut') && !p.ingredients.includes('toasted_bun') && !p.ingredients.includes('fries') && p.ingredients.length > 0
    );
    if (needsDonut >= 0) return needsDonut;
    if (emptyIdx >= 0) return emptyIdx;
  }

  if (ingredient === 'matcha_cream' || ingredient === 'berry_compote') {
    const donutPlate = plates.findIndex(
      (p) => p.ingredients.includes('glazed_donut') && !p.ingredients.includes('matcha_cream') && !p.ingredients.includes('berry_compote')
    );
    if (donutPlate >= 0) return donutPlate;
    if (emptyIdx >= 0) return emptyIdx;
  }

  if (ingredient === 'toasted_bun') {
    const hasMeatNoBun = plates.findIndex(
      (p) =>
        (p.ingredients.includes('cooked_beef') || p.ingredients.includes('cooked_chicken')) &&
        !p.ingredients.includes('toasted_bun')
    );
    if (hasMeatNoBun >= 0) return hasMeatNoBun;
    if (emptyIdx >= 0) return emptyIdx;
  }

  if (ingredient === 'cooked_beef' || ingredient === 'cooked_chicken') {
    const hasBunNoMeat = plates.findIndex(
      (p) =>
        p.ingredients.includes('toasted_bun') &&
        !p.ingredients.includes('cooked_beef') &&
        !p.ingredients.includes('cooked_chicken')
    );
    if (hasBunNoMeat >= 0) return hasBunNoMeat;
    if (emptyIdx >= 0) return emptyIdx;
  }

  if (ingredient === 'cheese') {
    const burgerNeedsCheese = plates.findIndex(
      (p) => p.ingredients.includes('cooked_beef') && !p.ingredients.includes('cheese')
    );
    if (burgerNeedsCheese >= 0) return burgerNeedsCheese;
  }

  if (ingredient === 'lettuce' || ingredient === 'tomato') {
    const chickenNeedsVeggie = plates.findIndex(
      (p) => p.ingredients.includes('cooked_chicken') && !p.ingredients.includes(ingredient)
    );
    if (chickenNeedsVeggie >= 0) return chickenNeedsVeggie;
  }

  // Fallback: non-empty non-fries plate with space, else empty plate
  const nonEmpty = plates.findIndex(
    (p) => p.ingredients.length > 0 && p.ingredients.length < 8 && !p.ingredients.includes('fries')
  );
  if (nonEmpty >= 0) return nonEmpty;
  return emptyIdx >= 0 ? emptyIdx : 0;
}
