import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ role, children }) {
  const { currentUser, initializing } = useAuth();

  if (initializing) return null;

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (role && currentUser.role !== role) {
    return <Navigate to={currentUser.role === 'manager' ? '/manager/dashboard' : '/employee/dashboard'} replace />;
  }

  return children;
}
