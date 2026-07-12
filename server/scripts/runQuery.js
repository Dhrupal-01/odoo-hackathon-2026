import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const checks = await prisma.systemCheck.findMany();
  console.log(JSON.stringify(checks, null, 2));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
