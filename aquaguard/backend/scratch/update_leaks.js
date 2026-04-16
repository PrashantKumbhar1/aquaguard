const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const leaks = await prisma.leak.findMany({
    select: {
      id: true,
      address: true,
      photoUrl: true
    }
  });

  console.log(`Updating ${leaks.length} leaks...`);

  const defaultImages = [
    '/uploads/leaks/default_1.jpg',
    '/uploads/leaks/default_2.jpg',
    '/uploads/leaks/default_3.jpg',
    '/uploads/leaks/default_4.jpg',
    '/uploads/leaks/default_5.jpg',
    '/uploads/leaks/default_6.jpg'
  ];

  for (let i = 0; i < leaks.length; i++) {
    const leak = leaks[i];
    const imageToUse = defaultImages[i % defaultImages.length];
    
    await prisma.leak.update({
      where: { id: leak.id },
      data: { photoUrl: imageToUse }
    });
    
    console.log(`Updated leak at ${leak.address} with ${imageToUse}`);
  }

  console.log('Update complete!');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
