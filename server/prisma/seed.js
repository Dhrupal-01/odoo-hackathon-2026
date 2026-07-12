import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding system checks...');

  // Upsert 'api_connection' system check record
  await prisma.systemCheck.upsert({
    where: { name: 'api_connection' },
    update: { status: 'Connected', updatedAt: new Date() },
    create: { name: 'api_connection', status: 'Connected' }
  });

  // Upsert 'database_connection' system check record
  await prisma.systemCheck.upsert({
    where: { name: 'database_connection' },
    update: { status: 'Connected', updatedAt: new Date() },
    create: { name: 'database_connection', status: 'Connected' }
  });

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
