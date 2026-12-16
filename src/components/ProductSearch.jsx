import { useState } from "react";
import products from "../data/products.json";

function ProductSearch({ routineId, onAddProduct, onClose }) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.brand.toLowerCase().includes(searchTerm.toLowerCase())
  ).slice(0,20);

  return (
    <div className="product-search">
      <div className="search-header">
        <h3>Add a Product</h3>

        <button onClick={onClose} className="close-button">
          ×
        </button>
      </div>

      <input
        type="text"
        placeholder="Search products or brands..."
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
      />

      <div className="search-results">
        {filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <div className="search-result" key={product.id}>
              <div>
                <h4>{product.name}</h4>
                <p>{product.brand}</p>
              </div>

              <button
                onClick={() => {
                  onAddProduct(routineId, product);
                  onClose();
                }}
              >
                Add
              </button>
            </div>
          ))
        ) : (
          <p>No products found.</p>
        )}
      </div>
    </div>
  );
}

export default ProductSearch;
