import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";

import Navbar from "./components/Navbar";
import Profile from "./pages/Profile";
import Routines from "./pages/Routines";
import InteractionChecker from "./pages/InteractionChecker";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ProtectedRoute from "./pages/ProtectedRoute";

import "./App.css";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <div className="app-loading">
        <div className="spinner" aria-hidden="true" />
        <p>Loading Skincare Routine Checker...</p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar user={user} />

        <Routes>
          <Route
            path="/"
            element={
              <Navigate to={user ? "/routines" : "/login"} replace />
            }
          />
          <Route
            path="/login"
            element={user ? <Navigate to="/routines" replace /> : <Login />}
          />
          <Route
            path="/signup"
            element={user ? <Navigate to="/profile" replace /> : <Signup />}
          />
          <Route
            path="/checker"
            element={<InteractionChecker user={user} />}
          />
          <Route
            path="/routines"
            element={
              <ProtectedRoute user={user}>
                <Routines user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute user={user}>
                <Profile user={user} />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
