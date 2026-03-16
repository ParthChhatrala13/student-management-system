import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ allowedRoles = [] }) => {
  const { isAuthenticated, role, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-indigo-500 font-medium">Checking authentication...</div>;
  }

  if (!isAuthenticated) {
    // Redirect them to the /login page, but save the current location they were
    // trying to go to when they were redirected. This allows us to send them
    // along to that page after they login, which is a nicer user experience
    // than dropping them off on the home page.
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check role authorization if roles are provided
  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    // Role not authorized, maybe redirect to a generic "Not Authorized" or just the dashboard
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

// Also export a PublicRoute to prevent logged-in users from seeing the login/register pages
export const PublicRoute = () => {
    const { isAuthenticated } = useAuth();
    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }
    return <Outlet />;
};
