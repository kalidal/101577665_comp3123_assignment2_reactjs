import { Link } from "react-router-dom";

export default function NotFound() {
  return <div className="text-center py-5">
    <h1 className="display-4">404</h1>
    <p className="text-secondary">The page you're looking for doesn't exist.</p>
    <Link className="btn btn-primary" to="/employees">Go to employees</Link>
  </div>;
}
