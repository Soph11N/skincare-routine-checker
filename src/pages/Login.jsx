import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import { AlertTriangleIcon, LogoMark } from "../components/Icons";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  async function handleLogin(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/routines");
    } catch {
      setError("Unable to log in. Please check your email and password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-wrapper">
      <div className="auth-page">
        <div className="auth-header">
          <LogoMark />
          <h1>Welcome Back</h1>
          <p>
            Sign in to manage your skincare routines and check ingredient
            compatibility.
          </p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="form-field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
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
            {submitting ? "Logging In..." : "Log In"}
          </button>
        </form>

        <p className="auth-footer">
          Don&apos;t have an account? <Link to="/signup">Sign up</Link>
        </p>
      </div>
    </main>
  );
}

export default Login;
