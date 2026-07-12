import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { hasPermission } from '../../constants/permissions';
import LoadingState from '../common/LoadingState';
import ErrorState from '../common/ErrorState';

export default function ProtectedRoute({ permission }) {
  const auth = useAuth();
  const location = useLocation();

  if (auth.status === 'loading') {
    return <LoadingState message="Validating your TransitOps session..." />;
  }

  if (!auth.isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (permission && !hasPermission(auth.user, permission)) {
    return (
      <ErrorState
        title="403 Forbidden"
        message="Your role does not have permission to access this area."
      />
    );
  }

  return <Outlet />;
}
