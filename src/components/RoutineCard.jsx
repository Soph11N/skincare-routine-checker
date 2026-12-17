import { useMemo, useState } from "react";
import ProductSearch from "./ProductSearch";
import InteractionReport from "./InteractionReport";
import {
  checkProduct,
  checkRoutineInteractions,
  getProductActiveGroups,
  getUserIngredients
} from "../utils/ingredientChecker";
import {
  AlertTriangleIcon,
  ChevronDownIcon,
  PlusIcon,
  ShieldCheckIcon,
  TrashIcon,
  XIcon
} from "./Icons";

function RoutineCard({
  routine,
  profile,
  onDelete,
  onAddProduct,
  onRemoveProduct
}) {
  const [showSearch, setShowSearch] = useState(false);
  const [expandedProductId, setExpandedProductId] = useState(null);

  const userIngredients = getUserIngredients(profile);

  const interactions = useMemo(
    () => checkRoutineInteractions(routine.products),
    [routine.products]
  );

  const conflictingProductIds = useMemo(() => {
    const ids = new Set();
    for (const interaction of interactions) {
      ids.add(interaction.productA.id);
      ids.add(interaction.productB.id);
    }
    return ids;
  }, [interactions]);

  const statusBadge =
    routine.products.length < 2 ? (
      <span className="status-pill status-neutral">
        {routine.products.length}{" "}
        {routine.products.length === 1 ? "product" : "products"}
      </span>
    ) : interactions.length > 0 ? (
      <span className="status-pill status-warning">
        <AlertTriangleIcon size={13} />
        {interactions.length}{" "}
        {interactions.length === 1 ? "interaction" : "interactions"}
      </span>
    ) : (
      <span className="status-pill status-safe">
        <ShieldCheckIcon size={13} />
        Compatible
      </span>
    );

  return (
    <section className="routine-card" aria-label={routine.name}>
      <div className="routine-card-header">
        <div className="routine-title-block">
          <h2>{routine.name}</h2>
          <div className="routine-meta-row">
            <span className="product-count">
              {routine.products.length}{" "}
              {routine.products.length === 1 ? "step" : "steps"}
            </span>
            {statusBadge}
          </div>
        </div>

        <button
          type="button"
          className="icon-button danger-icon-button"
          onClick={() => onDelete(routine.id)}
          aria-label={`Delete ${routine.name}`}
          title="Delete routine"
        >
          <TrashIcon size={16} />
        </button>
      </div>

      {routine.products.length > 0 ? (
        <ol className="product-list">
          {routine.products.map((product, index) => {
            const matches = checkProduct(product, profile);
            const activeGroups = getProductActiveGroups(product);
            const hasConflict = conflictingProductIds.has(product.id);
            const isExpanded = expandedProductId === product.id;

            return (
              <li
                key={product.id}
                className={`product-item ${
                  hasConflict ? "product-item-conflict" : ""
                }`}
              >
                <span className="step-number" aria-hidden="true">
                  {index + 1}
                </span>

                <div className="product-info">
                  <div className="product-name-row">
                    <span className="product-name">{product.name}</span>
                    {product.subcategory && (
                      <span className="category-pill">
                        {product.subcategory}
                      </span>
                    )}
                  </div>

                  {product.brand && (
                    <span className="product-brand">{product.brand}</span>
                  )}

                  {(activeGroups.length > 0 || hasConflict) && (
                    <div className="product-tags-row">
                      {activeGroups.map((group) => (
                        <span key={group.groupId} className="active-pill">
                          {group.shortLabel}
                        </span>
                      ))}
                      {hasConflict && (
                        <span className="conflict-pill">
                          <AlertTriangleIcon size={12} />
                          Interaction flagged
                        </span>
                      )}
                    </div>
                  )}

                  <div className="product-profile-check">
                    {!profile ? (
                      <span className="muted-note">
                        Ingredient preferences unavailable
                      </span>
                    ) : userIngredients.length === 0 ? (
                      <span className="muted-note">
                        No avoided ingredients set in profile
                      </span>
                    ) : !product.ingredients?.length ? (
                      <span className="muted-note">
                        Ingredient information unavailable
                      </span>
                    ) : matches.length > 0 ? (
                      <span className="warning-message">
                        Avoid list match: {matches.join(", ")}
                      </span>
                    ) : (
                      <span className="safe-message">
                        Safe for your profile avoid list
                      </span>
                    )}
                  </div>

                  {product.ingredients?.length > 0 && (
                    <div className="ingredients-toggle-wrap">
                      <button
                        type="button"
                        className="text-toggle-button"
                        onClick={() =>
                          setExpandedProductId(isExpanded ? null : product.id)
                        }
                      >
                        <span>
                          {isExpanded ? "Hide" : "View"} ingredients (
                          {product.ingredients.length})
                        </span>
                        <ChevronDownIcon size={14} rotated={isExpanded} />
                      </button>

                      {isExpanded && (
                        <p className="ingredients-preview">
                          {product.ingredients.join(", ")}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="icon-button remove-product-button"
                  onClick={() => onRemoveProduct(routine.id, product.id)}
                  aria-label={`Remove ${product.name}`}
                  title="Remove product"
                >
                  <XIcon size={15} />
                </button>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="empty-routine">
          <p>No products added to this routine yet.</p>
        </div>
      )}

      <div className="routine-interaction-section">
        <InteractionReport
          products={routine.products}
          interactions={interactions}
          compact
        />
      </div>

      <div className="routine-card-actions">
        <button
          type="button"
          className={
            showSearch
              ? "secondary-button full-width-button"
              : "primary-button full-width-button"
          }
          onClick={() => setShowSearch(!showSearch)}
        >
          {showSearch ? (
            <>
              <XIcon size={15} />
              <span>Close Product Search</span>
            </>
          ) : (
            <>
              <PlusIcon size={15} />
              <span>Add Products</span>
            </>
          )}
        </button>
      </div>

      {showSearch && (
        <ProductSearch
          routineId={routine.id}
          existingProducts={routine.products}
          profile={profile}
          onAddProduct={onAddProduct}
          onClose={() => setShowSearch(false)}
        />
      )}
    </section>
  );
}

export default RoutineCard;
