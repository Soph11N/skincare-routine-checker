import { useState, useEffect } from "react";

import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  updateDoc,
  doc,
  getDoc
} from "firebase/firestore";

import { db } from "../firebase";
import RoutineCard from "../components/RoutineCard";

function Routines({ user }) {
  const [routines, setRoutines] = useState([]);
  const [newRoutineName, setNewRoutineName] = useState("");
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);

useEffect(() => {
  async function fetchRoutines() {
    try {
      const routinesRef = collection(
        db,
        "users",
        user.uid,
        "routines"
      );

      const snapshot = await getDocs(routinesRef);

      const savedRoutines = snapshot.docs.map((document) => ({
        ...document.data(),
        id: document.id
      }));

      setRoutines(savedRoutines);

    } catch (error) {
      console.error("Error retrieving routines:", error);
      alert("Unable to retrieve your routines.");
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
      alert("Unable to retrieve your profile.");
    }
  }

  fetchProfile();
}, [user.uid]);

  async function addRoutine(event) {
    event.preventDefault();

    if (loading || newRoutineName.trim() === "") {
      return;
    }

    if (routines.length >= 5) {
      return;
    }

    const newRoutine = {
      name: newRoutineName.trim(),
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
      alert("Unable to add routine.");
    }
  }

  async function deleteRoutine(id) {
    try {
      await deleteDoc(
        doc(db, "users", user.uid, "routines", id)
      );

      setRoutines((currentRoutines) =>
        currentRoutines.filter(
          (routine) => routine.id !== id
        )
      );

    } catch (error) {
      console.error("Error deleting routine:", error);
      alert("Unable to delete routine.");
    }
  }
 
  async function addProductToRoutine(routineId, product) {
    const routine = routines.find(
      (routine) => routine.id === routineId
    );

    if (!routine) {
      return;
    }

    const alreadyAdded = routine.products.some(
      (existingProduct) => existingProduct.id === product.id
    );
    if (alreadyAdded) {
      return;
    }

    const updatedProducts = [
      ...routine.products,
      product
    ];

    try {
      await updateDoc(
        doc(db, "users", user.uid, "routines", routineId),
        {
          products: updatedProducts
        }
      );

      setRoutines((currentRoutines) =>
        currentRoutines.map((routine) =>
          routine.id === routineId
            ? { ...routine, products: updatedProducts }
            : routine
        )
      );

    } catch (error) {
      console.error("Error adding product:", error);
      alert("Unable to add product.");
    }
  }

  async function removeProductFromRoutine(routineId, productId) {
    const routine = routines.find(
      (routine) => routine.id === routineId
    );

    if (!routine) {
      return;
    }

    const updatedProducts = routine.products.filter(
      (product) => product.id !== productId
    );

    try {
      await updateDoc(
        doc(db, "users", user.uid, "routines", routineId),
        {
          products: updatedProducts
        }
      );

      setRoutines((currentRoutines) =>
        currentRoutines.map((routine) =>
          routine.id === routineId
            ? { ...routine, products: updatedProducts }
            : routine
        )
      );

    } catch (error) {
      console.error("Error removing product:", error);
      alert("Unable to remove product.");
    }
  }

  return (
    <main className="routines-page">

      <div className="routines-header">
        <h1>Your Routines</h1>

        {!loading && routines.length < 5 && (
          <form onSubmit={addRoutine}>
            <input
              type="text"
              placeholder="Enter routine name"
              value={newRoutineName}
              onChange={(event) =>
                setNewRoutineName(event.target.value)
              }
            />

            <button type="submit">+ Add Routine</button>
          </form>
        )}

        {routines.length >= 5 && (
          <p>You have reached the maximum of 5 routines.</p>
        )}
      </div>

      {!loading && routines.length === 0 && (
        <p>
          You don't have any routines yet.
        </p>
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
