import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// No token -> back to login. If a role is required and it does not match,
// send the user to a page they are allowed to see.
export default function ProtectedRoute({ children, role: requiredRole }) {
  const { token, role } = useAuth();

  if (!token) return <Navigate to="/" replace />;
  if (requiredRole && role !== requiredRole) return <Navigate to="/book" replace />;

  return children;
}
