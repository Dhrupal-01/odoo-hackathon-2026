import {
  ActivitySquare,
  CarFront,
  ClipboardList,
  FileBarChart2,
  Fuel,
  Wrench,
  Users
} from 'lucide-react';
import { hasPermission } from '../constants/permissions';

export const APP_NAV_ITEMS = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    permission: 'dashboard',
    icon: ActivitySquare
  },
  {
    label: 'Vehicles',
    path: '/vehicles',
    permission: 'vehicles.view',
    icon: CarFront
  },
  {
    label: 'Drivers',
    path: '/drivers',
    permission: 'drivers.view',
    icon: Users
  },
  {
    label: 'Trips',
    path: '/trips',
    permission: 'trips.view',
    icon: ClipboardList
  },
  {
    label: 'Maintenance',
    path: '/maintenance',
    permission: 'maintenance.view',
    icon: Wrench
  },
  {
    label: 'Finance',
    path: '/finance',
    permission: 'finance.view',
    icon: Fuel
  },
  {
    label: 'Reports',
    path: '/reports',
    permission: 'reports.view',
    icon: FileBarChart2
  }
];

export function getVisibleNavItems(user) {
  return APP_NAV_ITEMS.filter(item => hasPermission(user, item.permission));
}

export function getPageTitle(pathname) {
  const exactMatch = APP_NAV_ITEMS.find(item => item.path === pathname);
  if (exactMatch) {
    return exactMatch.label;
  }

  if (pathname.startsWith('/vehicles/')) {
    return 'Vehicle Details';
  }

  if (pathname.startsWith('/drivers/')) {
    return 'Driver Details';
  }

  if (pathname === '/trips/new') {
    return 'Create Trip';
  }

  if (pathname.startsWith('/trips/')) {
    return 'Trip Details';
  }

  if (pathname === '/maintenance') {
    return 'Maintenance';
  }

  if (pathname === '/finance') {
    return 'Finance';
  }

  if (pathname === '/reports') {
    return 'Reports';
  }

  if (pathname === '/status') {
    return 'System Status';
  }

  return 'TransitOps';
}
