import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebase";

function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();
  async function handleSignup(event) {
    event.preventDefault();
    setError("");

    try {
      await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      navigate("/profile");
    } catch {
      setError("Unable to create account. Please check your information and try again.");
    }
  }

  return (
    <main className="auth-page">
      <h1>Create an Account</h1>
      <form onSubmit={handleSignup}>
        <label htmlFor="signup-email">Email</label>
        <input
          id="signup-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          required
        />

        <label htmlFor="signup-password">Password</label>
        <input
          id="signup-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="new-password"
          minLength={6}
          required
        />

        <p className="password-hint">
          Password must contain at least 6 characters.
        </p>

        {error && <p className="auth-error" role="alert">{error}</p>}

        <button type="submit">Create Account</button>
      </form>

      <p>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </main>
  );
}

export default Signup;
