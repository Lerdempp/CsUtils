import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.map.upsert({
    where: { name: 'dust2' },
    update: {},
    create: {
      name: 'dust2',
      radarUrl: '/assets/dust2-radar.webp',
    },
  });
  
  await prisma.map.upsert({
    where: { name: 'mirage' },
    update: {},
    create: {
      name: 'mirage',
      radarUrl: '/assets/mirage-radar.webp', // We don't have this but good for UI
    },
  });

  console.log('Database seeded!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
