import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const email = 'kumbharprashant494@gmail.com';
  console.log(`Elevating user ${email} to ADMIN role...`);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      role: 'ADMIN',
    },
    create: {
      email,
      name: 'Prashant Kumbhar', // fallback if they haven't registered
      role: 'ADMIN',
      points: 1000,
      trustScore: 100.0,
    }
  });

  console.log(`✅ Success! User ${user.email} is now an ${user.role}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
