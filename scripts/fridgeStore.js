// What the user has at home (saved on the device), shared by the Fridge and Search pages.
import { DEFAULT_PANTRY, matchRecipe } from "./ingredients.js";

export const FRIDGE_STORAGE = "mesaFridge";   // [{ key, name, quantity, confidence }]
export const PANTRY_STORAGE = "mesaPantry";   // [key]

function loadJSON(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return Array.isArray(v) ? v : fallback;
  } catch {
    return fallback;
  }
}

export function loadFridge() {
  return loadJSON(FRIDGE_STORAGE, []);
}

export function loadPantry() {
  return loadJSON(PANTRY_STORAGE, DEFAULT_PANTRY);
}

/** Keys of everything the user has (fridge + pantry), or [] if the fridge is empty. */
export function loadHaveKeys() {
  const fridge = loadFridge();
  if (!fridge.length) return [];
  return [...new Set([...fridge.map(f => f.key), ...loadPantry()])];
}

/** Match info (incl. percent) for a recipe, or null if the user hasn't entered ingredients. */
export function percentMatch(recipe, haveKeys = loadHaveKeys()) {
  if (!haveKeys.length) return null;
  const m = matchRecipe(recipe, haveKeys);
  return { ...m, percent: Math.round(m.score * 100) };
}
