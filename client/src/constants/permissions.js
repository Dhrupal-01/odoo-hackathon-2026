export const ROLE_LABELS = {
  FLEET_MANAGER: 'Fleet Manager',
  DISPATCHER: 'Dispatcher',
  SAFETY_OFFICER: 'Safety Officer',
  FINANCIAL_ANALYST: 'Financial Analyst'
};

export const ROLE_PERMISSIONS = {
  FLEET_MANAGER: {
    dashboard: true,
    'status.view': true,
    'vehicles.view': true,
    'vehicles.manage': true,
    'vehicleCosts.view': true,
    'drivers.view': true,
    'drivers.manage': false,
    'trips.view': true,
    'trips.manage': false,
    'maintenance.view': true,
    'maintenance.manage': true,
    'finance.view': true,
    'finance.manage': false,
    'reports.view': true
  },
  DISPATCHER: {
    dashboard: true,
    'status.view': true,
    'vehicles.view': true,
    'vehicles.manage': false,
    'vehicleCosts.view': false,
    'drivers.view': true,
    'drivers.manage': false,
    'trips.view': true,
    'trips.manage': true,
    'maintenance.view': true,
    'maintenance.manage': false,
    'finance.view': true,
    'finance.manage': false,
    'reports.view': false
  },
  SAFETY_OFFICER: {
    dashboard: true,
    'status.view': true,
    'vehicles.view': true,
    'vehicles.manage': false,
    'vehicleCosts.view': false,
    'drivers.view': true,
    'drivers.manage': true,
    'trips.view': false,
    'trips.manage': false,
    'maintenance.view': true,
    'maintenance.manage': false,
    'finance.view': false,
    'finance.manage': false,
    'reports.view': false
  },
  FINANCIAL_ANALYST: {
    dashboard: true,
    'status.view': true,
    'vehicles.view': true,
    'vehicles.manage': false,
    'vehicleCosts.view': true,
    'drivers.view': false,
    'drivers.manage': false,
    'trips.view': false,
    'trips.manage': false,
    'maintenance.view': true,
    'maintenance.manage': false,
    'finance.view': true,
    'finance.manage': true,
    'reports.view': true
  }
};

export function getRoleLabel(role) {
  return ROLE_LABELS[role] || role || 'Unknown Role';
}

export function getPermissionsForRole(role) {
  return ROLE_PERMISSIONS[role] || {};
}

export function hasPermission(user, permissionKey) {
  if (!user?.role) {
    return false;
  }

  return Boolean(getPermissionsForRole(user.role)[permissionKey]);
}
