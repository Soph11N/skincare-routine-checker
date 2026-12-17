export function normalizeIngredient(ingredient) {
  return (ingredient || "")
    .toLowerCase()
    .replace(/\u200B/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function getUserIngredients(profile) {
  if (!profile) {
    return [];
  }

  const ingredients = (profile.ingredientsToAvoid || "").split(",");
  return [
    ...new Set(
      ingredients
        .map(normalizeIngredient)
        .filter((ingredient) => ingredient !== "")
    )
  ];
}

export function checkProduct(product, profile) {
  const userIngredients = getUserIngredients(profile);

  const productIngredients = (product?.ingredients || []).map(
    normalizeIngredient
  );

  return userIngredients.filter((ingredient) =>
    productIngredients.includes(ingredient)
  );
}

/**
 * Curated active ingredient groups matched against normalized INCI names
 * (excludes low-concentration pH adjusters like Citric Acid and polymer/preservative
 * lookalikes like Diazolidinyl Urea or Simulgel 600 PHA).
 */
export const INGREDIENT_GROUPS = {
  retinoids: {
    id: "retinoids",
    label: "Retinoids",
    shortLabel: "Retinoid",
    ingredients: new Set([
      "retinol",
      "retinal",
      "retinaldehyde",
      "tretinoin",
      "adapalene",
      "tazarotene",
      "isotretinoin",
      "hydroxypinacolone retinoate",
      "retinyl palmitate",
      "retinyl propionate",
      "retinyl acetate",
      "retinyl linoleate",
      "retinyl retinoate",
      "sodium retinoyl hyaluronate"
    ])
  },
  aha: {
    id: "aha",
    label: "AHA Exfoliants",
    shortLabel: "AHA",
    ingredients: new Set([
      "aha",
      "glycolic acid",
      "lactic acid",
      "mandelic acid",
      "malic acid",
      "tartaric acid"
    ])
  },
  bha: {
    id: "bha",
    label: "BHA Exfoliants",
    shortLabel: "BHA",
    ingredients: new Set([
      "bha",
      "salicylic acid",
      "betaine salicylate",
      "capryloyl salicylic acid"
    ])
  },
  vitaminC: {
    id: "vitaminC",
    label: "Pure Vitamin C",
    shortLabel: "Vitamin C",
    ingredients: new Set([
      "ascorbic acid",
      "l-ascorbic acid",
      "ethyl ascorbic acid",
      "3-o-ethyl ascorbic acid",
      "sodium ascorbate",
      "glutathione vitamin c tranexamic acid witch hazel water"
    ])
  },
  benzoylPeroxide: {
    id: "benzoylPeroxide",
    label: "Benzoyl Peroxide",
    shortLabel: "Benzoyl Peroxide",
    ingredients: new Set(["benzoyl peroxide"])
  },
  copperPeptides: {
    id: "copperPeptides",
    label: "Copper Peptides",
    shortLabel: "Copper Peptide",
    ingredients: new Set([
      "copper tripeptide-1",
      "bis (tripeptide-1) copper acetate",
      "copper heptapeptide-14 pantothenate",
      "copper lysinate/prolinate",
      "copper lysinate/\u200bprolinate"
    ].map(normalizeIngredient))
  },
  hydroquinone: {
    id: "hydroquinone",
    label: "Hydroquinone",
    shortLabel: "Hydroquinone",
    ingredients: new Set(["hydroquinone"])
  },
  sulfur: {
    id: "sulfur",
    label: "Sulfur",
    shortLabel: "Sulfur",
    ingredients: new Set(["sulfur"])
  }
};

export const INTERACTION_RULES = [
  {
    id: "retinoid-benzoyl-peroxide",
    groupsA: ["retinoids"],
    groupsB: ["benzoylPeroxide"],
    severity: "high",
    title: "Retinoids + Benzoyl Peroxide",
    reason:
      "Benzoyl peroxide can oxidize and degrade standard retinoids (like retinol and tretinoin), reducing effectiveness while causing excessive dryness and peeling.",
    recommendation:
      "Use Benzoyl Peroxide in your AM routine and Retinoids in your PM routine, or alternate them on different nights."
  },
  {
    id: "retinoid-exfoliating-acids",
    groupsA: ["retinoids"],
    groupsB: ["aha", "bha"],
    severity: "high",
    title: "Retinoids + Exfoliating Acids (AHA / BHA)",
    reason:
      "Layering retinoids with alpha or beta hydroxy acids accelerates cell turnover from two directions, frequently leading to barrier damage, redness, stinging, and flaking.",
    recommendation:
      "Alternate nights between exfoliating acids and retinoids, or keep acids in a morning step with sunscreen."
  },
  {
    id: "vitc-benzoyl-peroxide",
    groupsA: ["vitaminC"],
    groupsB: ["benzoylPeroxide"],
    severity: "high",
    title: "Vitamin C + Benzoyl Peroxide",
    reason:
      "Benzoyl peroxide is a strong oxidizing agent that rapidly oxidizes ascorbic acid, neutralizing Vitamin C's antioxidant benefits and increasing irritation.",
    recommendation:
      "Avoid applying these in the same routine—use Vitamin C in the morning and Benzoyl Peroxide at night (or on separate days)."
  },
  {
    id: "vitc-copper-peptides",
    groupsA: ["vitaminC"],
    groupsB: ["copperPeptides"],
    severity: "high",
    title: "Pure Vitamin C + Copper Peptides",
    reason:
      "Copper ions can catalyze the oxidation of ascorbic acid while low-pH Vitamin C can destabilize copper peptides, reducing the efficacy of both actives.",
    recommendation:
      "Separate them into different routines—apply Vitamin C in the AM and Copper Peptides in the PM."
  },
  {
    id: "hydroquinone-benzoyl-peroxide",
    groupsA: ["hydroquinone"],
    groupsB: ["benzoylPeroxide"],
    severity: "high",
    title: "Hydroquinone + Benzoyl Peroxide",
    reason:
      "Combining hydroquinone with benzoyl peroxide can cause temporary dark staining of the skin and pronounced irritation.",
    recommendation:
      "Do not layer together; use them at different times of day or consult a dermatologist for separate scheduling."
  },
  {
    id: "bpo-exfoliating-acids",
    groupsA: ["benzoylPeroxide"],
    groupsB: ["aha", "bha"],
    severity: "high",
    title: "Benzoyl Peroxide + Exfoliating Acids (AHA / BHA)",
    reason:
      "Both actives dry and resurface the skin; combining them in one routine significantly increases the risk of burning, peeling, and barrier sensitivity.",
    recommendation:
      "Use them on alternate days or separate AM/PM routines, and pair with a gentle barrier-repair moisturizer."
  },
  {
    id: "retinoid-vitc",
    groupsA: ["retinoids"],
    groupsB: ["vitaminC"],
    severity: "moderate",
    title: "Retinoids + Pure Vitamin C",
    reason:
      "Pure Vitamin C works best at a lower pH than retinol, and layering two high-potency actives together can trigger irritation and redness on sensitive skin.",
    recommendation:
      "For best stability and comfort, use Vitamin C in the AM (under SPF) and Retinoids in the PM."
  },
  {
    id: "copper-peptides-acids",
    groupsA: ["copperPeptides"],
    groupsB: ["aha", "bha"],
    severity: "moderate",
    title: "Copper Peptides + Exfoliating Acids (AHA / BHA)",
    reason:
      "Low-pH exfoliating acids can hydrolyze and destabilize copper peptides, diminishing their firming and reparative benefits.",
    recommendation:
      "Apply exfoliating acids and copper peptides on alternating days or at opposite ends of the day."
  },
  {
    id: "vitc-exfoliating-acids",
    groupsA: ["vitaminC"],
    groupsB: ["aha", "bha"],
    severity: "moderate",
    title: "Pure Vitamin C + Exfoliating Acids (AHA / BHA)",
    reason:
      "Layering multiple low-pH acidic products at once can over-sensitize the skin, causing stinging, flushing, or a weakened moisture barrier.",
    recommendation:
      "Use Vitamin C in the morning and save AHA/BHA exfoliants for the evening."
  },
  {
    id: "aha-bha-stacking",
    groupsA: ["aha", "bha"],
    groupsB: ["aha", "bha"],
    severity: "moderate",
    title: "Multiple Exfoliating Acids (AHA / BHA Stacking)",
    reason:
      "Using two separate AHA or BHA products in the same routine compounds exfoliation and increases the risk of over-exfoliation, dryness, and sensitivity.",
    recommendation:
      "Stick to a single exfoliating product per routine unless advised by a dermatologist."
  },
  {
    id: "duplicate-retinoids",
    groupsA: ["retinoids"],
    groupsB: ["retinoids"],
    severity: "moderate",
    title: "Multiple Retinoid Products",
    reason:
      "Stacking two separate retinoid products in one routine increases retinization side effects (peeling, dryness, erythema) without improving results.",
    recommendation:
      "Choose one retinoid treatment per routine to protect your skin barrier."
  },
  {
    id: "sulfur-strong-actives",
    groupsA: ["sulfur"],
    groupsB: ["retinoids", "benzoylPeroxide", "aha", "bha"],
    severity: "moderate",
    title: "Sulfur + Strong Acne/Exfoliating Actives",
    reason:
      "Sulfur has a strong drying and keratolytic effect; layering it with retinoids, benzoyl peroxide, or exfoliating acids increases irritation and flaking.",
    recommendation:
      "Space sulfur treatments away from other potent leave-on actives on alternate days."
  }
];

/**
 * Extracts active ingredient groups found in a product.
 * Returns an array of { groupId, label, shortLabel, matchedIngredients }.
 */
export function getProductActiveGroups(product) {
  const rawIngredients = product?.ingredients || [];
  const groupMatches = new Map();

  for (const raw of rawIngredients) {
    const normalized = normalizeIngredient(raw);
    if (!normalized) continue;

    for (const group of Object.values(INGREDIENT_GROUPS)) {
      if (group.ingredients.has(normalized)) {
        if (!groupMatches.has(group.id)) {
          groupMatches.set(group.id, {
            groupId: group.id,
            label: group.label,
            shortLabel: group.shortLabel,
            matchedIngredients: []
          });
        }
        const entry = groupMatches.get(group.id);
        if (!entry.matchedIngredients.includes(raw)) {
          entry.matchedIngredients.push(raw);
        }
      }
    }
  }

  return Array.from(groupMatches.values());
}

function collectMatchedIngredients(activeGroups, targetGroupIds) {
  const matched = [];
  for (const group of activeGroups) {
    if (targetGroupIds.includes(group.groupId)) {
      for (const ing of group.matchedIngredients) {
        if (!matched.includes(ing)) {
          matched.push(ing);
        }
      }
    }
  }
  return matched;
}

/**
 * Checks for negative ingredient interactions between two DIFFERENT products.
 */
export function checkPairInteraction(productA, productB) {
  if (!productA || !productB || productA.id === productB.id) {
    return [];
  }

  const activesA = getProductActiveGroups(productA);
  const activesB = getProductActiveGroups(productB);

  if (activesA.length === 0 || activesB.length === 0) {
    return [];
  }

  const interactions = [];

  for (const rule of INTERACTION_RULES) {
    const aMatchesRuleA = collectMatchedIngredients(activesA, rule.groupsA);
    const bMatchesRuleB = collectMatchedIngredients(activesB, rule.groupsB);

    const aMatchesRuleB = collectMatchedIngredients(activesA, rule.groupsB);
    const bMatchesRuleA = collectMatchedIngredients(activesB, rule.groupsA);

    const forwardHit = aMatchesRuleA.length > 0 && bMatchesRuleB.length > 0;
    const reverseHit = aMatchesRuleB.length > 0 && bMatchesRuleA.length > 0;

    if (!forwardHit && !reverseHit) {
      continue;
    }

    const ingredientsA = forwardHit
      ? [...new Set([...aMatchesRuleA, ...(reverseHit ? aMatchesRuleB : [])])]
      : aMatchesRuleB;

    const ingredientsB = forwardHit
      ? [...new Set([...bMatchesRuleB, ...(reverseHit ? bMatchesRuleA : [])])]
      : bMatchesRuleA;

    interactions.push({
      id: `${productA.id}__${productB.id}__${rule.id}`,
      ruleId: rule.id,
      productA,
      productB,
      severity: rule.severity,
      title: rule.title,
      reason: rule.reason,
      recommendation: rule.recommendation,
      ingredientsA,
      ingredientsB
    });
  }

  return interactions;
}

const SEVERITY_ORDER = {
  high: 0,
  moderate: 1
};

/**
 * Checks all unique pairs of different products within a routine.
 */
export function checkRoutineInteractions(products = []) {
  if (!Array.isArray(products) || products.length < 2) {
    return [];
  }

  const allInteractions = [];

  for (let i = 0; i < products.length; i += 1) {
    for (let j = i + 1; j < products.length; j += 1) {
      const pairInteractions = checkPairInteraction(products[i], products[j]);
      allInteractions.push(...pairInteractions);
    }
  }

  return allInteractions.sort(
    (a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]
  );
}

/**
 * Checks whether adding a candidate product would introduce negative
 * interactions with any product already in the routine.
 */
export function checkCandidateProductInteractions(
  candidateProduct,
  existingProducts = []
) {
  if (!candidateProduct || !Array.isArray(existingProducts)) {
    return [];
  }

  const interactions = [];
  for (const existing of existingProducts) {
    if (existing.id === candidateProduct.id) continue;
    interactions.push(...checkPairInteraction(candidateProduct, existing));
  }

  return interactions.sort(
    (a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]
  );
}
