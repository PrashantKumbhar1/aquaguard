import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌊 Seeding AquaGuard database...\n');

  // 1. Seed Authority User
  const authority = await prisma.user.upsert({
    where: { email: 'authority@aquaguard.gov.in' },
    update: {},
    create: {
      email: 'authority@aquaguard.gov.in',
      name: 'AquaGuard Authority',
      role: 'AUTHORITY',
      points: 0,
      trustScore: 100.0,
    }
  });
  console.log(`✅ Authority user: ${authority.email} (${authority.id})`);

  // 2. Seed Admin User
  const admin = await prisma.user.upsert({
    where: { email: 'admin@aquaguard.gov.in' },
    update: {},
    create: {
      email: 'admin@aquaguard.gov.in',
      name: 'System Admin',
      role: 'ADMIN',
      points: 0,
      trustScore: 100.0,
    }
  });
  console.log(`✅ Admin user: ${admin.email} (${admin.id})`);

  // 3. Seed Demo Crew
  const crew = await prisma.crew.upsert({
    where: { phone: '+919876543210' },
    update: {},
    create: {
      name: 'Alpha Response Unit',
      phone: '+919876543210',
      email: 'crew-alpha@aquaguard.gov.in',
      availability: true,
      expertise: ['PIPE_BURST', 'VALVE_LEAK', 'UNDERGROUND'],
      currentLatitude: 18.5204,
      currentLongitude: 73.8567,
      rating: 4.8,
    }
  });
  console.log(`✅ Crew: ${crew.name} (${crew.id})`);

  // 4. Seed Sample Citizens for Leaderboard
  const citizens = [
    { email: 'priya.sharma@example.com', name: 'Priya Sharma', points: 450 },
    { email: 'rahul.verma@example.com', name: 'Rahul Verma', points: 380 },
    { email: 'anita.desai@example.com', name: 'Anita Desai', points: 320 },
    { email: 'vikram.singh@example.com', name: 'Vikram Singh', points: 275 },
    { email: 'meera.patel@example.com', name: 'Meera Patel', points: 210 },
  ];

  for (const citizen of citizens) {
    await prisma.user.upsert({
      where: { email: citizen.email },
      update: { points: citizen.points },
      create: {
        email: citizen.email,
        name: citizen.name,
        role: 'CITIZEN',
        points: citizen.points,
        trustScore: 95.0,
      }
    });
  }
  console.log(`✅ Seeded ${citizens.length} demo citizens for leaderboard`);

  console.log('\n🎉 Seeding complete!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Authority login: authority@aquaguard.gov.in');
  console.log('Admin login:     admin@aquaguard.gov.in');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
