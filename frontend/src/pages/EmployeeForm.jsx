import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import Message from "../components/Message";

const empty = { first_name: "", last_name: "", email: "", position: "", salary: "", date_of_joining: "", department: "" };

export default function EmployeeForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(editing);

  useEffect(() => {
    if (!editing) return;
    api.get(`/emp/employees/${id}`).then(({ data }) => {
      setForm({
        first_name: data.first_name, last_name: data.last_name, email: data.email,
        position: data.position, salary: data.salary,
        date_of_joining: data.date_of_joining?.slice(0, 10), department: data.department
      });
      setPreview(data.profile_picture || "");
    }).catch(err => setError(err.response?.data?.message || "Employee not found."))
      .finally(() => setInitialLoading(false));
  }, [editing, id]);

  function change(e) { setForm({ ...form, [e.target.name]: e.target.value }); }

  function chooseFile(e) {
    const selected = e.target.files?.[0];
    setFile(selected || null);
    if (!selected) return setPreview("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(selected.type)) {
      setError("Choose a JPEG, PNG or WebP image."); setFile(null); e.target.value = ""; return;
    }
    if (selected.size > 2 * 1024 * 1024) {
      setError("Image must be 2 MB or smaller."); setFile(null); e.target.value = ""; return;
    }
    setError("");
    setPreview(URL.createObjectURL(selected));
  }

  async function submit(e) {
    e.preventDefault(); setError("");
    if (Number(form.salary) < 0) return setError("Salary cannot be negative.");
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value));
    if (file) data.append("profile_picture", file);
    setLoading(true);
    try {
      if (editing) await api.put(`/emp/employees/${id}`, data);
      else await api.post("/emp/employees", data);
      navigate("/employees", { replace: true });
    } catch (err) {
      setError(err.response?.status === 429 ? "Too many requests. Please wait."
        : err.response?.data?.message || "Unable to save employee.");
    } finally { setLoading(false); }
  }

  if (initialLoading) return <p>Loading employee...</p>;

  return <div className="form-card card border-0 shadow-sm mx-auto"><div className="card-body p-4">
    <h1 className="h3 mb-4">{editing ? "Update employee" : "Add employee"}</h1>
    <Message>{error}</Message>
    <form onSubmit={submit}>
      <div className="row g-3">
        {[
          ["first_name", "First name"], ["last_name", "Last name"], ["email", "Email"],
          ["position", "Position"], ["salary", "Salary"], ["date_of_joining", "Date of joining"],
          ["department", "Department"]
        ].map(([name, label]) => <div className="col-md-6" key={name}>
          <label className="form-label" htmlFor={name}>{label}</label>
          <input id={name} className="form-control" name={name}
            type={name === "email" ? "email" : name === "salary" ? "number" : name === "date_of_joining" ? "date" : "text"}
            min={name === "salary" ? "0" : undefined} step={name === "salary" ? "0.01" : undefined}
            value={form[name]} onChange={change} required />
        </div>)}
        <div className="col-12">
          <label className="form-label" htmlFor="picture">Profile picture (JPEG, PNG or WebP; max 2 MB)</label>
          <input id="picture" className="form-control" type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseFile} />
          {preview && <img className="preview-image mt-3" src={preview} alt="Selected profile preview" />}
        </div>
      </div>
      <div className="d-flex gap-2 mt-4">
        <button className="btn btn-primary" disabled={loading}>{loading ? "Saving..." : "Save employee"}</button>
        <Link className="btn btn-outline-secondary" to="/employees">Cancel</Link>
      </div>
    </form>
  </div></div>;
}
