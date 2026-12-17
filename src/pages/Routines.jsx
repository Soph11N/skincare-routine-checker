import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  updateDoc
} from "firebase/firestore";
import { db } from "../firebase";
import RoutineCard from "../components/RoutineCard";
import {
  checkProduct,
  checkRoutineInteractions
} from "../utils/ingredientChecker";
import {
  AlertTriangleIcon,
  FlaskIcon,
  LayersIcon,
  PlusIcon,
  ShieldCheckIcon
} from "../components/Icons";

const QUICK_ROUTINE_SUGGESTIONS = [
  "Morning (AM) Routine",
  "Evening (PM) Routine",
  "Exfoliation Night"
];

function Routines({ user }) {
  const [routines, setRoutines] = useState([]);
  const [newRoutineName, setNewRoutineName] = useState("");
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [errorBanner, setErrorBanner] = useState("");

  useEffect(() => {
    async function fetchRoutines() {
      try {
        const routinesRef = collection(db, "users", user.uid, "routines");
        const snapshot = await getDocs(routinesRef);

        const savedRoutines = snapshot.docs.map((document) => ({
          ...document.data(),
          id: document.id
        }));

        setRoutines(savedRoutines);
      } catch (error) {
        console.error("Error retrieving routines:", error);
        setErrorBanner("Unable to retrieve your routines. Please refresh.");
      } finally {
        setLoading(false);
      }
    }

    fetchRoutines();
  }, [user.uid]);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const profileRef = doc(db, "users", user.uid);
        const profileSnapshot = await getDoc(profileRef);

        if (profileSnapshot.exists()) {
          setProfile(profileSnapshot.data());
        } else {
          setProfile({
            ingredientsToAvoid: ""
          });
        }
      } catch (error) {
        console.error("Error retrieving profile:", error);
        setErrorBanner("Unable to retrieve your skin profile preferences.");
      }
    }

    fetchProfile();
  }, [user.uid]);

  const stats = useMemo(() => {
    let totalProducts = 0;
    let totalInteractions = 0;
    let totalAvoidHits = 0;

    for (const routine of routines) {
      const productsList = routine.products || [];
      totalProducts += productsList.length;
      totalInteractions += checkRoutineInteractions(productsList).length;
      if (profile) {
        for (const product of productsList) {
          if (checkProduct(product, profile).length > 0) {
            totalAvoidHits += 1;
          }
        }
      }
    }

    return {
      totalRoutines: routines.length,
      totalProducts,
      totalInteractions,
      totalAvoidHits
    };
  }, [routines, profile]);

  async function createRoutineByName(name) {
    const trimmed = name.trim();
    if (loading || trimmed === "" || routines.length >= 5) {
      return;
    }

    setErrorBanner("");
    const newRoutine = {
      name: trimmed,
      products: []
    };

    try {
      const docRef = await addDoc(
        collection(db, "users", user.uid, "routines"),
        newRoutine
      );

      setRoutines((currentRoutines) => [
        ...currentRoutines,
        {
          ...newRoutine,
          id: docRef.id
        }
      ]);

      setNewRoutineName("");
    } catch (error) {
      console.error("Error adding routine:", error);
      setErrorBanner("Unable to add routine. Please try again.");
    }
  }

  async function addRoutine(event) {
    event.preventDefault();
    await createRoutineByName(newRoutineName);
  }

  async function deleteRoutine(id) {
    setErrorBanner("");
    try {
      await deleteDoc(doc(db, "users", user.uid, "routines", id));

      setRoutines((currentRoutines) =>
        currentRoutines.filter((routine) => routine.id !== id)
      );
    } catch (error) {
      console.error("Error deleting routine:", error);
      setErrorBanner("Unable to delete routine. Please try again.");
    }
  }

  async function addProductToRoutine(routineId, product) {
    const routine = routines.find((item) => item.id === routineId);
    if (!routine) {
      return;
    }

    const alreadyAdded = routine.products.some(
      (existingProduct) => existingProduct.id === product.id
    );
    if (alreadyAdded) {
      return;
    }

    setErrorBanner("");
    const updatedProducts = [...routine.products, product];

    try {
      await updateDoc(doc(db, "users", user.uid, "routines", routineId), {
        products: updatedProducts
      });

      setRoutines((currentRoutines) =>
        currentRoutines.map((item) =>
          item.id === routineId
            ? { ...item, products: updatedProducts }
            : item
        )
      );
    } catch (error) {
      console.error("Error adding product:", error);
      setErrorBanner("Unable to add product. Please try again.");
    }
  }

  async function removeProductFromRoutine(routineId, productId) {
    const routine = routines.find((item) => item.id === routineId);
    if (!routine) {
      return;
    }

    setErrorBanner("");
    const updatedProducts = routine.products.filter(
      (product) => product.id !== productId
    );

    try {
      await updateDoc(doc(db, "users", user.uid, "routines", routineId), {
        products: updatedProducts
      });

      setRoutines((currentRoutines) =>
        currentRoutines.map((item) =>
          item.id === routineId
            ? { ...item, products: updatedProducts }
            : item
        )
      );
    } catch (error) {
      console.error("Error removing product:", error);
      setErrorBanner("Unable to remove product. Please try again.");
    }
  }

  return (
    <main className="page-container routines-page">
      <div className="routines-header">
        <div>
          <div className="header-eyebrow">Routine Dashboard</div>
          <h1>Your Skincare Routines</h1>
          <p className="page-subtitle">
            Build up to 5 routines and automatically check for profile allergens
            and cross-product ingredient interactions.
          </p>
        </div>

        <div className="routines-header-actions">
          <Link to="/checker" className="secondary-button">
            <FlaskIcon size={16} />
            <span>Quick Interaction Checker</span>
          </Link>

          {!loading && routines.length < 5 ? (
            <form className="add-routine-form" onSubmit={addRoutine}>
              <input
                type="text"
                placeholder="New routine name (e.g. PM Routine)"
                value={newRoutineName}
                onChange={(event) => setNewRoutineName(event.target.value)}
              />

              <button type="submit" className="primary-button">
                <PlusIcon size={15} />
                <span>Add Routine</span>
              </button>
            </form>
          ) : (
            !loading && (
              <span className="limit-pill">Maximum of 5 routines reached</span>
            )
          )}
        </div>
      </div>

      {errorBanner && (
        <div className="inline-banner error-banner" role="alert">
          <AlertTriangleIcon size={17} />
          <span>{errorBanner}</span>
        </div>
      )}

      {!loading && routines.length > 0 && (
        <section className="stats-strip" aria-label="Routine summary">
          <div className="stat-card">
            <span className="stat-label">Saved Routines</span>
            <strong className="stat-value">
              {stats.totalRoutines} <span className="stat-muted">/ 5</span>
            </strong>
          </div>

          <div className="stat-card">
            <span className="stat-label">Total Products</span>
            <strong className="stat-value">{stats.totalProducts}</strong>
          </div>

          <div className="stat-card">
            <span className="stat-label">Cross-Product Conflicts</span>
            <strong
              className={`stat-value ${
                stats.totalInteractions > 0 ? "stat-warn" : "stat-safe"
              }`}
            >
              {stats.totalInteractions}
            </strong>
          </div>

          <div className="stat-card">
            <span className="stat-label">Avoid-List Warnings</span>
            <strong
              className={`stat-value ${
                stats.totalAvoidHits > 0 ? "stat-warn" : "stat-safe"
              }`}
            >
              {stats.totalAvoidHits}
            </strong>
          </div>
        </section>
      )}

      {loading && (
        <div className="loading-card">
          <div className="spinner" aria-hidden="true" />
          <p>Loading your saved routines...</p>
        </div>
      )}

      {!loading && routines.length === 0 && (
        <section className="empty-state-card">
          <div className="empty-state-icon">
            <LayersIcon size={28} />
          </div>
          <h2>Create your first skincare routine</h2>
          <p>
            Start with an AM or PM routine above, or pick a template below to
            begin checking product compatibility.
          </p>
          <div className="quick-template-row">
            {QUICK_ROUTINE_SUGGESTIONS.map((name) => (
              <button
                key={name}
                type="button"
                className="secondary-button"
                onClick={() => createRoutineByName(name)}
              >
                <PlusIcon size={14} />
                <span>{name}</span>
              </button>
            ))}
          </div>
          <div className="empty-state-footnote">
            <ShieldCheckIcon size={15} />
            <span>
              Each routine checks both personal avoid-list ingredients and
              negative active combinations between different products.
            </span>
          </div>
        </section>
      )}

      <div className="routines-grid">
        {routines.map((routine) => (
          <RoutineCard
            key={routine.id}
            routine={routine}
            profile={profile}
            onDelete={deleteRoutine}
            onAddProduct={addProductToRoutine}
            onRemoveProduct={removeProductFromRoutine}
          />
        ))}
      </div>
    </main>
  );
}

export default Routines;
