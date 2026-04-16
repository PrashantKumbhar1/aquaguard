import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const leaks = await prisma.leak.findMany({
    select: {
      id: true,
      photoUrl: true,
      address: true
    }
  });
  console.log(`Total leaks: ${leaks.length}`);
  console.log(JSON.stringify(leaks, null, 2));
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
