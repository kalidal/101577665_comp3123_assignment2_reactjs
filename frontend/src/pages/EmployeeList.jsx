import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Message from "../components/Message";

const imageUrl = path => path ? path : "";

export default function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [department, setDepartment] = useState("");
  const [position, setPosition] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load(search = false) {
    setLoading(true); setError(""); setNotice("");
    try {
      const hasSearch = search && (department.trim() || position.trim());
      const response = hasSearch
        ? await api.get("/emp/employees/search", { params: {
            ...(department.trim() && { department: department.trim() }),
            ...(position.trim() && { position: position.trim() })
          }})
        : await api.get("/emp/employees");
      setEmployees(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load employees. Check that the backend is running.");
    } finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function remove(id) {
    if (!window.confirm("Are you sure you want to delete this employee?")) return;
    try {
      await api.delete("/emp/employees", { params: { eid: id } });
      setNotice("Employee deleted successfully.");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete employee.");
    }
  }

  function clearSearch() {
    setDepartment(""); setPosition("");
    setTimeout(() => load(false), 0);
  }

  return <>
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
      <div><h1 className="h2 mb-1">Employees</h1><p className="text-secondary mb-0">Manage your employee records.</p></div>
      <Link className="btn btn-primary" to="/employees/add">+ Add employee</Link>
    </div>
    <div className="card border-0 shadow-sm mb-4"><div className="card-body">
      <h2 className="h6 mb-3">Search employees</h2>
      <form className="row g-2" onSubmit={e => { e.preventDefault(); load(true); }}>
        <div className="col-md"><label className="form-label">Department</label><input className="form-control" value={department} onChange={e => setDepartment(e.target.value)} placeholder="e.g. Engineering" /></div>
        <div className="col-md"><label className="form-label">Position</label><input className="form-control" value={position} onChange={e => setPosition(e.target.value)} placeholder="e.g. Developer" /></div>
        <div className="col-md-auto d-flex align-items-end gap-2"><button className="btn btn-dark" disabled={loading}>Search</button><button type="button" className="btn btn-outline-secondary" onClick={clearSearch}>Clear</button></div>
      </form>
    </div></div>
    <Message>{error}</Message><Message type="success">{notice}</Message>
    {loading ? <p className="text-secondary">Loading employees...</p> :
      employees.length === 0 ? <div className="empty-state"><h2 className="h5">No employees found</h2><p className="text-secondary mb-0">Add an employee or change your search.</p></div> :
      <div className="card border-0 shadow-sm"><div className="table-responsive">
        <table className="table align-middle mb-0">
          <thead><tr><th>Employee</th><th>Position</th><th>Department</th><th>Salary</th><th>Actions</th></tr></thead>
          <tbody>{employees.map(emp => <tr key={emp._id}>
            <td><div className="d-flex align-items-center gap-2">
              {emp.profile_picture ? <img className="avatar" src={imageUrl(emp.profile_picture)} alt="" /> : <div className="avatar avatar-placeholder">{emp.first_name?.[0]}</div>}
              <div className="fw-semibold">{emp.first_name} {emp.last_name}<div className="small text-secondary">{emp.email}</div></div>
            </div></td>
            <td>{emp.position}</td><td>{emp.department}</td>
            <td>{Number(emp.salary).toLocaleString(undefined, { style: "currency", currency: "CAD" })}</td>
            <td><div className="d-flex gap-2 flex-wrap">
              <Link className="btn btn-sm btn-outline-primary" to={`/employees/${emp._id}`}>View</Link>
              <Link className="btn btn-sm btn-outline-secondary" to={`/employees/${emp._id}/edit`}>Edit</Link>
              <button className="btn btn-sm btn-outline-danger" onClick={() => remove(emp._id)}>Delete</button>
            </div></td>
          </tr>)}</tbody>
        </table>
      </div></div>
    }
  </>;
}
