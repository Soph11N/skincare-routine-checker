import { Link, NavLink, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { LogoMark } from "./Icons";

function Navbar({ user }) {
  const navigate = useNavigate();

  async function handleLogout() {
    await signOut(auth);
    navigate("/login");
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link
          to={user ? "/routines" : "/checker"}
          className="brand-link"
        >
          <LogoMark />
          <div className="brand-text">
            <span className="site-title">Skincare Routine Checker</span>
            <span className="site-subtitle">
              Ingredient &amp; Interaction Analyzer
            </span>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {user ? (
            <>
              <NavLink
                to="/routines"
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                Routines
              </NavLink>
              <NavLink
                to="/checker"
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                Interaction Checker
              </NavLink>
              <NavLink
                to="/profile"
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                Profile
              </NavLink>

              <button
                type="button"
                className="logout-button"
                onClick={handleLogout}
              >
                Log Out
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/checker"
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                Interaction Checker
              </NavLink>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                Log In
              </NavLink>
              <NavLink
                to="/signup"
                className={({ isActive }) =>
                  isActive
                    ? "nav-link nav-cta active"
                    : "nav-link nav-cta"
                }
              >
                Sign Up
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
