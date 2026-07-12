import { Navigate } from 'react-router-dom';

/**
 * PrivateRoute – renders component if user is authenticated,
 * otherwise redirects to /login.
 */
export default function PrivateRoute({ component }) {
  const isAuthenticated = !!localStorage.getItem('transitops_token');
  return isAuthenticated ? component : <Navigate to="/login" replace />;
}
