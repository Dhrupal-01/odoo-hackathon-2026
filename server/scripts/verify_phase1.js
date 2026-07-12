import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function verify() {
  const u = await prisma.user.count();
  const v = await prisma.vehicle.count();
  const d = await prisma.driver.count();
  const t = await prisma.trip.count();
  const m = await prisma.maintenanceLog.count();
  const f = await prisma.fuelLog.count();
  const e = await prisma.expense.count();
  const a = await prisma.activityLog.count();

  const onTripV  = await prisma.vehicle.findMany({ where: { status: 'ON_TRIP' }, select: { registrationNumber: true, status: true } });
  const inShopV  = await prisma.vehicle.findMany({ where: { status: 'IN_SHOP' }, select: { id: true, registrationNumber: true } });
  const suspD    = await prisma.driver.findMany({ where: { status: 'SUSPENDED' }, select: { name: true } });
  const expiredD = await prisma.driver.findMany({ where: { licenseExpiryDate: { lt: new Date() } }, select: { name: true } });
  const dispT    = await prisma.trip.findMany({ where: { status: 'DISPATCHED' }, select: { tripNumber: true } });
  const activM   = await prisma.maintenanceLog.findMany({ where: { status: 'ACTIVE' }, select: { vehicleId: true } });

  console.log('=== PHASE 1 VERIFICATION ===');
  console.log('Users: '       + u + ', Vehicles: ' + v + ', Drivers: ' + d + ', Trips: ' + t);
  console.log('Maintenance: ' + m + ', FuelLogs: ' + f + ', Expenses: ' + e + ', ActivityLogs: ' + a);
  console.log('ON_TRIP vehicles:          ' + onTripV.map(x => x.registrationNumber).join(', '));
  console.log('IN_SHOP vehicles:          ' + inShopV.map(x => x.registrationNumber).join(', '));
  console.log('SUSPENDED drivers:         ' + suspD.map(x => x.name).join(', '));
  console.log('Expired-licence drivers:   ' + expiredD.map(x => x.name).join(', '));
  console.log('DISPATCHED trips:          ' + dispT.map(x => x.tripNumber).join(', '));
  console.log('ACTIVE maint vehicleIds:   ' + activM.map(x => x.vehicleId).join(', '));

  const inShopId   = inShopV[0]?.id;
  const activMaint = activM[0]?.vehicleId;
  const consistent = inShopId && activMaint && inShopId === activMaint;
  console.log('IN_SHOP <-> ACTIVE maint:  ' + (consistent ? 'PASS' : 'FAIL - mismatch'));
  console.log('=== DONE ===');
}

verify()
  .catch(err => { console.error('Verify error:', err.message); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
