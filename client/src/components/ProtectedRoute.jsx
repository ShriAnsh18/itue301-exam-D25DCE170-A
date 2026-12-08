import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// No token -> login. Wrong role -> /my-appointments (a page every patient can see).
export default function ProtectedRoute({ children, role: requiredRole }) {
  const { token, role } = useAuth();

  if (!token) return <Navigate to="/" replace />;
  if (requiredRole && role !== requiredRole) return <Navigate to="/my-appointments" replace />;

  return children;
}
