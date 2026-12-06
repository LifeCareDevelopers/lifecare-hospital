
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children, admin = false }) {
  const { user } = useAuth();
  const location = useLocation();

  // User login nahi hai
  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  // Sirf admin access kar sakta hai
  if (admin && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  // Authorized user
  return children;
}
