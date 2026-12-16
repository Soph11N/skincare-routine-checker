import { Link, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";

function Navbar({ user }) {
  const navigate = useNavigate();

  async function handleLogout() {
    await signOut(auth);
    navigate("/login");
  }

  return (
    <header className="navbar">
      <h1 className="site-title">
        Skincare Routine Checker
      </h1>

      <nav className="nav-links">
        {user ? (
          <>
            <Link to="/routines">Routines</Link>
            <Link to="/profile">Profile</Link>

            <button
              className="logout-button"
              onClick={handleLogout}
            >
              Log Out
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Log In</Link>
            <Link to="/signup">Sign Up</Link>
          </>
        )}
      </nav>
    </header>
  );
}
export default Navbar;