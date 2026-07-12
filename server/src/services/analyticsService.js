import prisma from '../db/prisma.js';
import { serializeData } from '../utils/serialization.js';

function decimalToNumber(value) {
  return Number(value?.toString?.() ?? value ?? 0);
}

export async function getFleetAnalytics() {
  const vehicles = await prisma.vehicle.findMany({
    where: { status: { not: 'RETIRED' } },
    include: {
      trips: { where: { status: 'COMPLETED' } },
      fuelLogs: true,
      maintenanceLogs: true,
      expenses: true
    }
  });

  const vehicleAnalytics = vehicles.map(vehicle => {
    const totalFuel = vehicle.fuelLogs.reduce((sum, f) => sum + decimalToNumber(f.cost), 0);
    const totalLiters = vehicle.fuelLogs.reduce((sum, f) => sum + decimalToNumber(f.liters), 0);
    const totalMaintenance = vehicle.maintenanceLogs.reduce((sum, m) => sum + decimalToNumber(m.cost), 0);
    const totalExpenses = vehicle.expenses.reduce((sum, e) => sum + decimalToNumber(e.amount), 0);
    const totalRevenue = vehicle.trips.reduce((sum, t) => sum + decimalToNumber(t.revenue), 0);
    const totalDistance = vehicle.trips.reduce((sum, t) => sum + decimalToNumber(t.actualDistance || t.plannedDistance), 0);
    const totalOperationalCost = totalFuel + totalMaintenance; // PDF spec: (Fuel + Maintenance)
    const acquisitionCost = decimalToNumber(vehicle.acquisitionCost);

    const fuelEfficiency = totalLiters > 0 ? Number((totalDistance / totalLiters).toFixed(2)) : 0;
    const roi = acquisitionCost > 0
      ? Number(((totalRevenue - (totalMaintenance + totalFuel)) / acquisitionCost).toFixed(4))
      : null;

    return {
      id: vehicle.id,
      registrationNumber: vehicle.registrationNumber,
      name: vehicle.name,
      type: vehicle.type,
      status: vehicle.status,
      completedTrips: vehicle.trips.length,
      totalDistance,
      totalFuelCost: totalFuel,
      totalLiters,
      fuelEfficiency,
      totalMaintenanceCost: totalMaintenance,
      totalExpenses,
      totalOperationalCost,
      totalRevenue,
      acquisitionCost,
      roi
    };
  });

  // Fleet-wide aggregates
  const totalVehicles = vehicles.length;
  const onTripCount = await prisma.vehicle.count({ where: { status: 'ON_TRIP' } });
  const fleetUtilization = totalVehicles > 0
    ? Number(((onTripCount / totalVehicles) * 100).toFixed(1))
    : 0;

  const fleetTotalFuel = vehicleAnalytics.reduce((s, v) => s + v.totalFuelCost, 0);
  const fleetTotalMaintenance = vehicleAnalytics.reduce((s, v) => s + v.totalMaintenanceCost, 0);
  const fleetTotalExpenses = vehicleAnalytics.reduce((s, v) => s + v.totalExpenses, 0);
  const fleetTotalRevenue = vehicleAnalytics.reduce((s, v) => s + v.totalRevenue, 0);
  const fleetTotalDistance = vehicleAnalytics.reduce((s, v) => s + v.totalDistance, 0);
  const fleetTotalLiters = vehicleAnalytics.reduce((s, v) => s + v.totalLiters, 0);

  return serializeData({
    fleetSummary: {
      totalVehicles,
      fleetUtilization,
      totalFuelCost: fleetTotalFuel,
      totalMaintenanceCost: fleetTotalMaintenance,
      totalExpenses: fleetTotalExpenses,
      totalOperationalCost: fleetTotalFuel + fleetTotalMaintenance, // PDF spec: (Fuel + Maintenance)
      totalRevenue: fleetTotalRevenue,
      totalDistance: fleetTotalDistance,
      avgFuelEfficiency: fleetTotalLiters > 0 ? Number((fleetTotalDistance / fleetTotalLiters).toFixed(2)) : 0
    },
    vehicles: vehicleAnalytics
  });
}

export async function getAnalyticsCSV() {
  const { vehicles } = await getFleetAnalytics();

  const headers = [
    'Registration Number', 'Vehicle Name', 'Type', 'Status',
    'Completed Trips', 'Total Distance (km)', 'Total Fuel (L)', 'Fuel Cost',
    'Fuel Efficiency (km/L)', 'Maintenance Cost', 'Other Expenses',
    'Total Operational Cost', 'Revenue', 'Acquisition Cost', 'ROI'
  ];

  const rows = vehicles.map(v => [
    v.registrationNumber, v.name, v.type || '', v.status,
    v.completedTrips, v.totalDistance, v.totalLiters, v.totalFuelCost,
    v.fuelEfficiency, v.totalMaintenanceCost, v.totalExpenses,
    v.totalOperationalCost, v.totalRevenue, v.acquisitionCost,
    v.roi !== null ? v.roi : 'N/A'
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  return csvContent;
}
