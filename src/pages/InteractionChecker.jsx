import { useEffect, useMemo, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import products from "../data/products.json";
import ProductSearch from "../components/ProductSearch";
import InteractionReport from "../components/InteractionReport";
import {
  checkProduct,
  checkRoutineInteractions,
  getProductActiveGroups,
  getUserIngredients
} from "../utils/ingredientChecker";
import {
  AlertTriangleIcon,
  FlaskIcon,
  LayersIcon,
  TrashIcon,
  XIcon
} from "../components/Icons";

function findSampleProduct(predicate) {
  return products.find(predicate) || null;
}

function findSingleActiveProduct(ingredientName, fallbackPredicate) {
  return (
    products.find(
      (p) =>
        p.ingredients?.includes(ingredientName) &&
        getProductActiveGroups(p).length === 1
    ) || findSampleProduct(fallbackPredicate)
  );
}

const PRESET_COMBINATIONS = [
  {
    id: "retinol-aha",
    label: "Retinol + Glycolic Acid",
    tag: "High Conflict",
    findPair: () => [
      findSingleActiveProduct(
        "Retinol",
        (p) =>
          p.ingredients?.includes("Retinol") &&
          !p.ingredients?.includes("Glycolic Acid")
      ),
      findSingleActiveProduct(
        "Glycolic Acid",
        (p) =>
          p.ingredients?.includes("Glycolic Acid") &&
          !p.ingredients?.includes("Retinol")
      )
    ]
  },
  {
    id: "vitc-bpo",
    label: "Vitamin C + Benzoyl Peroxide",
    tag: "High Conflict",
    findPair: () => [
      findSingleActiveProduct(
        "Ascorbic Acid",
        (p) =>
          p.ingredients?.includes("Ascorbic Acid") &&
          !p.ingredients?.includes("Benzoyl Peroxide")
      ),
      findSingleActiveProduct(
        "Benzoyl Peroxide",
        (p) => p.ingredients?.includes("Benzoyl Peroxide")
      )
    ]
  },
  {
    id: "copper-vitc",
    label: "Copper Peptides + Vitamin C",
    tag: "High Conflict",
    findPair: () => [
      findSingleActiveProduct(
        "Copper Tripeptide-1",
        (p) =>
          p.ingredients?.includes("Copper Tripeptide-1") &&
          !p.ingredients?.includes("Ascorbic Acid")
      ),
      findSingleActiveProduct(
        "Ascorbic Acid",
        (p) =>
          p.ingredients?.includes("Ascorbic Acid") &&
          !p.ingredients?.includes("Copper Tripeptide-1")
      )
    ]
  },
  {
    id: "safe-duo",
    label: "Niacinamide + Hydrating Cream",
    tag: "Compatible",
    findPair: () => [
      findSampleProduct((p) => p.name === "Niacinamide 10% + Zinc 1%"),
      findSampleProduct(
        (p) =>
          p.subcategory === "moisturizer" &&
          getProductActiveGroups(p).length === 0
      )
    ]
  }
];

function InteractionChecker({ user }) {
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (!user?.uid) {
      return;
    }

    let cancelled = false;
    async function loadProfile() {
      try {
        const snapshot = await getDoc(doc(db, "users", user.uid));
        if (!cancelled) {
          setProfile(
            snapshot.exists() ? snapshot.data() : { ingredientsToAvoid: "" }
          );
        }
      } catch (error) {
        console.error("Error loading profile for checker:", error);
      }
    }

    loadProfile();
    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  const activeProfile = user?.uid ? profile : null;

  const interactions = useMemo(
    () => checkRoutineInteractions(selectedProducts),
    [selectedProducts]
  );

  const conflictingIds = useMemo(() => {
    const ids = new Set();
    for (const item of interactions) {
      ids.add(item.productA.id);
      ids.add(item.productB.id);
    }
    return ids;
  }, [interactions]);

  const userIngredients = getUserIngredients(activeProfile);

  function handleAddProduct(_, product) {
    setSelectedProducts((prev) => {
      if (prev.some((existing) => existing.id === product.id)) {
        return prev;
      }
      return [...prev, product];
    });
  }

  function handleRemoveProduct(productId) {
    setSelectedProducts((prev) => prev.filter((item) => item.id !== productId));
  }

  function handleApplyPreset(preset) {
    const pair = preset.findPair().filter(Boolean);
    if (pair.length >= 2) {
      setSelectedProducts(pair);
    }
  }

  return (
    <main className="page-container checker-page">
      <section className="page-hero">
        <div className="hero-badge">
          <FlaskIcon size={16} />
          <span>Cross-Product Ingredient Analyzer</span>
        </div>
        <h1>Product Interaction Checker</h1>
        <p className="page-subtitle">
          Compare two or more skincare products side by side to detect
          incompatible active ingredients, oxidation risks, and over-exfoliation
          conflicts before layering them together.
        </p>

        <div className="preset-bar">
          <span className="preset-label">Try an example pair:</span>
          <div className="preset-chips">
            {PRESET_COMBINATIONS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className="preset-chip"
                onClick={() => handleApplyPreset(preset)}
              >
                <span>{preset.label}</span>
                <span
                  className={
                    preset.tag === "Compatible"
                      ? "preset-tag safe"
                      : "preset-tag conflict"
                  }
                >
                  {preset.tag}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="checker-layout">
        <section className="checker-panel checker-tray-panel">
          <div className="panel-header">
            <div className="panel-title-group">
              <LayersIcon size={18} />
              <div>
                <h2>Selected Products ({selectedProducts.length})</h2>
                <p>Choose at least 2 products from the catalog to compare.</p>
              </div>
            </div>

            {selectedProducts.length > 0 && (
              <button
                type="button"
                className="secondary-button compact-button"
                onClick={() => setSelectedProducts([])}
              >
                <TrashIcon size={14} />
                <span>Clear All</span>
              </button>
            )}
          </div>

          {selectedProducts.length > 0 ? (
            <div className="selected-products-grid">
              {selectedProducts.map((product) => {
                const activeGroups = getProductActiveGroups(product);
                const avoidMatches =
                  activeProfile && userIngredients.length > 0
                    ? checkProduct(product, activeProfile)
                    : [];
                const hasConflict = conflictingIds.has(product.id);

                return (
                  <div
                    key={product.id}
                    className={`selected-product-card ${
                      hasConflict ? "has-conflict" : ""
                    }`}
                  >
                    <div className="selected-product-top">
                      <div>
                        <h3>{product.name}</h3>
                        <p className="product-brand">
                          {product.brand}
                          {product.subcategory ? ` • ${product.subcategory}` : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="icon-button"
                        onClick={() => handleRemoveProduct(product.id)}
                        aria-label={`Remove ${product.name}`}
                      >
                        <XIcon size={15} />
                      </button>
                    </div>

                    <div className="selected-product-tags">
                      {activeGroups.length > 0 ? (
                        activeGroups.map((group) => (
                          <span key={group.groupId} className="active-pill">
                            {group.label}: {group.matchedIngredients.join(", ")}
                          </span>
                        ))
                      ) : (
                        <span className="neutral-pill">
                          No high-risk conflicting actives detected
                        </span>
                      )}

                      {hasConflict && (
                        <span className="conflict-pill">
                          <AlertTriangleIcon size={12} />
                          Conflicts with another selected product
                        </span>
                      )}

                      {avoidMatches.length > 0 && (
                        <span className="avoid-pill">
                          Profile avoid match: {avoidMatches.join(", ")}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-tray">
              <p>
                No products selected yet. Use the search panel or click an
                example pair above to run an interaction check.
              </p>
            </div>
          )}

          <div className="checker-report-wrap">
            <InteractionReport
              products={selectedProducts}
              interactions={interactions}
            />
          </div>
        </section>

        <aside className="checker-panel checker-search-panel">
          <ProductSearch
            routineId="checker"
            existingProducts={selectedProducts}
            profile={activeProfile}
            onAddProduct={handleAddProduct}
            title="Select Products to Compare"
            actionLabel="Compare"
            closeOnAdd={false}
          />
        </aside>
      </div>
    </main>
  );
}

export default InteractionChecker;
