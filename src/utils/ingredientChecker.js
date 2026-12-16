function normalizeIngredient(ingredient) {
  return (ingredient || "").toLowerCase().replace(/\u200B/g, "").trim();
}

export function getUserIngredients(profile) {
  if (!profile) {
    return [];
  }

  const ingredients = (profile.ingredientsToAvoid || "").split(",")
  return [...new Set(
    ingredients
      .map(normalizeIngredient)
      .filter((ingredient) => ingredient !== "")
  )];
}

export function checkProduct(product, profile) {
  const userIngredients = getUserIngredients(profile);

  const productIngredients = (product.ingredients || [])
    .map(normalizeIngredient);

  return userIngredients.filter((ingredient) =>
    productIngredients.includes(ingredient)
  );
}