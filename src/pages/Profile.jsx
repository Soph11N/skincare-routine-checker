import { useState, useEffect } from "react";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

function Profile({ user }) {
  const [ingredientsToAvoid, setIngredientsToAvoid] = useState("");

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
      alert("Unable to load your profile.");
    }
  }

  fetchProfile();
}, [user.uid]);

async function handleSubmit(event) {
  event.preventDefault();
  const profile = {
    ingredientsToAvoid
  };
  try {
    await setDoc(
      doc(db, "users", user.uid),
      profile,
      { merge: true }
    );

    alert("Profile saved successfully!");
  } catch (error) {
    console.error("Error saving profile:", error);
    alert("Unable to save profile. Please try again.");
  }
}

  return (
    <main className="profile-page">
      <h1>My Skin Profile</h1>
      <form onSubmit={handleSubmit}>
        <section className="profile-section">
          <h2>
            <label htmlFor="ingredients-to-avoid">
              Ingredients to Avoid
            </label>
          </h2>
          <p>
            List ingredients you are allergic to or prefer to avoid.
            Separate each ingredient with a comma.
          </p>
          <textarea
            id="ingredients-to-avoid"
            value={ingredientsToAvoid}
            onChange={(event) =>
              setIngredientsToAvoid(event.target.value)
            }
            placeholder="Example: fragrance, alcohol denat."
          />
        </section>
        <button className="save-profile-button" type="submit">
          Save Profile
        </button>
      </form>
    </main>
  );
}
export default Profile;
