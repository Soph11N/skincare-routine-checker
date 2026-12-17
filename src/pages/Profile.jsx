import { useEffect, useMemo, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase";
import { getUserIngredients, normalizeIngredient } from "../utils/ingredientChecker";
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  PlusIcon,
  ShieldCheckIcon
} from "../components/Icons";

const COMMON_AVOID_SUGGESTIONS = [
  "Fragrance",
  "Alcohol Denat.",
  "Sodium Lauryl Sulfate",
  "Essential Oils",
  "Limonene",
  "Linalool",
  "Benzoyl Peroxide",
  "Retinol",
  "Salicylic Acid"
];

function Profile({ user }) {
  const [ingredientsToAvoid, setIngredientsToAvoid] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const profileRef = doc(db, "users", user.uid);
        const profileSnap = await getDoc(profileRef);

        if (profileSnap.exists()) {
          const profile = profileSnap.data();
          setIngredientsToAvoid(profile.ingredientsToAvoid || "");
        }
      } catch (error) {
        console.error("Error retrieving profile:", error);
        setStatusMessage({
          type: "error",
          text: "Unable to load your profile. Please refresh and try again."
        });
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, [user.uid]);

  const parsedIngredients = useMemo(
    () => getUserIngredients({ ingredientsToAvoid }),
    [ingredientsToAvoid]
  );

  function toggleSuggestion(suggestion) {
    const normalizedTarget = normalizeIngredient(suggestion);
    const currentList = ingredientsToAvoid
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const exists = currentList.some(
      (item) => normalizeIngredient(item) === normalizedTarget
    );

    const updatedList = exists
      ? currentList.filter(
          (item) => normalizeIngredient(item) !== normalizedTarget
        )
      : [...currentList, suggestion];

    setIngredientsToAvoid(updatedList.join(", "));
    setStatusMessage(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setStatusMessage(null);

    const profile = {
      ingredientsToAvoid
    };

    try {
      await setDoc(doc(db, "users", user.uid), profile, { merge: true });
      setStatusMessage({
        type: "success",
        text: "Your skin profile has been saved and will automatically apply across all routines."
      });
    } catch (error) {
      console.error("Error saving profile:", error);
      setStatusMessage({
        type: "error",
        text: "Unable to save profile. Please try again."
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page-container profile-page">
      <div className="profile-card">
        <div className="profile-card-header">
          <div className="profile-icon-badge">
            <ShieldCheckIcon size={22} />
          </div>
          <div>
            <h1>My Skin Profile</h1>
            <p className="page-subtitle">
              Customize ingredients you are sensitive or allergic to. We&apos;ll
              flag matching products across your routines.
            </p>
          </div>
        </div>

        {statusMessage && (
          <div
            className={`inline-banner ${
              statusMessage.type === "success"
                ? "success-banner"
                : "error-banner"
            }`}
            role={statusMessage.type === "error" ? "alert" : "status"}
          >
            {statusMessage.type === "success" ? (
              <CheckCircleIcon size={17} />
            ) : (
              <AlertTriangleIcon size={17} />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <section className="profile-section">
            <div className="profile-label-row">
              <label htmlFor="ingredients-to-avoid" className="field-label">
                Ingredients to Avoid
              </label>
              <span className="count-pill">
                {parsedIngredients.length}{" "}
                {parsedIngredients.length === 1 ? "ingredient" : "ingredients"}
              </span>
            </div>

            <p className="field-help">
              Enter ingredient names separated by commas (for example:{" "}
              <code>fragrance, alcohol denat., limonene</code>).
            </p>

            <textarea
              id="ingredients-to-avoid"
              value={ingredientsToAvoid}
              disabled={loading}
              onChange={(event) => {
                setIngredientsToAvoid(event.target.value);
                setStatusMessage(null);
              }}
              placeholder="Example: fragrance, alcohol denat., salicylic acid"
            />
          </section>

          <section className="profile-suggestions">
            <span className="suggestions-label">Quick-add common triggers:</span>
            <div className="suggestion-chips">
              {COMMON_AVOID_SUGGESTIONS.map((item) => {
                const isSelected = parsedIngredients.includes(
                  normalizeIngredient(item)
                );

                return (
                  <button
                    key={item}
                    type="button"
                    className={`suggestion-chip ${isSelected ? "selected" : ""}`}
                    onClick={() => toggleSuggestion(item)}
                  >
                    {!isSelected && <PlusIcon size={13} />}
                    <span>{item}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {parsedIngredients.length > 0 && (
            <section className="parsed-preview">
              <span className="suggestions-label">
                Active avoid list ({parsedIngredients.length}):
              </span>
              <div className="parsed-chip-list">
                {parsedIngredients.map((ingredient) => (
                  <span key={ingredient} className="avoid-pill">
                    {ingredient}
                  </span>
                ))}
              </div>
            </section>
          )}

          <div className="profile-actions">
            <button
              className="primary-button save-profile-button"
              type="submit"
              disabled={loading || saving}
            >
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default Profile;
