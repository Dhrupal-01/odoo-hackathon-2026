import { getUser } from '../services/authService';

const ROLE_MAP = {
  'Fleet Manager': 'FLEET_MANAGER',
  'Dispatcher': 'DISPATCHER',
  'Safety Officer': 'SAFETY_OFFICER',
  'Financial Analyst': 'FINANCIAL_ANALYST',
  'Employee': 'EMPLOYEE',
};

/**
 * Returns the current authenticated user from localStorage.
 * Also provides a hasRole() helper for RBAC checks.
 */
export function useAuth() {
  const user = getUser();

  const normalizedRole = user?.role ? (ROLE_MAP[user.role] || user.role) : null;

  function hasRole(...roles) {
    if (!normalizedRole) return false;
    return roles.some((r) => r === normalizedRole || r === user?.role);
  }

  return {
    user,
    role: normalizedRole,
    hasRole,
    isAuthenticated: !!user,
  };
}
