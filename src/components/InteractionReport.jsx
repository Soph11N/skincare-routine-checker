import {
  AlertTriangleIcon,
  InfoIcon,
  ShieldCheckIcon
} from "./Icons";

function InteractionReport({ products = [], interactions = [], compact = false }) {
  if (products.length < 2) {
    return (
      <div className="interaction-status interaction-neutral">
        <InfoIcon size={17} />
        <span>
          Add at least 2 products to check for negative ingredient interactions
          between products.
        </span>
      </div>
    );
  }

  if (interactions.length === 0) {
    return (
      <div className="interaction-status interaction-safe">
        <ShieldCheckIcon size={18} />
        <div>
          <strong>Compatible Product Combination</strong>
          <p>
            No negative ingredient interactions detected across these{" "}
            {products.length} products.
          </p>
        </div>
      </div>
    );
  }

  const highCount = interactions.filter((item) => item.severity === "high").length;
  const moderateCount = interactions.length - highCount;

  return (
    <div className={`interaction-report ${compact ? "compact" : ""}`}>
      <div className="interaction-report-header">
        <div className="interaction-report-title">
          <AlertTriangleIcon size={18} />
          <span>
            {interactions.length} Cross-Product{" "}
            {interactions.length === 1 ? "Interaction" : "Interactions"} Found
          </span>
        </div>

        <div className="interaction-counts">
          {highCount > 0 && (
            <span className="severity-badge severity-high">
              {highCount} Avoid Layering
            </span>
          )}
          {moderateCount > 0 && (
            <span className="severity-badge severity-moderate">
              {moderateCount} Use Caution
            </span>
          )}
        </div>
      </div>

      <div className="interaction-list">
        {interactions.map((interaction) => (
          <article
            key={interaction.id}
            className={`interaction-card severity-border-${interaction.severity}`}
          >
            <div className="interaction-card-top">
              <h3 className="interaction-title">{interaction.title}</h3>
              <span
                className={`severity-badge severity-${interaction.severity}`}
              >
                {interaction.severity === "high"
                  ? "Avoid Layering"
                  : "Use Caution"}
              </span>
            </div>

            <div className="interaction-pair">
              <div className="interaction-product-chip">
                <span className="interaction-product-name">
                  {interaction.productA.name}
                </span>
                <div className="matched-ingredients-row">
                  {interaction.ingredientsA.map((ing) => (
                    <span key={ing} className="ingredient-tag">
                      {ing}
                    </span>
                  ))}
                </div>
              </div>

              <span className="pair-connector" aria-hidden="true">
                ×
              </span>

              <div className="interaction-product-chip">
                <span className="interaction-product-name">
                  {interaction.productB.name}
                </span>
                <div className="matched-ingredients-row">
                  {interaction.ingredientsB.map((ing) => (
                    <span key={ing} className="ingredient-tag">
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <p className="interaction-reason">{interaction.reason}</p>

            <div className="interaction-tip">
              <strong>How to use safely:</strong> {interaction.recommendation}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default InteractionReport;
