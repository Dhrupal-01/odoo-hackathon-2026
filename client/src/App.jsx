import { BrowserRouter, Routes, Route } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage';
import SystemStatus from './pages/SystemStatus';
import DashboardLayout from './components/layout/DashboardLayout';
import NotFound from './pages/NotFound';
import AuthPage from './pages/AuthPage';
import SignupPage from './pages/SignupPage';
import PrivateRoute from './components/auth/PrivateRoute';
import { ToastProvider } from './components/common/Toast';
import VehiclesPage from './pages/VehiclesPage';
import DriversPage from './pages/DriversPage';
import TripsPage from './pages/TripsPage';
import MaintenancePage from './pages/MaintenancePage';
import ExpensesPage from './pages/ExpensesPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';

function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<AuthPage />} />
          <Route path="/signup" element={<SignupPage />} />
          {/* Protected routes */}
          <Route path="/" element={<PrivateRoute component={<DashboardPage />} />} />
          <Route path="/vehicles" element={<PrivateRoute component={<VehiclesPage />} />} />
          <Route path="/drivers" element={<PrivateRoute component={<DriversPage />} />} />
          <Route path="/trips" element={<PrivateRoute component={<TripsPage />} />} />
          <Route path="/maintenance" element={<PrivateRoute component={<MaintenancePage />} />} />
          <Route path="/expenses" element={<PrivateRoute component={<ExpensesPage />} />} />
          <Route path="/reports" element={<PrivateRoute component={<ReportsPage />} />} />
          <Route path="/settings" element={<PrivateRoute component={<SettingsPage />} />} />
          {/* System Connections Status page */}
          <Route path="/status" element={<PrivateRoute component={<DashboardLayout><SystemStatus /></DashboardLayout>} />} />
          {/* Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;
