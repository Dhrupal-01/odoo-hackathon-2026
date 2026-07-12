import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ApplicationLayout from './components/layout/ApplicationLayout';
import ProtectedRoute from './components/layout/ProtectedRoute';
import LoadingState from './components/common/LoadingState';
import DashboardPage from './pages/DashboardPage';
import DriverDetailPage from './pages/DriverDetailPage';
import DriversPage from './pages/DriversPage';
import FinancePage from './pages/FinancePage';
import CreateTripPage from './pages/CreateTripPage';
import LoginPage from './pages/LoginPage';
import MaintenancePage from './pages/MaintenancePage';
import ReportsPage from './pages/ReportsPage';
import SystemStatus from './pages/SystemStatus';
import NotFound from './pages/NotFound';
import TripDetailPage from './pages/TripDetailPage';
import TripsPage from './pages/TripsPage';
import VehicleDetailPage from './pages/VehicleDetailPage';
import VehiclesPage from './pages/VehiclesPage';
import { useAuth } from './hooks/useAuth';

function RootRedirect() {
  const auth = useAuth();

  if (auth.status === 'loading') {
    return <LoadingState message="Preparing your TransitOps workspace..." />;
  }

  return <Navigate to={auth.isAuthenticated ? '/dashboard' : '/login'} replace />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<RootRedirect />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<ApplicationLayout />}>
            <Route element={<ProtectedRoute permission="dashboard" />}>
              <Route path="/dashboard" element={<DashboardPage />} />
            </Route>
            <Route element={<ProtectedRoute permission="vehicles.view" />}>
              <Route path="/vehicles" element={<VehiclesPage />} />
              <Route path="/vehicles/:id" element={<VehicleDetailPage />} />
            </Route>
            <Route element={<ProtectedRoute permission="drivers.view" />}>
              <Route path="/drivers" element={<DriversPage />} />
              <Route path="/drivers/:id" element={<DriverDetailPage />} />
            </Route>
            <Route element={<ProtectedRoute permission="trips.view" />}>
              <Route path="/trips" element={<TripsPage />} />
              <Route path="/trips/new" element={<CreateTripPage />} />
              <Route path="/trips/:id" element={<TripDetailPage />} />
            </Route>
            <Route element={<ProtectedRoute permission="maintenance.view" />}>
              <Route path="/maintenance" element={<MaintenancePage />} />
            </Route>
            <Route element={<ProtectedRoute permission="finance.view" />}>
              <Route path="/finance" element={<FinancePage />} />
            </Route>
            <Route element={<ProtectedRoute permission="reports.view" />}>
              <Route path="/reports" element={<ReportsPage />} />
            </Route>
            <Route element={<ProtectedRoute permission="status.view" />}>
              <Route path="/status" element={<SystemStatus />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
