import { BrowserRouter, Routes, Route } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage';
import SystemStatus from './pages/SystemStatus';
import DashboardLayout from './components/layout/DashboardLayout';
import NotFound from './pages/NotFound';
import AuthPage from './pages/AuthPage';
import SignupPage from './pages/SignupPage';
import PrivateRoute from './components/auth/PrivateRoute';

// Simple placeholder page for sidebar items not yet implemented
function PlaceholderPage({ title }) {
  return (
    <DashboardLayout>
      <div className="bg-white border border-slate-200/80 rounded-xl p-8 shadow-xs text-center max-w-2xl mx-auto my-12">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{title}</h2>
        <p className="text-slate-500 mt-2">This module is currently under development as part of the TransitOps platform.</p>
        <div className="mt-6 flex justify-center">
          <button 
            onClick={() => window.location.href = '/'}
            className="text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 px-4 py-2.5 rounded-lg shadow-sm"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}

function App() {
  return (
    <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<AuthPage />} />
          <Route path="/signup" element={<SignupPage />} />
          {/* Protected routes */}
          <Route path="/" element={<PrivateRoute component={<DashboardPage />} />} />
          <Route path="/vehicles" element={<PrivateRoute component={<PlaceholderPage title='Vehicles Module' />} />} />
          <Route path="/drivers" element={<PrivateRoute component={<PlaceholderPage title='Drivers Module' />} />} />
          <Route path="/trips" element={<PrivateRoute component={<PlaceholderPage title='Trips Dispatch & Tracking' />} />} />
          <Route path="/maintenance" element={<PrivateRoute component={<PlaceholderPage title='Maintenance Schedule' />} />} />
          <Route path="/expenses" element={<PrivateRoute component={<PlaceholderPage title='Fuel & Expenses Logs' />} />} />
          <Route path="/reports" element={<PrivateRoute component={<PlaceholderPage title='Operational Analytics & Reports' />} />} />
          <Route path="/settings" element={<PrivateRoute component={<PlaceholderPage title='TransitOps Portal Settings' />} />} />
          {/* System Connections Status page */}
          <Route path="/status" element={<PrivateRoute component={<DashboardLayout><SystemStatus /></DashboardLayout>} />} />
          {/* Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
    </BrowserRouter>
  );
}

export default App;
