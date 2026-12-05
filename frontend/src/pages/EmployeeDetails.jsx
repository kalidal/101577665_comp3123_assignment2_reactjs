import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import Message from "../components/Message";

export default function EmployeeDetails() {
  const { id } = useParams();
  const [employee, setEmployee] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/emp/employees/${id}`)
      .then(({ data }) => setEmployee(data))
      .catch(err => setError(err.response?.data?.message || "Could not load employee."));
  }, [id]);

  if (error) return <Message>{error}</Message>;
  if (!employee) return <p>Loading employee...</p>;

  return <div className="card border-0 shadow-sm details-card mx-auto"><div className="card-body p-4">
    <div className="d-flex justify-content-between align-items-start mb-4">
      <div><h1 className="h3 mb-1">{employee.first_name} {employee.last_name}</h1><p className="text-secondary mb-0">{employee.position}</p></div>
      <Link className="btn btn-outline-primary" to={`/employees/${id}/edit`}>Edit</Link>
    </div>
    {employee.profile_picture
      ? <img className="details-image mb-4" src={employee.profile_picture} alt={`${employee.first_name} profile`} />
      : <div className="details-placeholder mb-4">No profile picture</div>}
    <dl className="row">
      <dt className="col-sm-4">Email</dt><dd className="col-sm-8">{employee.email}</dd>
      <dt className="col-sm-4">Department</dt><dd className="col-sm-8">{employee.department}</dd>
      <dt className="col-sm-4">Salary</dt><dd className="col-sm-8">{Number(employee.salary).toLocaleString(undefined, { style: "currency", currency: "CAD" })}</dd>
      <dt className="col-sm-4">Date joined</dt><dd className="col-sm-8">{new Date(employee.date_of_joining).toLocaleDateString()}</dd>
    </dl>
    <Link className="btn btn-secondary" to="/employees">Back to employees</Link>
  </div></div>;
}
