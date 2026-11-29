import addToToday from "./tracker.js";
import { openRecipePopup } from "./recipesPopup.js";
import { getKosherType, kosherLabel, getMealType } from "./recipeMeta.js";

const MEAL_LABEL = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", anytime: "Anytime" };

function percentLevel(p) {
  return p >= 100 ? "full" : p >= 70 ? "high" : p >= 40 ? "mid" : "low";
}

/** "You have 6 of 8 ingredients (75%)" with a progress bar. */
export function createPercentBar(match) {
  const total = match.have.length + match.missing.length;
  const box = document.createElement("div");
  box.className = `percentBox level-${percentLevel(match.percent)}`;
  box.innerHTML = `
    <div class="percentRow">
      <span class="percentText"></span>
      <span class="percentNum"></span>
    </div>
    <div class="percentTrack"><div class="percentFill"></div></div>`;
  box.querySelector(".percentText").textContent = `You have ${match.have.length} of ${total} ingredients`;
  box.querySelector(".percentNum").textContent = `${match.percent}%`;
  box.querySelector(".percentFill").style.width = `${match.percent}%`;
  return box;
}

/**
 * Builds a recipe card element (same look on the search page and the fridge page).
 * @param recipe
 * @param extra optional element appended under the nutrition row
 * @param match optional result of matchRecipe (adds the "% you have" badge and bar)
 */
export function createRecipeCard(recipe, extra = null, match = null) {
  const card = document.createElement("div");
  card.className = "recipe-card";

  const kosher = getKosherType(recipe);

  card.innerHTML = `
    <div class="image-box">
      <span class="kosher-badge kosher-${kosher}">${kosherLabel(kosher)}</span>
      <div class="image-info">
        <span class="time"></span>
        <span class="meal-label"></span>
      </div>
    </div>

    <div class="recipe-content">
      <div class="recipe-title-row">
        <p class="recipe-title"></p>
        <button class="add-btn" type="button" aria-label="Add to today">+</button>
      </div>

      <div class="nutrition">
        <div class="nut cal">
          <p class="nut-label">CAL</p>
          <p class="nut-value calories"></p>
        </div>
        <div class="nut pro">
          <p class="nut-label">PRO</p>
          <p class="nut-value protein"></p>
        </div>
        <div class="nut carb">
          <p class="nut-label">CARB</p>
          <p class="nut-value carbs"></p>
        </div>
        <div class="nut fat">
          <p class="nut-label">FAT</p>
          <p class="nut-value fats"></p>
        </div>
      </div>

      <p class="view-recipe">Tap to view full recipe</p>
    </div>
  `;

  card.querySelector(".image-box").style.backgroundImage = `url(${recipe.image})`;
  card.querySelector(".time").textContent = `⏱ ${recipe.prepTime} min`;
  card.querySelector(".meal-label").textContent = MEAL_LABEL[getMealType(recipe)];
  card.querySelector(".recipe-title").textContent = recipe.name;
  card.querySelector(".calories").textContent = recipe.calories;
  card.querySelector(".protein").textContent = recipe.protein + "g";
  card.querySelector(".carbs").textContent = recipe.carbs + "g";
  card.querySelector(".fats").textContent = recipe.fat + "g";

  if (match) {
    const badge = document.createElement("span");
    badge.className = `percent-badge level-${percentLevel(match.percent)}`;
    badge.textContent = `${match.percent}%`;
    badge.title = "Ingredients you have";
    card.querySelector(".image-box").appendChild(badge);
    card.querySelector(".nutrition").after(createPercentBar(match));
  }

  if (extra) {
    (card.querySelector(".percentBox") || card.querySelector(".nutrition")).after(extra);
  }

  card.querySelector(".add-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    addToToday(recipe);
    window.location.assign("index.html");
  });

  card.addEventListener("click", () => openRecipePopup(recipe));

  return card;
}
