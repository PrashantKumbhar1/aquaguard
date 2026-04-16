import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('💧 Seeding Real-Time Leak Data for Mumbai...\n');

  // Find or create a demo reporter
  const reporter = await prisma.user.upsert({
    where: { email: 'citizen.scout@example.com' },
    update: {},
    create: {
      email: 'citizen.scout@example.com',
      name: 'Aditya Rao',
      role: 'CITIZEN',
      points: 250,
      trustScore: 98.5,
    }
  });

  const leaks = [
    {
      latitude: 19.0760,
      longitude: 72.8777,
      address: 'Near Gateway of India, Colaba',
      landmark: 'Opposite Taj Palace',
      severity: 'CRITICAL',
      category: 'PIPE_BURST',
      flowRate: 'FLOOD',
      description: 'Major main pipe burst, water flooding the street. Immediate action required.',
      priorityScore: 95
    },
    {
      latitude: 19.1136,
      longitude: 72.8697,
      address: 'Andheri East, Near Metro Station',
      landmark: 'Next to ICICI Bank',
      severity: 'SEVERE',
      category: 'UNDERGROUND',
      flowRate: 'GUSH',
      description: 'Significant underground seepage affecting the pavement stability.',
      priorityScore: 82
    },
    {
      latitude: 19.0330,
      longitude: 73.0297,
      address: 'Vashi, Sector 17',
      landmark: 'Near Vashi Plaza',
      severity: 'MODERATE',
      category: 'TAP_LEAK',
      flowRate: 'STREAM',
      description: 'Public tap is broken and running continuously.',
      priorityScore: 55
    },
    {
      latitude: 19.2183,
      longitude: 72.9781,
      address: 'Thane West, Viviana Mall Area',
      landmark: 'Main Road Junction',
      severity: 'MINOR',
      category: 'VALVE_LEAK',
      flowRate: 'DRIP',
      description: 'Slow dripping from a main valve assembly.',
      priorityScore: 25
    },
    {
      latitude: 19.1827,
      longitude: 72.9612,
      address: 'Mulund West, LBS Road',
      landmark: 'Near Johnson & Johnson',
      severity: 'SEVERE',
      category: 'PIPE_BURST',
      flowRate: 'GUSH',
      description: 'Secondary line burst, creating a hazard for traffic.',
      priorityScore: 88
    },
    {
      latitude: 19.0178,
      longitude: 72.8478,
      address: 'Dadar West, Near Flower Market',
      landmark: 'Railway Station Exit',
      severity: 'CRITICAL',
      category: 'UNDERGROUND',
      flowRate: 'FLOOD',
      description: 'Massive underground burst causing road subsidence.',
      priorityScore: 98
    }
  ];

  for (const leak of leaks) {
    await prisma.leak.create({
      data: {
        ...leak,
        reporterId: reporter.id,
        status: 'REPORTED',
        waterLossRate: leak.flowRate === 'FLOOD' ? 5000 : leak.flowRate === 'GUSH' ? 1200 : leak.flowRate === 'STREAM' ? 300 : 50,
        estimatedCost: leak.severity === 'CRITICAL' ? 50000 : leak.severity === 'SEVERE' ? 15000 : 5000,
      }
    });
  }

  console.log(`✅ Seeded ${leaks.length} realistic leaks in Mumbai.`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
