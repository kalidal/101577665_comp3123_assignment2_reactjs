import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-dark app-nav">
      <div className="container">
        <Link className="navbar-brand fw-bold" to={user ? "/employees" : "/login"}>PeopleDesk</Link>
        <div className="d-flex align-items-center gap-3">
          {user && <>
            <span className="text-white-50 small">Signed in as {user.username}</span>
            <Link className="btn btn-sm btn-outline-light" to="/employees">Employees</Link>
            <button className="btn btn-sm btn-light" onClick={handleLogout}>Logout</button>
          </>}
        </div>
      </div>
    </nav>
  );
}
