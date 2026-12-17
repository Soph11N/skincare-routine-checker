import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import { AlertTriangleIcon, LogoMark } from "../components/Icons";

function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  async function handleSignup(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await createUserWithEmailAndPassword(auth, email, password);
      navigate("/profile");
    } catch {
      setError(
        "Unable to create account. Please check your information and try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-wrapper">
      <div className="auth-page">
        <div className="auth-header">
          <LogoMark />
          <h1>Create an Account</h1>
          <p>
            Save your skincare routines, track ingredients to avoid, and spot
            harmful product pairings.
          </p>
        </div>

        <form onSubmit={handleSignup}>
          <div className="form-field">
            <label htmlFor="signup-email">Email</label>
            <input
              id="signup-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="signup-password">Password</label>
            <input
              id="signup-password"
              type="password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              minLength={6}
              required
            />
            <p className="password-hint">
              Password must contain at least 6 characters.
            </p>
          </div>

          {error && (
            <div className="inline-banner error-banner" role="alert">
              <AlertTriangleIcon size={16} />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="primary-button full-width-button"
            disabled={submitting}
          >
            {submitting ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </main>
  );
}

export default Signup;
