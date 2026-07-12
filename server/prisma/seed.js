import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DEV_PASSWORD = 'Hackathon123!'; // demo password; documented in docs

async function main() {
  // Upsert demo users
  const users = [
    { name: 'Fleet Manager', email: 'fleet.manager@example.com', role: 'FLEET_MANAGER' },
    { name: 'Dispatcher', email: 'dispatcher@example.com', role: 'DISPATCHER' },
    { name: 'Safety Officer', email: 'safety.officer@example.com', role: 'SAFETY_OFFICER' },
    { name: 'Financial Analyst', email: 'financial.analyst@example.com', role: 'FINANCIAL_ANALYST' },
  ];

  const passwordHash = await bcrypt.hash(DEV_PASSWORD, 10);

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name, role: u.role },
      create: {
        name: u.name,
        email: u.email,
        passwordHash,
        role: u.role,
        isActive: true,
      },
    });
  }

  // Vehicles (5 examples with varied statuses)
  const vehiclesData = [
    { registrationNumber: 'ABC-123', name: 'Van 1', maximumLoadCapacity: 2000, odometer: 5000, acquisitionCost: 25000, status: 'AVAILABLE' },
    { registrationNumber: 'DEF-456', name: 'Truck 1', maximumLoadCapacity: 8000, odometer: 20000, acquisitionCost: 75000, status: 'ON_TRIP' },
    { registrationNumber: 'GHI-789', name: 'Van 2', maximumLoadCapacity: 2000, odometer: 12000, acquisitionCost: 26000, status: 'IN_SHOP' },
    { registrationNumber: 'JKL-321', name: 'Truck 2', maximumLoadCapacity: 10000, odometer: 30000, acquisitionCost: 90000, status: 'AVAILABLE' },
    { registrationNumber: 'MNO-654', name: 'Van 3', maximumLoadCapacity: 2000, odometer: 8000, acquisitionCost: 27000, status: 'AVAILABLE' },
  ];

  for (const v of vehiclesData) {
    await prisma.vehicle.upsert({
      where: { registrationNumber: v.registrationNumber },
      update: v,
      create: {
        ...v,
        type: 'Standard',
        region: 'NA',
      },
    });
  }

  // Drivers (including expired licence and suspended)
  const now = new Date();
  const driversData = [
    {
      name: 'Alice Driver',
      licenseNumber: 'DL-001',
      licenseCategory: 'B',
      licenseExpiryDate: new Date(now.getFullYear() + 2, now.getMonth(), now.getDate()),
      status: 'AVAILABLE',
      contactNumber: '555-0100',
    },
    {
      name: 'Bob Driver',
      licenseNumber: 'DL-002',
      licenseCategory: 'C',
      licenseExpiryDate: new Date(now.getFullYear() - 1, now.getMonth(), now.getDate()), // expired
      status: 'AVAILABLE',
      contactNumber: '555-0101',
    },
    {
      name: 'Charlie Driver',
      licenseNumber: 'DL-003',
      licenseCategory: 'B',
      licenseExpiryDate: new Date(now.getFullYear() + 1, now.getMonth(), now.getDate()),
      status: 'SUSPENDED',
      contactNumber: '555-0102',
    },
    {
      name: 'Dana Driver',
      licenseNumber: 'DL-004',
      licenseCategory: 'C',
      licenseExpiryDate: new Date(now.getFullYear() + 3, now.getMonth(), now.getDate()),
      status: 'AVAILABLE',
      contactNumber: '555-0103',
    },
    {
      name: 'Eve Driver',
      licenseNumber: 'DL-005',
      licenseCategory: 'B',
      licenseExpiryDate: new Date(now.getFullYear() + 2, now.getMonth(), now.getDate()),
      status: 'AVAILABLE',
      contactNumber: '555-0104',
    },
  ];

  for (const d of driversData) {
    await prisma.driver.upsert({
      where: { licenseNumber: d.licenseNumber },
      update: d,
      create: {
        ...d,
        safetyScore: 100,
        region: 'NA',
      },
    });
  }

  // Helper look‑ups for relations
  const fleetManager = await prisma.user.findUnique({ where: { email: 'fleet.manager@example.com' } });
  const vehicleOnTrip = await prisma.vehicle.findUnique({ where: { registrationNumber: 'DEF-456' } });
  const driverOnTrip = await prisma.driver.findUnique({ where: { licenseNumber: 'DL-001' } });

  // Trips (3 examples)
  const tripsData = [
    {
      tripNumber: 'TRIP-001',
      source: 'Warehouse A',
      destination: 'Site X',
      cargoWeight: 1500,
      plannedDistance: 120,
      vehicleId: vehicleOnTrip?.id ?? 0,
      driverId: driverOnTrip?.id ?? 0,
      status: 'DISPATCHED',
      createdById: fleetManager?.id ?? 0,
    },
    {
      tripNumber: 'TRIP-002',
      source: 'Warehouse B',
      destination: 'Site Y',
      cargoWeight: 500,
      plannedDistance: 80,
      vehicleId: (await prisma.vehicle.findUnique({ where: { registrationNumber: 'ABC-123' } })).id,
      driverId: (await prisma.driver.findUnique({ where: { licenseNumber: 'DL-004' } })).id,
      status: 'DRAFT',
      createdById: fleetManager?.id ?? 0,
    },
    {
      tripNumber: 'TRIP-003',
      source: 'Warehouse C',
      destination: 'Site Z',
      cargoWeight: 3000,
      plannedDistance: 200,
      vehicleId: (await prisma.vehicle.findUnique({ where: { registrationNumber: 'JKL-321' } })).id,
      driverId: (await prisma.driver.findUnique({ where: { licenseNumber: 'DL-005' } })).id,
      status: 'CANCELLED',
      createdById: fleetManager?.id ?? 0,
    },
  ];

  for (const t of tripsData) {
    await prisma.trip.upsert({
      where: { tripNumber: t.tripNumber },
      update: t,
      create: {
        ...t,
        revenue: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
  }

  // Maintenance logs (for IN_SHOP vehicle)
  const inShopVehicle = await prisma.vehicle.findUnique({ where: { registrationNumber: 'GHI-789' } });
  if (inShopVehicle) {
    await prisma.maintenanceLog.upsert({
      where: { id: 1 },
      update: {},
      create: {
        type: 'Engine Check',
        description: 'Routine engine inspection',
        cost: 500,
        status: 'ACTIVE',
        vehicleId: inShopVehicle.id,
        createdById: fleetManager?.id ?? 0,
      },
    });
  }

  // Fuel logs (some linked to trips)
  const fuelLogsData = [
    {
      liters: 50,
      cost: 75,
      odometerReading: 5050,
      vehicleId: (await prisma.vehicle.findUnique({ where: { registrationNumber: 'ABC-123' } })).id,
      tripId: (await prisma.trip.findUnique({ where: { tripNumber: 'TRIP-001' } })).id,
    },
    {
      liters: 30,
      cost: 45,
      odometerReading: 20250,
      vehicleId: (await prisma.vehicle.findUnique({ where: { registrationNumber: 'DEF-456' } })).id,
    },
    {
      liters: 20,
      cost: 30,
      odometerReading: 12300,
      vehicleId: (await prisma.vehicle.findUnique({ where: { registrationNumber: 'JKL-321' } })).id,
    },
  ];

  for (const f of fuelLogsData) {
    await prisma.fuelLog.create({
      data: {
        ...f,
        date: new Date(),
        createdById: fleetManager?.id ?? 0,
      },
    });
  }

  // Expenses (various types)
  const expensesData = [
    {
      type: 'TOLL',
      amount: 25,
      vehicleId: (await prisma.vehicle.findUnique({ where: { registrationNumber: 'ABC-123' } })).id,
      tripId: (await prisma.trip.findUnique({ where: { tripNumber: 'TRIP-001' } })).id,
    },
    {
      type: 'MAINTENANCE',
      amount: 500,
      vehicleId: inShopVehicle?.id ?? 0,
    },
    {
      type: 'PARKING',
      amount: 15,
      vehicleId: (await prisma.vehicle.findUnique({ where: { registrationNumber: 'JKL-321' } })).id,
    },
  ];

  for (const e of expensesData) {
    await prisma.expense.create({
      data: {
        ...e,
        description: `${e.type} expense`,
        date: new Date(),
        createdById: fleetManager?.id ?? 0,
      },
    });
  }

  // Activity logs (sample entry)
  await prisma.activityLog.createMany({
    data: [
      {
        userId: fleetManager?.id,
        action: 'INIT_SEED',
        entityType: 'SYSTEM',
        entityId: 'seed',
        description: 'Initial seed data created',
        createdAt: new Date(),
      },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Seed data loaded successfully.');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

