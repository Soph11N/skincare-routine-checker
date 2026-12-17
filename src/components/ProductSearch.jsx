import { useMemo, useState } from "react";
import products from "../data/products.json";
import {
  checkCandidateProductInteractions,
  checkProduct,
  getProductActiveGroups
} from "../utils/ingredientChecker";
import { SearchIcon, XIcon } from "./Icons";

function ProductSearch({
  routineId,
  existingProducts = [],
  profile = null,
  onAddProduct,
  onClose,
  title = "Add a Product",
  actionLabel = "Add",
  closeOnAdd = true
}) {
  const [searchTerm, setSearchTerm] = useState("");

  const existingIds = useMemo(
    () => new Set(existingProducts.map((product) => product.id)),
    [existingProducts]
  );

  const { visibleProducts, totalMatches } = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const matches = query
      ? products.filter(
          (product) =>
            product.name.toLowerCase().includes(query) ||
            (product.brand || "").toLowerCase().includes(query) ||
            (product.subcategory || "").toLowerCase().includes(query) ||
            (product.category || "").toLowerCase().includes(query)
        )
      : products;

    return {
      visibleProducts: matches.slice(0, 20),
      totalMatches: matches.length
    };
  }, [searchTerm]);

  return (
    <div className="product-search">
      <div className="search-header">
        <div>
          <h3>{title}</h3>
          <p className="search-meta">
            Showing {visibleProducts.length} of {totalMatches} products
          </p>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="icon-button"
            aria-label="Close product search"
          >
            <XIcon size={16} />
          </button>
        )}
      </div>

      <div className="search-input-wrap">
        <SearchIcon size={16} />
        <input
          type="text"
          placeholder="Search by product name, brand, or type (e.g. serum, cleanser)..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
        {searchTerm && (
          <button
            type="button"
            className="clear-search-button"
            onClick={() => setSearchTerm("")}
            aria-label="Clear search"
          >
            <XIcon size={14} />
          </button>
        )}
      </div>

      <div className="search-results">
        {visibleProducts.length > 0 ? (
          visibleProducts.map((product) => {
            const isAdded = existingIds.has(product.id);
            const activeGroups = getProductActiveGroups(product);
            const avoidMatches = profile ? checkProduct(product, profile) : [];
            const potentialConflicts =
              !isAdded && existingProducts.length > 0
                ? checkCandidateProductInteractions(product, existingProducts)
                : [];

            return (
              <div className="search-result" key={product.id}>
                <div className="search-result-info">
                  <div className="search-result-title-row">
                    <h4>{product.name}</h4>
                    {product.subcategory && (
                      <span className="category-pill">{product.subcategory}</span>
                    )}
                  </div>
                  <p className="search-result-brand">{product.brand}</p>

                  {(activeGroups.length > 0 ||
                    avoidMatches.length > 0 ||
                    potentialConflicts.length > 0) && (
                    <div className="search-result-badges">
                      {activeGroups.slice(0, 3).map((group) => (
                        <span key={group.groupId} className="active-pill">
                          {group.shortLabel}
                        </span>
                      ))}
                      {avoidMatches.length > 0 && (
                        <span className="avoid-pill">
                          Avoid: {avoidMatches.join(", ")}
                        </span>
                      )}
                      {potentialConflicts.length > 0 && (
                        <span className="conflict-preview-pill">
                          {potentialConflicts.length} routine{" "}
                          {potentialConflicts.length === 1
                            ? "conflict"
                            : "conflicts"}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className={
                    isAdded
                      ? "secondary-button added-button"
                      : "primary-button compact-button"
                  }
                  disabled={isAdded}
                  onClick={() => {
                    onAddProduct(routineId, product);
                    if (closeOnAdd && onClose) {
                      onClose();
                    }
                  }}
                >
                  {isAdded ? "Added" : actionLabel}
                </button>
              </div>
            );
          })
        ) : (
          <p className="empty-search">
            No products matched &ldquo;{searchTerm}&rdquo;.
          </p>
        )}
      </div>
    </div>
  );
}

export default ProductSearch;
