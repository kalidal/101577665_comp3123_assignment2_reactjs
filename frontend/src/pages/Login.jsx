import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/employees" replace />;

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!identifier.trim() || !password) return setError("Enter your username/email and password.");
    setLoading(true);
    try {
      await login(identifier.trim(), password);
      navigate("/employees", { replace: true });
    } catch (err) {
      const status = err.response?.status;
      setError(status === 429 ? "Too many login attempts. Please wait and try again."
        : err.response?.data?.message || "Unable to connect to the server.");
    } finally { setLoading(false); }
  }

  return <div className="auth-card card shadow-sm mx-auto">
    <div className="card-body p-4 p-md-5">
      <h1 className="h3 mb-2">Welcome back</h1>
      <p className="text-secondary mb-4">Sign in to manage your employees.</p>
      <Message>{error}</Message>
      <form onSubmit={submit}>
        <label className="form-label" htmlFor="identifier">Username or email</label>
        <input id="identifier" className="form-control mb-3" value={identifier} onChange={e => setIdentifier(e.target.value)} required />
        <label className="form-label" htmlFor="password">Password</label>
        <input id="password" type="password" className="form-control mb-4" value={password} onChange={e => setPassword(e.target.value)} required />
        <button className="btn btn-primary w-100" disabled={loading}>{loading ? "Signing in..." : "Login"}</button>
      </form>
      <p className="mt-4 mb-0 text-center">Don't have an account? <Link to="/signup">Sign up</Link></p>
    </div>
  </div>;
}
