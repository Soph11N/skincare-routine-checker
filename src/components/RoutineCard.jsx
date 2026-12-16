import { useState } from "react";
import ProductSearch from "./ProductSearch";
import {
  checkProduct,
  getUserIngredients
} from "../utils/ingredientChecker";

function RoutineCard({
  routine,
  profile,
  onDelete,
  onAddProduct,
  onRemoveProduct
}) {
  const [showSearch, setShowSearch] = useState(false);

  const userIngredients = getUserIngredients(profile);

  return (
    <div className="routine-card">

      <div className="routine-card-header">
        <h2>{routine.name}</h2>

        <button
          className="delete-button"
          onClick={() => onDelete(routine.id)}
          aria-label={`Delete ${routine.name}`}
        >
          ×
        </button>
      </div>

      <p className="product-count">
        {routine.products.length} products
      </p>

      {routine.products.length > 0 ? (
        <ol className="product-list">

          {routine.products.map((product) => {
            const matches = checkProduct(product, profile);

            return (
              <li key={product.id} className="product-item">

                <div className="product-info">

                  <span className="product-name">
                    {product.name}
                  </span>

                  {product.brand && (
                    <span className="product-brand">
                      {product.brand}
                    </span>
                  )}

                  {!profile ? (
                    <p>Ingredient preferences unavailable</p>
                  ) : userIngredients.length === 0 ? (
                    <p>No ingredients specified</p>
                  ) : !product.ingredients?.length ? (
                    <p>Ingredient information unavailable</p>
                  ) : matches.length > 0 ? (
                    <p className="warning-message">
                      Contains: {matches.join(", ")}
                    </p>
                  ) : (
                    <p className="safe-message">
                      No matching ingredients
                    </p>
                  )}

                </div>

                <button
                  className="remove-product-button"
                  onClick={() =>
                    onRemoveProduct(routine.id, product.id)
                  }
                  aria-label={`Remove ${product.name}`}
                >
                  ×
                </button>

              </li>
            );
          })}

        </ol>
      ) : (
        <p className="empty-routine">
          No products added yet.
        </p>
      )}

      <button
        className="add-products-button"
        onClick={() => setShowSearch(!showSearch)}
      >
        {showSearch ? "Close Search" : "+ Add Products"}
      </button>

      {showSearch && (
        <ProductSearch
          routineId={routine.id}
          onAddProduct={onAddProduct}
          onClose={() => setShowSearch(false)}
        />
      )}

    </div>
  );
}

export default RoutineCard;