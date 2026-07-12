import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import ApplicationLayout from './components/layout/ApplicationLayout';
import ProtectedRoute from './components/layout/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Fleet from './pages/Fleet';
import Drivers from './pages/Drivers';
import Trips from './pages/Trips';
import Maintenance from './pages/Maintenance';
import FuelExpenses from './pages/FuelExpenses';
import Analytics from './pages/Analytics';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              {/* Public */}
              <Route path="/login" element={<Login />} />

              {/* Protected layout */}
              <Route path="/" element={
                <ProtectedRoute>
                  <ApplicationLayout />
                </ProtectedRoute>
              }>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="fleet" element={
                  <ProtectedRoute roles={['FLEET_MANAGER', 'DISPATCHER', 'SAFETY_OFFICER', 'FINANCIAL_ANALYST']}>
                    <Fleet />
                  </ProtectedRoute>
                } />
                <Route path="drivers" element={
                  <ProtectedRoute roles={['FLEET_MANAGER', 'DISPATCHER', 'SAFETY_OFFICER']}>
                    <Drivers />
                  </ProtectedRoute>
                } />
                <Route path="trips" element={
                  <ProtectedRoute roles={['FLEET_MANAGER', 'DISPATCHER']}>
                    <Trips />
                  </ProtectedRoute>
                } />
                <Route path="maintenance" element={
                  <ProtectedRoute roles={['FLEET_MANAGER', 'DISPATCHER', 'FINANCIAL_ANALYST']}>
                    <Maintenance />
                  </ProtectedRoute>
                } />
                <Route path="fuel-expenses" element={
                  <ProtectedRoute roles={['FLEET_MANAGER', 'DISPATCHER', 'FINANCIAL_ANALYST']}>
                    <FuelExpenses />
                  </ProtectedRoute>
                } />
                <Route path="analytics" element={
                  <ProtectedRoute roles={['FLEET_MANAGER', 'FINANCIAL_ANALYST']}>
                    <Analytics />
                  </ProtectedRoute>
                } />
              </Route>

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
