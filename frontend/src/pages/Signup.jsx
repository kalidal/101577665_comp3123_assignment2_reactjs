import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message";

export default function Signup() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/employees" replace />;

  function change(e) { setForm({ ...form, [e.target.name]: e.target.value }); }

  async function submit(e) {
    e.preventDefault(); setError(""); setSuccess("");
    if (form.username.trim().length < 3) return setError("Username must be at least 3 characters.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError("Enter a valid email address.");
    if (form.password.length < 8) return setError("Password must be at least 8 characters.");
    setLoading(true);
    try {
      await signup(form);
      setSuccess("Account created. You can now log in.");
      setTimeout(() => navigate("/login"), 900);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create account.");
    } finally { setLoading(false); }
  }

  return <div className="auth-card card shadow-sm mx-auto">
    <div className="card-body p-4 p-md-5">
      <h1 className="h3 mb-2">Create account</h1>
      <p className="text-secondary mb-4">Register to manage your employee records.</p>
      <Message>{error}</Message><Message type="success">{success}</Message>
      <form onSubmit={submit}>
        <label className="form-label">Username</label>
        <input className="form-control mb-3" name="username" value={form.username} onChange={change} required minLength="3" maxLength="30" />
        <label className="form-label">Email</label>
        <input className="form-control mb-3" type="email" name="email" value={form.email} onChange={change} required />
        <label className="form-label">Password</label>
        <input className="form-control mb-4" type="password" name="password" value={form.password} onChange={change} required minLength="8" />
        <button className="btn btn-primary w-100" disabled={loading}>{loading ? "Creating..." : "Create account"}</button>
      </form>
      <p className="mt-4 mb-0 text-center">Already registered? <Link to="/login">Login</Link></p>
    </div>
  </div>;
}
